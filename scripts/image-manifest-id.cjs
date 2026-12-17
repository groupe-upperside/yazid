const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const {createHash} = require('node:crypto');
const [archive, testedId, mode] = process.argv.slice(2);
const digestPattern = /^sha256:[a-f0-9]{64}$/;
assert.ok(archive && digestPattern.test(testedId), 'Expected an image archive and tested image ID.');
const read = (name) => execFileSync('tar', ['-xOzf', archive, name], {maxBuffer: 1024 * 1024});
const blob = (digest) => {
    assert.match(digest, digestPattern, 'Invalid image descriptor digest.');
    const content = read(`blobs/sha256/${digest.slice(7)}`);
    assert.equal(`sha256:${createHash('sha256').update(content).digest('hex')}`, digest, 'Corrupt image descriptor.');
    return JSON.parse(content);
};
const index = JSON.parse(read('index.json'));
assert.equal(index.manifests?.length, 1, 'Expected one tagged release image.');
let descriptor = index.manifests[0];
let manifest;
const identities = new Set();
for (let depth = 0; depth < 4; depth++) {
    identities.add(descriptor.digest);
    manifest = blob(descriptor.digest);
    if (!manifest.manifests) break;
    // BuildKit may wrap the runtime image and its provenance in an OCI index.
    const runtime = manifest.manifests.filter(({platform}) => platform?.os === 'linux' && platform?.architecture === 'amd64');
    assert.equal(runtime.length, 1, 'Expected one linux/amd64 runtime image.');
    descriptor = runtime[0];
}
assert.ok(manifest.config?.digest, 'Missing runtime image configuration.');
const configId = manifest.config.digest;
const config = blob(configId);
identities.add(configId);
assert.equal(config.os, 'linux');
assert.equal(config.architecture, 'amd64');
assert.ok(identities.has(testedId), 'Archive does not contain the tested image.');
console.log(mode === '--config' ? configId : descriptor.digest);
