import {listOrders} from '../../../../lib/advent-payment';
import {isCmsAdmin,privateJson} from '../../../../lib/cms-auth';
export async function GET(request){if(!isCmsAdmin(request))return privateJson({},401);return privateJson({orders:await listOrders()});}
