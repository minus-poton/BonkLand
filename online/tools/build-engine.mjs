import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {fileURLToPath} from 'node:url';import {createHash} from 'node:crypto';import {spawnSync} from 'node:child_process';
const here=path.dirname(fileURLToPath(import.meta.url)),packageRoot=path.dirname(here),args=process.argv.slice(2);
const root=path.resolve(args[args.indexOf('--root')+1]||path.dirname(packageRoot));
const gen=path.join(here,'generator'),manifest=JSON.parse(fs.readFileSync(path.join(gen,'manifest.json')));
const hash=data=>createHash('sha1').update(Buffer.from('blob '+data.length+'\0')).update(data).digest('hex');
for(const [p,expected] of manifest.verified){const content=fs.readFileSync(path.join(root,p));const actual=hash(content);if(actual!==expected)throw Error('Source baseline mismatch: '+p+' ('+actual+' != '+expected+'). Do not override: rebase generator and rerun parity.')}
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'bonk-engine-'));
try{
 for(const name of fs.readdirSync(gen).filter(v=>v.endsWith('.mjs')))fs.copyFileSync(path.join(gen,name),path.join(dir,name));
 fs.mkdirSync(path.join(dir,'art-audit'));fs.copyFileSync(path.join(root,'heroes/windwalker/art.js'),path.join(dir,'art-audit/windwalker.js'));
 for(const name of ['generate-headless','multi-human-gen','commands-gen','controller-gen','projection-gen','server-clean-gen','render-augment-gen']){
  const run=spawnSync(process.execPath,[path.join(dir,name+'.mjs'),...(name==='generate-headless'?[root]:[])],{encoding:'utf8',stdio:'inherit'});if(run.status!==0)throw Error('Generator failed: '+name)
 }
 const craterGen=spawnSync(process.execPath,[path.join(dir,'crater-gen.mjs'),new URL('generator/',import.meta.url).href],{encoding:'utf8',stdio:'inherit'});if(craterGen.status!==0)throw Error('Generator failed: crater-gen');
 const encounterGen=spawnSync(process.execPath,[path.join(dir,'encounter-gen.mjs')],{encoding:'utf8',stdio:'inherit'});if(encounterGen.status!==0)throw Error('Generator failed: encounter-gen');
 const bytes=fs.readFileSync(path.join(dir,'server-render-runtime.mjs'));
 const output=path.join(packageRoot,'server','server-runtime.mjs');fs.writeFileSync(output,bytes);
 if(args.includes('--test'))fs.copyFileSync(path.join(dir,'server-render-test-candidate.mjs'),path.join(packageRoot,'tests','generated-test-runtime.mjs'));
 console.log('Built',path.relative(packageRoot,output),bytes.length,'bytes, SHA256',createHash('sha256').update(bytes).digest('hex'));
}finally{fs.rmSync(dir,{recursive:true,force:true})}
