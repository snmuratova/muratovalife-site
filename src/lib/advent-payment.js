import fs from 'node:fs/promises';
import path from 'node:path';
import {randomBytes, createHash, timingSafeEqual} from 'node:crypto';
const dir = () => path.join(process.env.CMS_DATA_DIR || '/app/data', 'advent-orders');
export const amount = 350000;
export const enabled = () => process.env.ADVENT_PAYMENT_MODE === 'test' && !!process.env.TBANK_TERMINAL_KEY?.endsWith('DEMO') && !!process.env.TBANK_PASSWORD;
const hash = s => createHash('sha256').update(s).digest('hex');
export function token(data, password = process.env.TBANK_PASSWORD) {
  const fields = {...data, Password: password}; delete fields.Token;
  return hash(Object.keys(fields).sort().filter(k => ['string','number','boolean'].includes(typeof fields[k])).map(k => String(fields[k])).join(''));
}
export function validToken(data) {return typeof data.Token === 'string' && timingSafeEqual(Buffer.from(hash(data.Token)), Buffer.from(hash(token(data))));}
export async function bank(method, data) {
  if (!enabled()) throw Error('Disabled');
  const body = {...data, TerminalKey:process.env.TBANK_TERMINAL_KEY}; body.Token = token(body);
  const response = await fetch('https://securepay.tinkoff.ru/v2/'+method,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store',signal:AbortSignal.timeout(15000)});
  const result = await response.json();

if (!response.ok || result.Success !== true) {
  console.error('TBANK ERROR', {
    method,
    httpStatus: response.status,
    errorCode: result.ErrorCode
  });
  throw Error('Bank error');
}

return result;
}
export async function save(order) {await fs.mkdir(dir(),{recursive:true,mode:0o700}); const file=path.join(dir(),order.id+'.json');const tmp=file+'.'+randomBytes(8).toString('hex');await fs.writeFile(tmp,JSON.stringify(order),{mode:0o600});await fs.rename(tmp,file);}
export async function read(id) {if (!/^[a-f0-9]{32}$/.test(id||'')) return null;try{return JSON.parse(await fs.readFile(path.join(dir(),id+'.json'),'utf8'));}catch(e){if(e.code==='ENOENT') return null;throw e;}}
export async function createOrder(){const id=randomBytes(16).toString('hex'), secret=randomBytes(32).toString('hex');const order={id,secretHash:hash(secret),amount,createdAt:new Date().toISOString(),status:'NEW'};await save(order);return {order,secret};}
export async function session(request){const value=request.headers.get('cookie')?.match(/(?:^|;\s*)advent_order=([a-f0-9]{32})\.([a-f0-9]{64})(?:;|$)/);if(!value)return null;const order=await read(value[1]);return order && order.secretHash===hash(value[2])?order:null;}
export async function verify(order){if(!order?.paymentId || !enabled())return false;const state=await bank('GetState',{PaymentId:order.paymentId});if(String(state.PaymentId)!==String(order.paymentId)||String(state.OrderId)!==order.id||Number(state.Amount)!==amount||state.TerminalKey!==process.env.TBANK_TERMINAL_KEY)return false; order.status=state.Status;await save(order);return state.Status==='CONFIRMED';}
// Test payments must never unlock real content.
export async function purchased(request){return false;}
export async function listOrders(){try{return await Promise.all((await fs.readdir(dir())).filter(n=>/^[a-f0-9]{32}\.json$/.test(n)).map(async n=>{const {secretHash,...order}=await read(n.slice(0,-5));return order;}));}catch(e){if(e.code==='ENOENT')return [];throw e;}}
