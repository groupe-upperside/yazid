const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const {createHash} = require('node:crypto');
const {execFileSync,spawnSync} = require('node:child_process');
function fixture(t,{nested=false,architecture='amd64'}={}) {
    const root=fs.mkdtempSync(path.join(os.tmpdir(),'yazid-manifest-'));
    t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
    const blobs=path.join(root,'blobs/sha256');fs.mkdirSync(blobs,{recursive:true});
    const put=(data)=>{const content=JSON.stringify(data);const digest='sha256:'+createHash('sha256').update(content).digest('hex');fs.writeFileSync(path.join(blobs,digest.slice(7)),content);return digest;};
    const config=put({os:'linux',architecture});
    const manifest=put({schemaVersion:2,config:{digest:config}});
    const top=nested ? put({schemaVersion:2,manifests:[{digest:manifest,platform:{os:'linux',architecture}},{digest:'sha256:'+'b'.repeat(64),platform:{os:'unknown',architecture:'unknown'}}]}) : manifest;
    fs.writeFileSync(path.join(root,'index.json'),JSON.stringify({manifests:[{digest:top}]}));
    const archive=path.join(root,'image.tar.gz');execFileSync('tar',['-czf',archive,'index.json','blobs'],{cwd:root});
    return {root,config,manifest,top,run:(id=top,mode)=>spawnSync(process.execPath,[path.resolve(__dirname,'../../scripts/image-manifest-id.cjs'),archive,id,...(mode?[mode]:[])],{encoding:'utf8'})};
}
test('plain OCI archives accept the tested config ID and expose their runtime manifest',t=>{
    const f=fixture(t);const result=f.run(f.config);assert.equal(result.status,0,result.stderr);assert.equal(result.stdout.trim(),f.manifest);
});
test('Docker 29 provenance indexes validate the tested index, manifest and config',t=>{
    const f=fixture(t,{nested:true});for(const id of [f.top,f.manifest,f.config])assert.equal(f.run(id).status,0);
    assert.equal(f.run(f.top,'--config').stdout.trim(),f.config);
});
test('unrelated identities fail instead of accepting another image',t=>{
    const f=fixture(t);assert.notEqual(f.run('sha256:'+'f'.repeat(64)).status,0);
});
test('unsupported architectures are rejected',t=>{
    const f=fixture(t,{architecture:'arm64'});assert.notEqual(f.run().status,0);
});
