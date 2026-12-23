// Runs the finished monolith and checks sessions, roles, orders and workflows.
import {spawn} from 'node:child_process';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';
import {setTimeout as wait} from 'node:timers/promises';
import {once} from 'node:events';
import assert from 'node:assert/strict';
import {startProvider,stopProvider,checkSso} from './sso.mjs';

export async function check({root,env,run,api,sprints,follow,sso}){
for(const sprint of sprints.slice(2))follow(sprint);
run('dotnet build '+api);
run('dotnet test tests/Rules');
run('node cloud/check.cjs');
for (const dir of ['services/Edge','services/Delivery']) run('dotnet build '+dir);
run('npm.cmd run build',join(root,'frontend'));
run('npm.cmd run build',join(root,'console-ui'));
const password='A9!'+randomUUID();
env.ORDERFLOW_SETUP=password;
run('dotnet run --project '+api+' --no-build --no-launch-profile -- --setup-manager');
delete env.ORDERFLOW_SETUP;
const extras=[];
if(!env.LABS)delete env.Broker; // the monolith relays events only when a broker is running
if(env.LABS){
 for(const [dir,port] of [['Delivery',5091],['Edge',5090]]){
   extras.push(spawn('dotnet',['bin/Debug/net10.0/'+dir+'.dll','--urls','http://127.0.0.1:'+port],{cwd:join(root,'services',dir),env,windowsHide:true,stdio:'inherit'}));
 }
 env.DeliveryUrl=env.PaymentUrl='http://127.0.0.1:5091';
}
const base='http://127.0.0.1:'+(env.LABS?5090:5088)+'/api';
if(sso)startProvider(root,env);
const child=spawn('dotnet',['bin/Debug/net10.0/'+api.split('/').at(-1)+'.dll','--urls','http://127.0.0.1:5088'],{cwd:join(root,api),env,windowsHide:true,stdio:'inherit'});
try{
for(let n=0;n<100;n++){
 if((await fetch(base+'/products').catch(()=>null))?.status===401)break;
 await wait(100);
}
assert.equal(child.exitCode,null);
run('./tests/access.ps1');
let cookie='';
async function request(path,status,body,method=body?'POST':'GET'){
 const r=await fetch(base+path,{method,headers:{Cookie:cookie,'X-OrderFlow':'1','Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});
 const result=await r.text();
 assert.equal(r.status,status,path+' '+result.slice(0,150));
 if(r.headers.has('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0];
 return result?JSON.parse(result):null;
}
const creds={name:'member'+randomUUID().slice(0,8),password,manager:true};
await request('/products',401);
await request('/session/register',204,creds);
await request('/session/login',204,creds);
assert.equal((await request('/session/me',200)).manager,false);
const products=await request('/products',200);
await request('/products',403,{name:'No',stock:1});
const memberCookie=cookie;
await request('/work/leave',204,{summary:'Example request'});
const work=(await request('/work/leave',200))[0];
await request('/work/leave/'+work.id+'/true',403,{});
const order=await request('/orders',200,{productId:1,quantity:1});
const action=a=>request('/orders/'+order.id+'/'+a,204,{});
assert.equal((await request('/orders',200))[0].id,order.id);
await action('pay');
if(env.LABS){
 assert.equal(order.cents,1225);
 const receipt=await request('/receipts/'+order.id,200,{});
 assert(receipt.text.includes(order.id));
 console.log('Receipt delivered',order.id);
 await wait(2500);
}
await request('/orders/'+order.id+'/ship',409,{});
const other={name:'second'+randomUUID().slice(0,8),password};
await request('/session/register',204,other);
await request('/session/login',204,other);
assert.equal((await request('/orders',200)).length,0);
assert.equal((await request('/work/leave',200)).length,0);
await request('/orders/'+order.id+'/cancel',404,{});
cookie=memberCookie;
{
 await request('/session/login',204,{name:'warehouse',password});
 const manager=cookie;
 await request('/work/leave/'+work.id+'/true',204,{});
 await request('/work/leave/'+work.id+'/false',409,{});
 await action('ship');
 cookie=memberCookie;
 await action('return');
 cookie=manager;
 await action('refund');
 await request('/orders/'+order.id+'/refund',409,{});
 assert.equal((await request('/products',200))[0].stock,products[0].stock);
 cookie=memberCookie;
}
await request('/session/logout',204,{});
await request('/products',401);
{
 await request('/session/login',204,{name:'warehouse',password});
 assert.equal((await request('/session/me',200)).manager,true);
 await request('/products/1',204,products[0],'PUT');
}
console.log('Session and role checks passed');
if(sso)await checkSso(base.slice(0,-4));
}finally{
stopProvider();
for(const proc of [child,...extras])if(proc.exitCode===null){const done=once(proc,'exit');proc.kill();await done}}
}
