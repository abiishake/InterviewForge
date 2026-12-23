// Starts a disposable PostgreSQL or SQL Server container and reads service databases for the checks.
import {execFileSync} from 'node:child_process';
import {DatabaseSync} from 'node:sqlite';
import {randomUUID} from 'node:crypto';
import {join} from 'node:path';

// Ports stay below 49152, because Windows reserves ranges above it. They differ from the defaults so a server already on this computer is never touched.
const servers={
 postgres:{
  image:'postgres:17-alpine',ports:'127.0.0.1:15432:5432',variables:['POSTGRES_PASSWORD'],
  connection:password=>`Host=127.0.0.1;Port=15432;Database=orderflow12;Username=postgres;Password=${password}`,
  query:(database,text)=>['psql','-h','127.0.0.1','-U','postgres','-d',database,'-v','ON_ERROR_STOP=1','-qAt','-c',text]
 },
 sqlserver:{
  image:'mcr.microsoft.com/mssql/server:2022-latest',ports:'127.0.0.1:14330:1433',variables:['ACCEPT_EULA','MSSQL_SA_PASSWORD'],
  connection:password=>`Server=127.0.0.1,14330;Database=OrderFlow12;User Id=sa;Password=${password};TrustServerCertificate=true`,
  query:(database,text)=>['/opt/mssql-tools18/bin/sqlcmd','-C','-S','localhost','-U','sa','-d',database,'-I','-b','-h','-1','-W','-Q','SET NOCOUNT ON; '+text]
 }
};

export function database(provider,root){
 const server=servers[provider];
 const name='check-'+provider;
 const password='Aa1-'+randomUUID();
 const secrets={...process.env,POSTGRES_PASSWORD:password,MSSQL_SA_PASSWORD:password,ACCEPT_EULA:'Y',PGPASSWORD:password,SQLCMDPASSWORD:password};
 const docker=(...args)=>execFileSync('docker',args,{encoding:'utf8',env:secrets,windowsHide:true,stdio:['ignore','pipe','pipe']}).trim();
 const ask=(target,text)=>docker('exec','-e','PGPASSWORD','-e','SQLCMDPASSWORD',name,...server.query(target,text)).split(/\r?\n/).filter(Boolean);
 const target=service=>service==='Catalog'?'orderflow12':'orderflow_'+service.toLowerCase();

 async function start(){
  if(!server)return 'Data Source=orderflow12.db';
  docker('run','-d','--rm','--name',name,'-p',server.ports,...server.variables.flatMap(v=>['-e',v]),server.image);
  process.on('exit',()=>{try{docker('rm','-f','-v',name)}catch{}});
  for(let n=0;;n++){
   try{ask(provider==='postgres'?'postgres':'master','SELECT 1');break}
   catch(error){if(n>60)throw error;await new Promise(done=>setTimeout(done,1000))}
  }
  return server.connection(password);
 }
 // Returns the first column of each row. Quote identifiers, because PostgreSQL keeps their case.
 function sql(service,text){
  if(server)return ask(target(service),text);
  const db=new DatabaseSync(join(root,'services',service,target(service)+'.db'));
  db.exec('PRAGMA busy_timeout=5000');
  try{return db.prepare(text).all().map(row=>String(Object.values(row)[0]))}finally{db.close()}
 }
 const tables=service=>sql(service,server?"SELECT table_name FROM information_schema.tables WHERE table_type='BASE TABLE' AND table_schema IN ('public','dbo')":"SELECT name FROM sqlite_master WHERE type='table'");
 return {start,sql,tables,no:provider==='postgres'?'false':'0'};
}
