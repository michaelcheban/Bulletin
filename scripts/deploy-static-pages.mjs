import {access,cp,mkdtemp,rm} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';

const stage=await mkdtemp(join(tmpdir(),'bulletin-pages-static-'));
const assets=join(stage,'assets');
try{
  await cp(resolve('dist'),assets,{recursive:true});
  await access(join(assets,'index.html'));
  await access(join(assets,'404.html'));
  try{await access(join(stage,'functions'));throw new Error('Static deployment staging must not contain a Functions directory')}catch(error){if(error?.code!=='ENOENT')throw error}
  if(process.argv.includes('--dry-run')){
    console.log(`Static-only Pages staging verified at ${assets}; no Functions directory is present and unknown routes have a 404 page.`);
    process.exitCode=0;
  }else{
    const wrangler=resolve('node_modules/wrangler/bin/wrangler.js');
    const result=await new Promise((resolvePromise,reject)=>{
      const child=spawn(process.execPath,[wrangler,'pages','deploy',assets,'--project-name=rbc-bulletinprinting','--branch=main'],{cwd:stage,stdio:'inherit'});
      child.on('error',reject);child.on('exit',(code,signal)=>resolvePromise({code,signal}));
    });
    if(result.code!==0)throw new Error(`Wrangler deployment failed (${result.signal??result.code})`);
  }
}finally{await rm(stage,{recursive:true,force:true})}
