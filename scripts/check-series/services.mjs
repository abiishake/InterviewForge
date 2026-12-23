// Runs the microservices path as separate processes and tests it through Edge.
// From sprint 6 it starts its own broker, cache, storage and mail containers and removes them afterwards.
import {spawn,execFileSync} from 'node:child_process';
import {createSign,generateKeyPairSync,randomUUID} from 'node:crypto';
import {existsSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {setTimeout as wait} from 'node:timers/promises';
import {once} from 'node:events';
import assert from 'node:assert/strict';
import {startProvider,stopProvider,checkSso} from './sso.mjs';

const ports={Catalog:5088,Edge:5090,Delivery:5091,Identity:5092,Orders:5093,Work:5094};
const edge='http://127.0.0.1:5090';
const docker=(...args)=>execFileSync('docker',args,{encoding:'utf8',windowsHide:true}).trim();
const labs={
 'check-rabbit':['-p','127.0.0.1:5672:5672','rabbitmq:4-alpine'],
 'check-kafka':['-p','127.0.0.1:9092:9092','apache/kafka:3.9.1'],
 'check-cache':['-p','127.0.0.1:6379:6379','redis:7-alpine'],
 'check-blob':['-p','127.0.0.1:10000:10000','mcr.microsoft.com/azure-storage/azurite:3.35.0'],
 'check-mail':['-p','127.0.0.1:1025:1025','-p','127.0.0.1:8025:8025','axllent/mailpit:v1.24']
};

export async function check({root,env,store,run,sprints,follow,until}){
 const broker=env.Broker==='Kafka'?'check-kafka':'check-rabbit';
 if(until>=6)docker('info'); // fail before the long build when Docker is not running
 for(const sprint of sprints.slice(2,until))follow(sprint);
 const names=Object.keys(ports).filter(name=>existsSync(join(root,'services',name)));
 const frontend=spawn('pwsh',['-NoProfile','-Command','npm.cmd run build; exit $LASTEXITCODE'],{cwd:join(root,'frontend'),env,stdio:'inherit',windowsHide:true});
 const built=once(frontend,'exit');
 for(const name of names)run('dotnet build services/'+name+' -v quiet --nologo');
 if(until>=8)run('node cloud/check.cjs');
 if(until>=9)for(const suite of ['Rules','Stock'])run('dotnet test tests/'+suite);
 if(until>=11)run('npm.cmd run build',join(root,'console-ui'));
 assert.equal((await built)[0],0,'Angular build');

 for(const name of ['Identity','Orders','Work'])env['ConnectionStrings__'+name]=env.ConnectionStrings__Catalog.replace(/orderflow12/i,'orderflow_'+name.toLowerCase());
 env.ServiceKey=randomUUID();
 // A resumed workspace already has its manager, so keep that practice password beside it.
 const saved=join(root,'.practice-password');
 const existing=existsSync(saved);
 const password=existing?readFileSync(saved,'utf8'):'A9!'+randomUUID();
 if(!existing){
 writeFileSync(saved,password);
 run(`$env:ORDERFLOW_SETUP='${password}'; dotnet run --project services/Identity --no-build --no-launch-profile -- --setup-manager`);
 }

 const running=new Map();
 const start=async name=>{
  const url='http://127.0.0.1:'+ports[name];
  assert(!await fetch(url).catch(()=>null),`Port ${ports[name]} is already in use`);
  running.set(name,spawn('dotnet',[`bin/Debug/net10.0/${name}.dll`,'--urls',url],{cwd:join(root,'services',name),env,windowsHide:true,stdio:'inherit'}));
  for(let n=0;n<150;n++){if(await fetch(url+'/health/live').catch(()=>null))return;await wait(100)}
  throw new Error(name+' did not start');
 };
 const stop=async name=>{
  const process=running.get(name);
  running.delete(name);
  if(process?.exitCode===null){const done=once(process,'exit');process.kill();await done}
 };
 // Reads a service database directly, as an operator would. No service does this to another.
 const {sql,tables,no}=store;
 const session=()=>{
  let cookie='';
  const call=async(path,status,body,method=body?'POST':'GET')=>{
   const r=await fetch(edge+'/api'+path,{method,headers:{Cookie:cookie,'X-OrderFlow':'1','Content-Type':'application/json'},body:body&&JSON.stringify(body)});
   const text=await r.text();
   assert.equal(r.status,status,`${method} ${path}: ${text.slice(0,150)}`);
   if(r.headers.has('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0];
   return text?JSON.parse(text):null;
  };
  call.cookie=()=>cookie;
  call.use=value=>{cookie=value};
  return call;
 };
 const eventually=async(what,test)=>{for(let n=0;n<150;n++){if(await test())return;await wait(200)}throw new Error('Timed out: '+what)};

 const containers=until<6?[]:[broker,'check-cache',...(until>=7?['check-blob','check-mail']:[])];
 try{
  for(const name of containers)docker('run','-d','--rm','--name',name,...labs[name]);
  if(until>=12)startProvider(root,env);
  await Promise.all(names.map(start));
  const anonymous=session(),member=session(),other=session(),manager=session();

  // Sessions and roles
  await anonymous('/products',401);
  const account={name:'member'+randomUUID().slice(0,8),password,manager:true};
  const second={name:'second'+randomUUID().slice(0,8),password};
  await anonymous('/session/register',400,{name:'warehouse',password});
  for(const [call,who] of [[member,account],[other,second]]){await call('/session/register',204,who);await call('/session/login',204,who)}
  await manager('/session/login',204,{name:'warehouse',password});
  await anonymous('/session/login',401,{...account,password:'wrong'});
  assert.equal((await member('/session/me',200)).manager,false);
  assert.equal((await manager('/session/me',200)).manager,true);
  const products=await member('/products',200);
  await member('/products',403,{name:'No',stock:1});
  await manager('/products/1',204,{...products[0],stock:12},'PUT'); // also restocks a resumed workspace
  assert.equal((await fetch(edge+'/api/session/logout',{method:'POST'})).status,400);

  // A token signed by anyone else, or altered, is refused by every service
  const [head,payload]=member.cookie().split('=')[1].split('.');
  const forger=generateKeyPairSync('ec',{namedCurve:'P-256'}).privateKey;
  const claims=Buffer.from(JSON.stringify({...JSON.parse(Buffer.from(payload,'base64url')),role:'Manager'})).toString('base64url');
  const signature=createSign('SHA256').update(head+'.'+claims).sign({key:forger,dsaEncoding:'ieee-p1363'}).toString('base64url');
  for(const name of names.filter(n=>!['Edge','Delivery'].includes(n))){
   const path={Identity:'/api/session/me',Catalog:'/api/products',Orders:'/api/orders',Work:'/api/work/leave'}[name];
   const ask=cookie=>fetch(`http://127.0.0.1:${ports[name]}${path}`,{headers:{Cookie:cookie}}).then(r=>r.status);
   assert.equal(await ask(member.cookie()),200,name+' accepts the real token');
   assert.equal(await ask(`OrderFlow.Session=${head}.${claims}.${signature}`),401,name+' refuses a forged token');
   assert.equal(await ask(''),401,name+' protects itself without Edge');
   assert.equal((await fetch(`http://127.0.0.1:${ports[name]}/health/ready`)).status,200);
  }
  const stolen=other.cookie();
  await other('/session/logout',204,{});
  await other('/products',401);
  other.use(stolen);
  await other('/session/me',401);
  await other('/session/login',204,second);
  console.log('PASS: sessions, roles and forged tokens');

  // Each database holds only its own tables
  assert(!tables('Catalog').some(t=>t.startsWith('AspNet')||t==='Purchase'));
  assert(!tables('Identity').some(t=>['Products','Purchase','Reservation'].includes(t)));
  if(names.includes('Orders'))assert(!tables('Orders').some(t=>t.startsWith('AspNet')||['Products','Reservation'].includes(t)));
  if(names.includes('Work'))assert(!tables('Work').some(t=>t.startsWith('AspNet')||['Products','Purchase'].includes(t)));
  console.log('PASS: databases are separate');

  if(until>=4){
   const stock=async()=>(await member('/products',200))[0].stock;
   const before=await stock();
   const events=until>=6;
   const state=async id=>(await member('/orders',200)).find(o=>o.id===id)?.state;
   const decided=async order=>{await eventually('decision',async()=>!['Placed',undefined].includes(await state(order.id)));return order};
   const buy=async quantity=>{
    const order=await member('/orders',events?202:200,{productId:1,quantity});
    return events?decided(order):order;
   };
   const move=(call,order,action,status=204)=>call(`/orders/${order.id}/${action}`,status,{});
   const settled=expected=>eventually('stock '+expected,async()=>await stock()===expected);

   const order=await buy(2);
   assert.equal(order.cents,until>=5?2250:2000);
   assert.equal(await stock(),before-2);
   assert.equal((await other('/orders',200)).length,0);
   await move(other,order,'cancel',404);
   await move(member,order,'ship',409);
   if(until>=7){
    await member('/receipts/'+order.id,409,{});
    await stop('Delivery');
    await move(member,order,'pay',502);
    assert.equal(await state(order.id),'Pending');
    await start('Delivery');
   }
   await move(member,order,'pay');
   if(until>=7){
    await other('/receipts/'+order.id,404,{});
    assert((await member('/receipts/'+order.id,200,{})).text.includes('Keyboard x 2'));
    const mail=await (await fetch('http://127.0.0.1:8025/api/v1/messages')).json();
    assert.equal(mail.messages.length,1);
    const hub=await fetch(edge+'/api/live/negotiate?negotiateVersion=1',{method:'POST',headers:{Cookie:member.cookie(),'X-OrderFlow':'1'}});
    assert.equal(hub.status,200);
    console.log('PASS: payment, receipt, email and live channel');
   }
   await move(member,order,'cancel',409);
   await move(manager,order,'ship');
   await move(member,order,'return');
   await move(manager,order,'refund');
   await move(manager,order,'refund',409);
   await settled(before);
   const cancelled=await buy(1);
   await move(member,cancelled,'cancel');
   await settled(before);
   assert.equal((await member('/orders',200)).find(o=>o.id===order.id).item,'Keyboard');
   console.log('PASS: order lifecycle and stock');

   if(!events){
    await member('/orders',409,{productId:1,quantity:50});
    await member('/orders',409,{productId:999,quantity:1});
    const id=randomUUID();
    const reserve=(key,method='PUT')=>fetch(`http://127.0.0.1:5088/internal/reservations/${id}`,{method,headers:{'X-OrderFlow':'1','X-Service-Key':key,'Content-Type':'application/json'},body:method==='PUT'?JSON.stringify({productId:1,quantity:3}):undefined});
    assert.equal((await reserve('wrong')).status,401);
    assert.equal((await fetch(edge+'/internal/reservations/'+id,{method:'PUT'})).status,404);
    const repeats=await Promise.all([1,2,3].map(()=>reserve(env.ServiceKey)));
    assert(repeats.some(r=>r.status===200));
    assert.equal((await reserve(env.ServiceKey)).status,200);
    assert.equal(await stock(),before-3);
    for(let n=0;n<2;n++)assert.equal((await reserve(env.ServiceKey,'DELETE')).status,204);
    assert.equal(await stock(),before);
    console.log('PASS: repeated reservations take stock once and internal routes are private');
    await stop('Catalog');
    await member('/orders',503,{productId:1,quantity:1});
    assert.equal((await member('/orders',200)).length,2);
    await start('Catalog');
    assert.equal(await stock(),before);
    console.log('PASS: Catalog outage');
   }
   if(events){
    const rejected=await buy(50);
    assert.equal(await state(rejected.id),'Rejected');
    assert.equal(await state((await member('/orders',202,{productId:999,quantity:1}).then(decided)).id),'Rejected');
    assert.equal(await stock(),before);

    // Sending every stored event again must change nothing
    const kept=await buy(3);
    await settled(before-3);
    const states=JSON.stringify(await member('/orders',200));
    const unsent=name=>Number(sql(name,`SELECT count(*) FROM "Outgoing" WHERE "Sent"=${no}`)[0]);
    const handled=()=>['Catalog','Orders'].reduce((sum,name)=>sum+Number(sql(name,'SELECT count(*) FROM "Handled"')[0]),0);
    const seen=handled();
    for(const name of ['Orders','Catalog'])sql(name,`UPDATE "Outgoing" SET "Sent"=${no}`);
    await eventually('repeated events',async()=>!unsent('Orders')&&!unsent('Catalog'));
    await wait(1500);
    assert.equal(handled(),seen);
    assert.equal(await stock(),before-3);
    assert.equal(JSON.stringify(await member('/orders',200)),states);
    console.log('PASS: rejected orders and repeated events');

    // Orders survive a stopped consumer, then a stopped broker
    await stop('Catalog');
    const waiting=await member('/orders',202,{productId:1,quantity:1});
    await wait(1500);
    assert.equal(await state(waiting.id),'Placed');
    await start('Catalog');
    await decided(waiting);
    assert.equal(await stock(),before-4);
    docker('pause',broker);
    const paused=await member('/orders',202,{productId:1,quantity:1});
    await wait(1500);
    assert.equal(await state(paused.id),'Placed');
    docker('unpause',broker);
    await decided(paused);
    assert.equal(await stock(),before-5);
    console.log('PASS: consumer and broker outages');

    // One unreadable message is set aside and later orders still work
    sql('Orders',`INSERT INTO "Outgoing" ("EventId","Type","Key","Body","Sent") VALUES ('${randomUUID().toUpperCase()}','order.placed','bad','{"OrderId":"bad"}',${no})`);
    const after=await buy(1);
    assert.equal(await state(after.id),'Pending');
    if(env.Broker!=='Kafka')assert(/catalog\.dead\s+1/.test(docker('exec',broker,'rabbitmqctl','list_queues','name','messages')));
    sql('Orders',`DELETE FROM "Outgoing" WHERE "Key"='bad'`); // keep it out of the next run of a resumed workspace
    console.log('PASS: failing message set aside');

    // Status reads use the cache, check the owner and work without it
    assert.equal((await member('/orders/'+after.id,200)).state,'Pending');
    assert(docker('exec','check-cache','redis-cli','GET','order:'+after.id).includes('Pending'));
    await other('/orders/'+after.id,404);
    docker('pause','check-cache');
    assert.equal((await member('/orders/'+after.id,200)).state,'Pending');
    docker('unpause','check-cache');
    for(const open of [kept,waiting,paused,after])await move(member,open,'cancel');
    assert.equal((await member('/orders/'+after.id,200)).state,'Cancelled');
    await settled(before);
    console.log('PASS: cached status and restock');
   }
   if(until>=5){
    await stop('Delivery');
    await member('/orders',503,{productId:1,quantity:1});
    assert.equal(await stock(),before);
    await start('Delivery');
    console.log('PASS: Delivery outage leaves stock unchanged');
   }
  }
  if(until>=9)run('./tests/access.ps1');
  if(until>=11){
   for(const kind of ['support','leave']){
    await member('/work/'+kind,204,{summary:'Example '+kind});
    const item=(await member('/work/'+kind,200))[0];
    assert.equal((await other('/work/'+kind,200)).length,0);
    await member(`/work/${kind}/${item.id}/true`,403,{});
    await manager(`/work/${kind}/${item.id}/true`,204,{});
    await manager(`/work/${kind}/${item.id}/false`,409,{});
    await manager('/work/'+kind,204,{summary:'Own request'});
    await manager(`/work/${kind}/${(await manager('/work/'+kind,200))[0].id}/true`,409,{});
   }
   console.log('PASS: work requests');
  }
  if(until>=12)await checkSso(edge);
  console.log('Microservices checks passed through sprint',until);
 }finally{
  for(const name of [...running.keys()])await stop(name);
  stopProvider();
  for(const name of containers)try{docker('rm','-f',name)}catch{}
 }
}
