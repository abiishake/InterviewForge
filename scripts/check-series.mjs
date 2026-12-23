// Builds the learner's OrderFlow app from the published lessons and tests it.
//   --write           regenerate src/InterviewForge.Application/builder-steps.json
//   --counts          only check that the generated step limits match the lessons (used by CI)
//   --services        follow the microservices path instead of the monolith
//   --controllers     use controllers instead of Minimal API
//   --until=<sprint>  stop after this sprint (microservices path)
//   --resume=<folder>  continue a workspace from an earlier run after its last finished sprint
//   --broker=Kafka    use Kafka instead of RabbitMQ
//   --database=postgres|sqlserver  use a disposable database container instead of SQLite (needs Docker, not with --resume)
// Building and running needs PowerShell 7, .NET 10, Node 24 and, from microservices sprint 6, Docker. Set LABS=1 to include the monolith's Docker labs.
//   --sso             also test the monolith's single sign-on against Keycloak (needs Docker; always on for microservices)
import {registerHooks} from 'node:module';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';
import {database} from './check-series/database.mjs';

// The Angular sources import each other without file extensions.
registerHooks({resolve(specifier,context,next){
 try{return next(specifier,context)}
 catch(error){if(!specifier.startsWith('.'))throw error;return next(specifier+'.ts',context)}
}});
const lessons='../frontend/interview-forge/src/app/features/enterprise-builder/';
const {curriculum}=await import(lessons+'curriculum.ts');
const {course}=await import(lessons+'course.ts');

const flag=name=>process.argv.includes('--'+name);
const option=name=>process.argv.find(a=>a.startsWith('--'+name+'='))?.split('=')[1];
const manifest='src/InterviewForge.Application/builder-steps.json';
const counts={};
for(const architecture of ['modular','services']) for(const apiStyle of ['minimal','controllers']) for(const databaseProvider of ['sqlite','postgres','sqlserver']){
 const sprints=curriculum({architecture,apiStyle,databaseProvider});
 const lines=sprints.flatMap(s=>s.tickets).flatMap(t=>t.lines);
 const bad=lines.find(([code,why])=>!code.trim()||code.includes('\n')||why.trim().length<=15);
 assert(!bad,'Every step needs one line of code and an explanation: '+bad);
 counts[[architecture,apiStyle,databaseProvider].join('/')]=sprints.map(s=>s.end-s.first);
}
const text='{\n'+Object.entries(counts).map(([k,v])=>`  "${k}": [${v.join(', ')}]`).join(',\n')+'\n}\n';
if(flag('write'))writeFileSync(manifest,text);
assert.equal(readFileSync(manifest,'utf8').replaceAll('\r\n','\n'),text,'Step limits are out of date. Run: node scripts/check-series.mjs --write');
if(flag('counts')||flag('write')){console.log(text);process.exit()}

const stack={architecture:flag('services')?'services':'modular',apiStyle:flag('controllers')?'controllers':'minimal',databaseProvider:option('database')??'sqlite'};
const until=Number(option('until')??12);
const sprints=curriculum(stack);
const root=option('resume')??mkdtempSync(join(tmpdir(),'order-series-'));
const progress=join(root,'.sprint');
const finished=option('resume')?Number(readFileSync(progress,'utf8')):0;
console.log(root);
const {api}=course(stack);
assert(stack.databaseProvider==='sqlite'||!option('resume'),'A database container does not survive the run, so it cannot be resumed');
const store=database(stack.databaseProvider,root);
const env={...process.env,ConnectionStrings__Catalog:await store.start(),SigningKeyPath:join(root,'signing.pem'),Broker:option('broker')??'Rabbit',NG_CLI_ANALYTICS:'false',DOTNET_CLI_TELEMETRY_OPTOUT:'1'};
function run(cmd,cwd=root){execFileSync('pwsh',['-NoProfile','-Command',cmd+'; exit $LASTEXITCODE'],{cwd,env,stdio:'inherit',windowsHide:true})}
function put(path,text){mkdirSync(dirname(join(root,path)),{recursive:true});writeFileSync(join(root,path),text+'\n')}
function apply(t){
 if(!t.file)return;
 let text=t.lines.map(([l])=>l).join('\n');
 const anchor=t.before||t.replace;
 if(anchor){
  const rows=readFileSync(join(root,t.file),'utf8').trimEnd().split(/\r?\n/);
  const i=rows.findIndex(l=>l.trimStart().startsWith(anchor));
  assert(i>=0,t.file+': '+anchor);
  rows.splice(i,t.replace?1:0,text);
  text=rows.join('\n');
 }
 put(t.file,text);
}
// Terminal steps that change the learner's files or database. Interactive drills and Git steps are left out.
const automated=/^(dotnet (new (web|classlib|xunit)|add|ef (migrations add|database update))|npm\.cmd (install|exec)|Add-Content|Remove-Item (services|tests)|\(Get-Content) ?/;
function follow(sprint){
 if(sprint.version<=finished)return;
 console.log('--- sprint',sprint.version,sprint.title);
 for(const t of sprint.tickets){
  apply(t);
  if(t.file)continue;
  const commands=t.lines.map(([cmd])=>cmd).filter(cmd=>automated.test(cmd));
  const load=t.lines.some(([cmd])=>cmd==='. ./env.ps1')?". ./env.ps1; ":'';
  for(const cmd of commands)run(load+cmd+(/^dotnet add \S+ package/.test(cmd)?' --no-restore':'')); // the next build restores once
 }
 writeFileSync(progress,String(sprint.version));
}
const [first,second]=sprints.map(s=>s.tickets);
if(!finished){
run('dotnet new gitignore');
for(const [cmd] of [...first[1].lines.slice(0,2),...second[0].lines.slice(3),...second[1].lines.filter(([cmd])=>cmd.startsWith('dotnet add '))])run(cmd);
for(const t of second.slice(2,7))apply({...t,file:t.target});
for(const i of [0,2])run(second[7].lines[i][0]);
run(first[6].lines[0][0]);
put('frontend/proxy.conf.json',first[7].lines.map(([l])=>l).join('\n'));
}

const tools={sso:flag('sso'),root,env,store,run,api,sprints,follow,until};
if(stack.architecture==='services')await (await import('./check-series/services.mjs')).check(tools);
else await (await import('./check-series/monolith.mjs')).check(tools);
