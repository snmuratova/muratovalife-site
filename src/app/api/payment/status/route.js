import {session,verify,enabled} from '../../../../lib/advent-payment';
import {privateJson} from '../../../../lib/cms-auth';
export async function GET(request){if(!enabled())return privateJson({enabled:false});try{const order=await session(request);return privateJson({enabled:true,confirmed:order?await verify(order):false});}catch{return privateJson({enabled:true,error:'Не удалось проверить платёж'},502);}}
