import {enabled,bank,createOrder,save,amount} from '../../../../lib/advent-payment';
import {privateJson} from '../../../../lib/cms-auth';
export async function POST(request){
 if(!enabled())return privateJson({error:'Оплата пока недоступна'},503);
 if(request.headers.get('origin')!==process.env.ADVENT_SITE_ORIGIN)return privateJson({},403);
 try{const {order,secret}=await createOrder();const init=await bank('Init',{Amount:amount,OrderId:order.id,Description:'Уютный декабрь — тест',PayType:'O'});order.paymentId=String(init.PaymentId);await save(order);const qr=await bank('GetQr',{PaymentId:order.paymentId,DataType:'PAYLOAD'});if(typeof qr.Data!=='string'||!qr.Data.startsWith('https://'))throw Error();const response=privateJson({url:qr.Data});response.headers.set('Set-Cookie',`advent_order=${order.id}.${secret}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000`);return response;}catch{return privateJson({error:'Не удалось создать тестовый платёж'},502);}
}
