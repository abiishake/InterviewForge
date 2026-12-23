// Node 24 + PowerShell 7. Server providers require an isolated local test server.
// For Postgres set BUILDER_PG to a connection string prefix ending in a semicolon.
// For LocalDB set BUILDER_LOCALDB to a disposable instance name.
import { roadmap } from '../frontend/interview-forge/src/app/features/enterprise-builder/roadmap.ts';
import { backend } from '../frontend/interview-forge/src/app/features/enterprise-builder/backend.ts';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, basename } from 'node:path';
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import { setTimeout as wait } from 'node:timers/promises';
import assert from 'node:assert/strict';

const root = mkdtempSync(join(tmpdir(), 'builder12-'));
console.log('Verification workspace', root);
const providers = process.argv.slice(2);
const limits = JSON.parse(readFileSync('src/InterviewForge.Application/builder-steps.json','utf8'));
for (const provider of ['sqlite','postgres','sqlserver']) {
  for (const architecture of ['modular','services']) {
    for (const apiStyle of ['minimal','controllers']) {
      const stack = {architecture,apiStyle};
      const first = roadmap(stack);
      const next = backend(stack, provider);
      const steps = next.flatMap(t=>t.lines);
      assert(steps.every(([code,why])=>code.trim() && !code.includes('\n') && why.length>20));
      assert.equal(steps.length, limits[[architecture,apiStyle,provider].join('/')][1]);
      if (!(providers.length ? providers : ['sqlite']).includes(provider)) continue;
      const cwd = join(root,provider+'-'+architecture+'-'+apiStyle);
      mkdirSync(cwd);
      const api = dirname(first[4].target);
      const env = {...process.env, DOTNET_CLI_TELEMETRY_OPTOUT:'1'};
      const database = 'BuilderTest'+basename(root).replaceAll('-','')+architecture+apiStyle;
      if (provider==='postgres') {
        assert(env.BUILDER_PG);
        env.ConnectionStrings__Catalog = env.BUILDER_PG+'Database='+database;
      } else if (provider==='sqlserver') {
        assert(env.BUILDER_LOCALDB);
        env.ConnectionStrings__Catalog = 'Server=(localdb)\\'+env.BUILDER_LOCALDB+';Database='+database+';Integrated Security=true;TrustServerCertificate=true';
      } else env.ConnectionStrings__Catalog='Data Source=orderflow12.db';
      const run = (exe,...args) => execFileSync(exe,args,{cwd,env,stdio:'inherit',windowsHide:true});
      const dotnet = ([code]) => run(...code.split(' '));
      const write = (file,lines) => {
        mkdirSync(join(cwd,dirname(file)),{recursive:true});
        writeFileSync(join(cwd,file),lines.map(([c])=>c).join('\n')+'\n');
      };
      console.log('Testing',provider,architecture,apiStyle);
      first[1].lines.slice(0,2).forEach(dotnet);
      for(const t of first.slice(2,5)) write(t.target,t.lines);
      write('check.ps1',first[5].lines.slice(1));
      next[0].lines.slice(2).forEach(dotnet);
      next[1].lines.filter(([c])=>c.startsWith('dotnet ')).forEach(dotnet);
      for(const t of next.slice(2,7)) write(t.target,t.lines);
      write('check-crud.ps1',next[8].lines);
      run('dotnet','build',api);
      next[7].lines.slice(0,-1).forEach(dotnet);
      const url = next[7].lines.at(-1)[0].split(' ').at(-1);
      const dir = join(cwd,api);
      const child = spawn('dotnet',['bin/Debug/net10.0/'+basename(api)+'.dll','--urls',url],
        {cwd:dir,env,windowsHide:true,stdio:'inherit'});
      try {
        for(let i=0;i<150 && child.exitCode===null;i++){
          if ((await fetch(url+'/api/products').catch(()=>null))?.ok) break;
          await wait(100);
        }
        assert.equal(child.exitCode,null);
        for(const file of ['check.ps1','check-crud.ps1','check-crud.ps1','check.ps1'])
          run('pwsh','-NoProfile','-File',file);
      } finally {
        if(child.exitCode===null) {
          const stopped=once(child,'exit');
          child.kill();
          await stopped;
        }
      }
    }
  }
}
console.log('V12 verification passed');
