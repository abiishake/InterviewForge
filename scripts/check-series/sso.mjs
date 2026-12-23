// Signs in through a real Keycloak container, following the same redirects and forms as a browser.
import {execFileSync} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import {join} from 'node:path';
import {setTimeout as wait} from 'node:timers/promises';
import assert from 'node:assert/strict';

const container='check-keycloak';
const provider='http://localhost:8180/realms/orderflow';
const site='http://localhost:4200'; // the address in the lesson; requests to it go straight to the API here

// Call before the app starts, because it reads these settings once.
export function startProvider(root,env){
 const secret=randomUUID();
 Object.assign(env,{Sso__Authority:provider,Sso__ClientId:'orderflow-web',Sso__ClientSecret:secret,Sso__Name:'Keycloak'});
 execFileSync('docker',['run','-d','--rm','--name',container,'-p','127.0.0.1:8180:8080','-e','SSO_SECRET',
  '-v',join(root,'ops','keycloak')+':/opt/keycloak/data/import:ro','quay.io/keycloak/keycloak:26.4','start-dev','--import-realm'],{env:{...process.env,SSO_SECRET:secret},windowsHide:true});
}
export function stopProvider(){try{execFileSync('docker',['rm','-f',container],{stdio:'ignore',windowsHide:true})}catch{}}

export async function checkSso(base){
 for(let n=0;;n++){
  if((await fetch(provider+'/.well-known/openid-configuration').catch(()=>null))?.ok)break;
  assert(n<120,'Keycloak did not start');
  await wait(1000);
 }
 const browser=()=>{
  const jars={}; // one cookie jar per server
  const visit=async(url,form)=>{
   const real=url.startsWith(site)?base+url.slice(site.length):url;
   const jar=jars[new URL(real).origin]??={};
   const r=await fetch(real,{redirect:'manual',method:form?'POST':'GET',body:form&&new URLSearchParams(form),
    headers:{Cookie:Object.entries(jar).map(([k,v])=>k+'='+v).join('; '),'X-OrderFlow':'1'}});
   for(const line of r.headers.getSetCookie()){
    const [pair]=line.split(';'),i=pair.indexOf('=');
    if(/expires=Thu, 01 Jan 1970|max-age=0/i.test(line))delete jar[pair.slice(0,i)];else jar[pair.slice(0,i)]=pair.slice(i+1);
   }
   const location=r.headers.get('location')&&new URL(r.headers.get('location'),real).href;
   if(location?.startsWith(provider)&&real.startsWith(provider))return visit(location); // steps inside the provider
   return {status:r.status,location,text:await r.text(),cookies:r.headers.getSetCookie()};
  };
  return {visit,app:path=>visit(base+'/api'+path)};
 };
 const link=(html,pattern)=>{const found=html.match(pattern)?.[1];assert(found,'Keycloak page not recognized: '+html.replace(/<(script|style)[\s\S]*?<\/\1>|<[^>]*>/g,' ').replace(/\s+/g,' ').slice(0,300));return new URL(found.replaceAll('&amp;','&'),provider).href};
 const begin=async b=>{
  const r=await b.app('/session/sso');
  assert.equal(r.status,302);
  assert(r.location.startsWith(provider+'/protocol/openid-connect/auth'));
  for(const cookie of r.cookies)assert(/httponly/i.test(cookie)&&/samesite=lax/i.test(cookie),'temporary cookies are protected');
  return b.visit(r.location);
 };
 const register=async(b,username)=>{
  const page=await b.visit(link((await begin(b)).text,/href="([^"]*\/registrations?[^"]*)"/));
  const password='A9!'+randomUUID();
  const done=await b.visit(link(page.text,/<form[^>]*action="([^"]*)"/),{username,password,'password-confirm':password,email:username+'@example.test',firstName:'Test',lastName:'Person'});
  assert.equal(done.status,302,'registration was refused');
  assert(done.location.startsWith(site+'/api/session/sso/callback'));
  return done.location;
 };
 const finish=async(b,callback)=>{
  const r=await b.visit(callback);
  assert.equal(r.status,302);
  return r.location;
 };

 assert.deepEqual(JSON.parse((await browser().app('/session/options')).text),{sso:'Keycloak'});
 const username='sso'+randomUUID().slice(0,8);
 const person=browser();
 const callback=await register(person,username);

 // Someone else cannot use this person's code, because the matching cookies are missing
 const thief=browser();
 assert.equal(await finish(thief,callback),site+'/login?sso=failed');
 assert.equal((await thief.app('/session/me')).status,401);

 // The rightful browser signs in as an ordinary member
 const again=await begin(person);
 assert.equal(await finish(person,again.location),site+'/inventory');
 const me=JSON.parse((await person.app('/session/me')).text);
 assert.equal(me.name,username);
 assert.equal(me.manager,false);
 assert.equal((await person.app('/products')).status,200);
 assert.equal((await person.visit(base+'/api/products',{name:'No'})).status,403);

 // A second visit finds the same account without another password
 assert.equal(await finish(person,(await begin(person)).location),site+'/inventory');
 assert.equal(JSON.parse((await person.app('/session/me')).text).id,me.id);

 // A matching name gives no access to an existing or reserved account
 const local={name:'local'+randomUUID().slice(0,8),password:'A9!'+randomUUID()};
 const json={'X-OrderFlow':'1','Content-Type':'application/json'};
 assert.equal((await fetch(base+'/api/session/register',{method:'POST',headers:json,body:JSON.stringify(local)})).status,204);
 for(const name of [local.name,'warehouse']){
  const impostor=browser();
  assert.equal(await finish(impostor,await register(impostor,name)),site+'/inventory');
  const account=JSON.parse((await impostor.app('/session/me')).text);
  assert.match(account.name,new RegExp('^'+name+'-[0-9a-f]{6}$'));
  assert.equal(account.manager,false);
 }
 console.log('PASS: single sign-on, account linking and stolen codes');
}
