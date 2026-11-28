import {createHash, timingSafeEqual} from 'node:crypto';

export function isCmsAdmin(request) {
  const secret = process.env.CMS_PASSWORD;
  if (!secret || secret.length < 16) return false;
  const hash = value => createHash('sha256').update(value).digest();
  return timingSafeEqual(hash(request.headers.get('authorization') || ''), hash('Bearer ' + secret));
}

export function privateJson(body, status = 200) {
  return Response.json(body, {status, headers: {'Cache-Control': 'no-store'}});
}
