const {test} = require('node:test');
const assert = require('node:assert/strict');
const {spawnSync, execFileSync} = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');

const repo = path.resolve(__dirname, '../..');
const release = `release-${'a'.repeat(40)}-123-1`;
const previous = `release-${'b'.repeat(40)}-122-1`;
const imageId = `sha256:${'c'.repeat(64)}`;
const oldImageId = `sha256:${'d'.repeat(64)}`;
const manifestId = `sha256:${'e'.repeat(64)}`;

function fixture(
    t,
    {existing = true, failNew = false, failBackup = false, containerd = false, wrongImage = false} = {},
) {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'yazid-deploy-'));
    t.after(() => fs.rmSync(root, {recursive: true, force: true}));
    const directory = path.join(root, 'releases', release);
    const bin = path.join(root, 'bin');
    fs.mkdirSync(directory, {recursive: true});
    fs.mkdirSync(bin);
    function metadata(location, tag, id) {
        fs.mkdirSync(location, {recursive: true});
        for (const [file, data] of Object.entries({
            'image-tag': tag,
            'image-id': id,
            'image-manifest-id': manifestId,
            'public.env': "NEXT_PUBLIC_PRISMIC_ENVIRONMENT='yazid'\nSNIPCART_KEY='public-test'\n",
            'runtime.env': 'APP_MAILJET_KEY=fake\nAPP_MAILJET_SECRET=fake\nSTAFF_AUTH_SECRET=fake-test-secret\n',
            'docker-compose.production.yml': 'services: {}',
            'image.tar.gz': 'fake-image',
        }))
            fs.writeFileSync(path.join(location, file), data);
    }
    metadata(directory, release, imageId);
    fs.mkdirSync(path.join(directory, 'deployment'));
    fs.writeFileSync(
        path.join(directory, 'SHA256SUMS'),
        execFileSync(
            'sha256sum',
            [
                'image.tar.gz',
                'image-tag',
                'image-id',
                'image-manifest-id',
                'public.env',
                'docker-compose.production.yml',
            ],
            {cwd: directory},
        ),
    );
    if (existing) {
        metadata(path.join(root, 'releases', previous), previous, oldImageId);
        fs.symlinkSync(`releases/${previous}`, path.join(root, 'current'));
    }
    fs.writeFileSync(path.join(root, 'state'), existing ? previous : '');
    fs.writeFileSync(
        path.join(bin, 'docker'),
        `#!/usr/bin/env node
const fs = require('node:fs');
const root = process.env.FAKE_ROOT;
const args = process.argv.slice(2);
fs.appendFileSync(root + '/commands', JSON.stringify(args) + String.fromCharCode(10));
const read = () => fs.readFileSync(root + '/state', 'utf8');
if(args[0] === 'compose') {
  const file = args[args.indexOf('-f')+1];
  const tag = fs.readFileSync(require('node:path').join(require('node:path').dirname(file), 'image-tag'), 'utf8').trim();
  if(args.includes('up')) fs.writeFileSync(root + '/state', tag);
  if(args.includes('ps')) console.log('fake-container');
} else if(args[0] === 'inspect') {
  if(args[2].includes('.State.Health')) console.log(read() === '${release}' && process.env.FAIL_NEW === '1' ? 'unhealthy' : 'healthy');
  else console.log(read() === '${release}' ? '${containerd ? manifestId : imageId}' : '${oldImageId}');
} else if(args[0] === 'image' && args[1] === 'inspect') {
  console.log(args.at(-1).endsWith('${release}') ? '${wrongImage ? `sha256:${'f'.repeat(64)}` : containerd ? manifestId : imageId}' : '${oldImageId}');
} else if(args[0] === 'volume' && !${existing}) process.exit(1);
else if(args[0] === 'run' && process.env.FAIL_BACKUP === '1') process.exit(1);
`,
    );
    fs.writeFileSync(path.join(bin, 'curl'), '#!/bin/sh\ncase "$*" in *http_code*) printf 401;; esac\n');
    for (const file of ['docker', 'curl']) fs.chmodSync(path.join(bin, file), 0o700);
    const env = {
        ...process.env,
        PATH: `${bin}:${process.env.PATH}`,
        FAKE_ROOT: root,
        FAIL_NEW: failNew ? '1' : '0',
        FAIL_BACKUP: failBackup ? '1' : '0',
    };
    return {
        root,
        directory,
        run: () =>
            spawnSync('bash', [path.join(repo, '.github/actions/deployment/release.sh'), root, release], {
                env,
                encoding: 'utf8',
            }),
        commands: () =>
            fs.existsSync(path.join(root, 'commands'))
                ? fs.readFileSync(path.join(root, 'commands'), 'utf8').trim().split('\n').map(JSON.parse)
                : [],
    };
}

test('successful upgrade advances current and uses only the Yazid compose project', (t) => {
    const f = fixture(t);
    const result = f.run();
    assert.equal(result.status, 0, result.stderr);
    assert.equal(fs.readlinkSync(path.join(f.root, 'current')), `releases/${release}`);
    for (const args of f.commands().filter((args) => args[0] === 'compose')) {
        assert.equal(args[args.indexOf('--project-name') + 1], 'yazid-production');
        assert.ok(!args.some((arg) => arg.includes('riad')));
    }
    assert.equal(fs.statSync(path.join(f.directory, 'runtime.env')).mode & 0o777, 0o600);
});

test('unhealthy upgrade restores previous image and configuration, keeping history', (t) => {
    const f = fixture(t, {failNew: true});
    const result = f.run();
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Previous release restored/);
    assert.equal(fs.readlinkSync(path.join(f.root, 'current')), `releases/${previous}`);
    assert.equal(fs.readFileSync(path.join(f.root, 'state'), 'utf8'), previous);
    assert.equal(f.commands().filter((args) => args[0] === 'compose' && args.includes('up')).length, 2);
    assert.ok(
        !f
            .commands()
            .some(
                (args) =>
                    args.includes('prune') || args.includes('down') || (args.includes('volume') && args.includes('rm')),
            ),
    );
});

test('containerd manifest IDs are accepted when the runner recorded a config ID', (t) => {
    const f = fixture(t, {containerd: true});
    const result = f.run();
    assert.equal(result.status, 0, result.stderr);
    assert.equal(fs.readlinkSync(path.join(f.root, 'current')), `releases/${release}`);
});

test('an unrelated loaded image is rejected before replacing the running service', (t) => {
    const f = fixture(t, {wrongImage: true});
    const result = f.run();
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Loaded image identity does not match/);
    assert.ok(!f.commands().some((args) => args.includes('up')));
    assert.equal(fs.readFileSync(path.join(f.root, 'state'), 'utf8'), previous);
});

test('corrupt artifact fails before any Docker operation', (t) => {
    const f = fixture(t);
    fs.appendFileSync(path.join(f.directory, 'image.tar.gz'), 'corrupt');
    assert.notEqual(f.run().status, 0);
    assert.equal(f.commands().length, 0);
});

test('failed first deployment stops its service and preserves the volume', (t) => {
    const f = fixture(t, {existing: false, failNew: true});
    assert.notEqual(f.run().status, 0);
    assert.ok(!fs.existsSync(path.join(f.root, 'current')));
    assert.ok(f.commands().some((args) => args[0] === 'compose' && args.includes('stop')));
    assert.ok(!f.commands().some((args) => args.includes('rm') || args.includes('prune') || args.includes('down')));
});
