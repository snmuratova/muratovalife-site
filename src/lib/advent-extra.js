import fs from 'node:fs/promises';
import path from 'node:path';
import {randomBytes} from 'node:crypto';
const dir=()=>path.join(process.env.CMS_DATA_DIR||'/app/data','advent-extra');
export const dateKey=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Moscow'}).format(new Date());
export async function read(name,fallback){try{return JSON.parse(await fs.readFile(path.join(dir(),name+'.json'),'utf8'));}catch(e){if(e.code==='ENOENT')return fallback;throw e;}}
export async function write(name,data){await fs.mkdir(dir(),{recursive:true,mode:0o700});const tmp=path.join(dir(),randomBytes(12).toString('hex')+'.tmp');await fs.writeFile(tmp,JSON.stringify(data),{mode:0o600});await fs.rename(tmp,path.join(dir(),name+'.json'));}
let queue=Promise.resolve();
export function serial(fn){const next=queue.then(fn);queue=next.catch(()=>{});return next;}
export const codes=()=>read('codes',{});
