const {test} = require('node:test');
const assert = require('node:assert/strict');
const {spawnSync} = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const dotenv = require('dotenv');
function fixture(t) {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'yazid-env-'));
    t.after(() => fs.rmSync(root, {recursive: true, force: true}));
    const env = {
        ...process.env,
        NEXT_PUBLIC_PRISMIC_ENVIRONMENT: 'yazid',
        SNIPCART_KEY: 'public-test',
        SNIPCART_SECRET_KEY: 'private-test',
        APP_MAILJET_KEY: 'mailjet-key',
        APP_MAILJET_SECRET: 'mailjet-secret',
        SLICE_SIMULATOR_SECRET: 'simulator-secret',
        RUNTIME_ENV_FILE: path.join(root, 'runtime.env'),
        GITHUB_ENV: path.join(root, 'github.env'),
    };
    return {
        root,
        env,
        run: (overrides = {}) =>
            spawnSync(process.execPath, [path.resolve(__dirname, '../../scripts/define-env.cjs')], {
                cwd: root,
                env: {...env, ...overrides},
                encoding: 'utf8',
            }),
    };
}
test('only publishable configuration is written to build files and exported', (t) => {
    const f = fixture(t);
    const result = f.run();
    assert.equal(result.status, 0, result.stderr);
    const build = dotenv.parse(fs.readFileSync(path.join(f.root, '.env')));
    assert.deepEqual(Object.keys(build), ['NEXT_PUBLIC_PRISMIC_ENVIRONMENT', 'SNIPCART_KEY']);
    assert.equal(build.NEXT_PUBLIC_PRISMIC_ENVIRONMENT, 'yazid');
    const runtime = dotenv.parse(fs.readFileSync(f.env.RUNTIME_ENV_FILE));
    assert.equal(runtime.SNIPCART_SECRET_KEY, 'private-test');
    assert.equal(fs.statSync(f.env.RUNTIME_ENV_FILE).mode & 0o777, 0o600);
    for (const name of ['SNIPCART_SECRET_KEY', 'APP_MAILJET_KEY', 'APP_MAILJET_SECRET', 'SLICE_SIMULATOR_SECRET']) {
        assert.ok(!fs.readFileSync(f.env.GITHUB_ENV, 'utf8').includes(name));
        assert.ok(!`${result.stdout}${result.stderr}`.includes(f.env[name]));
    }
});
test('CI needs no production secrets', (t) => {
    const f = fixture(t);
    assert.equal(
        f.run({
            RUNTIME_ENV_FILE: '',
            SNIPCART_SECRET_KEY: '',
            APP_MAILJET_KEY: '',
            APP_MAILJET_SECRET: '',
            SLICE_SIMULATOR_SECRET: '',
        }).status,
        0,
    );
});
test('missing secret or newline injection fails before writing files', (t) => {
    const f = fixture(t);
    assert.notEqual(f.run({SNIPCART_SECRET_KEY: ''}).status, 0);
    assert.notEqual(f.run({APP_MAILJET_SECRET: 'abc\nINJECTED=1'}).status, 0);
    assert.ok(!fs.existsSync(path.join(f.root, '.env')));
});
test('Compose literals preserve dollar characters', (t) => {
    const f = fixture(t);
    assert.equal(f.run({APP_MAILJET_SECRET: 'secret$literal'}).status, 0);
    assert.match(fs.readFileSync(f.env.RUNTIME_ENV_FILE, 'utf8'), /APP_MAILJET_SECRET='secret\$literal'/);
});
