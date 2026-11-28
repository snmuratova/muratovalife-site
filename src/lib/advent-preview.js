import {createHmac, timingSafeEqual} from 'node:crypto';

export const previewCookie = 'advent_preview';
const sign = message => createHmac('sha256', process.env.CMS_PASSWORD).update(message).digest('hex');

export function createPreview(time, purchased) {
  const payload = [time, Date.now() + 3600000, Number(purchased)].join('.');
  return payload + '.' + sign(payload);
}

export function readPreview(request) {
  if (!process.env.CMS_PASSWORD || process.env.CMS_PASSWORD.length < 16) return null;
  const cookie = request.headers.get('cookie')?.split(';').map(value => value.trim())
    .find(value => value.startsWith(previewCookie + '='))?.slice(previewCookie.length + 1);
  if (!cookie || !/^\d+\.\d+\.[01]\.[0-9a-f]{64}$/.test(cookie)) return null;
  const [time, expires, purchase, signature] = cookie.split('.');
  if (Number(expires) < Date.now() || !Number.isFinite(Number(time))) return null;
  const expected = sign([time, expires, purchase].join('.'));
  if (!timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return null;
  return {time: Number(time), purchased: purchase === '1'};
}
