// Run with Node 24, .NET 10, PowerShell 7 and the repository frontend dependencies installed.
import { roadmap } from '../frontend/interview-forge/src/app/features/enterprise-builder/roadmap.ts';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, basename } from 'node:path';
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import { setTimeout as wait } from 'node:timers/promises';
import assert from 'node:assert/strict';

const root = mkdtempSync(join(tmpdir(), 'orderflow-'));
console.log('Verification workspace', root);
const limits = JSON.parse(readFileSync('src/InterviewForge.Application/builder-steps.json','utf8'));
const run = (cwd, exe, ...args) => execFileSync(exe,args,{cwd,stdio:'inherit',windowsHide:true});
function write(cwd, path, lines) {
  const file = join(cwd,path);
  mkdirSync(dirname(file), {recursive:true});
  writeFileSync(file,lines.map(([code]) => code).join('\n')+'\n');
}
for (const architecture of ['modular','services']) {
  for (const apiStyle of ['minimal','controllers']) {
    const tickets = roadmap({architecture,apiStyle});
    assert.equal(tickets.flatMap(t=>t.lines).length,limits[[architecture,apiStyle,'sqlite'].join('/')][0]);
    const cwd = join(root, architecture+'-'+apiStyle);
    mkdirSync(cwd);
    const api = dirname(tickets[4].target);
    for (const [command] of tickets[1].lines.slice(0,2)) {
      const [exe,...args] = command.split(' ');
      run(cwd,exe,...args);
    }
    for (const t of tickets.slice(2,5)) write(cwd,t.target,t.lines);
    write(cwd,'check.ps1',tickets[5].lines.slice(1));
    run(cwd,'dotnet','build',api);
    const dir = join(cwd,api);
    const url = tickets[5].lines[0][0].split(' ').at(-1);
    const child = spawn('dotnet',['bin/Debug/net10.0/'+basename(api)+'.dll','--urls',url],
      {cwd:dir,windowsHide:true,stdio:'inherit'});
    try {
      for (let i=0;i<100 && child.exitCode===null;i++) {
        if (await fetch(url+'/api/products').catch(()=>null)) break;
        await wait(100);
      }
      assert.equal(child.exitCode,null);
      run(cwd,'pwsh','-NoProfile','-File','check.ps1');
    } finally {
      if (child.exitCode===null) {
        const stopped = once(child,'exit');
        child.kill();
        await stopped;
      }
    }
  }
}
const tickets = roadmap({architecture:'modular',apiStyle:'minimal'});
run(root,'pwsh','-NoProfile','-Command',tickets[6].lines[0][0].replace('npx.cmd', 'npx'));
for (const t of tickets.slice(7,9)) write(root,t.target,t.lines);
JSON.parse(readFileSync(join(root,tickets[7].target),'utf8'));
run(join(root,'frontend'),process.execPath,'node_modules/@angular/cli/bin/ng.js','build');
console.log('All four catalog APIs and the shared Angular screen passed.');
