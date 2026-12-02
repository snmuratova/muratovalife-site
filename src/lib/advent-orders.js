import fs from 'node:fs/promises';
import path from 'node:path';
import {randomBytes} from 'node:crypto';
const dir = () => path.join(process.env.CMS_DATA_DIR || '/app/data','advent-orders');
export const token = () => randomBytes(24).toString('hex');
export async function getOrder(id){if(!/^[a-f0-9]{24}$/.test(id||'')) return null; try{return JSON.parse(await fs.readFile(path.join(dir(),id+'.json'),'utf8'));}catch(e){if(e.code==='ENOENT')return null;throw e;}}
export async function saveOrder(order){await fs.mkdir(dir(),{recursive:true,mode:0o700});const tmp=path.join(dir(),token()+'.tmp');await fs.writeFile(tmp,JSON.stringify(order),{mode:0o600});await fs.rename(tmp,path.join(dir(),order.id+'.json'));}
export async function listOrders(){let names;try{names=await fs.readdir(dir());}catch(e){if(e.code==='ENOENT')return [];throw e;}return (await Promise.all(names.filter(n=>/^[a-f0-9]{24}\.json$/.test(n)).map(n=>getOrder(n.slice(0,-5))))).filter(Boolean).sort((a,b)=>b.created.localeCompare(a.created));}
export async function hasAccess(request){const value=request.headers.get('cookie')?.match(/(?:^|;\s*)advent_access=([a-f0-9]{24}\.[a-f0-9]{48})(?:;|$)/)?.[1];if(!value)return false;const [id,key]=value.split('.');const order=await getOrder(id);return Boolean(order?.paid && order.key===key);}
export const legalReady=()=>Boolean(process.env.ADVENT_SELLER && process.env.ADVENT_CONTACT && process.env.ADVENT_INN && process.env.ADVENT_OGRNIP && process.env.ADVENT_LEGAL_APPROVED==='true');
