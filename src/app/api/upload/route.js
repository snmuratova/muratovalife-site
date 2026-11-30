import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash, randomUUID, timingSafeEqual} from 'node:crypto';

export const runtime = 'nodejs';

function extension(bytes, type) {
  if (bytes.subarray(0, 5).toString() === '%PDF-') return 'pdf';
  if (bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return 'png';
  if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return 'jpg';

  const mp3 = bytes.subarray(0, 3).toString() === 'ID3' ||
    (bytes[0] === 255 && (bytes[1] & 224) === 224);
  if (type === 'audio/mpeg' && mp3) return 'mp3';

  if (bytes.length >= 16 && bytes.subarray(4, 8).toString() === 'ftyp') {
    const brand = bytes.subarray(8, 12).toString();
    if (brand === 'M4A ' || (type === 'audio/mp4' && ['isom', 'mp42', 'mp41'].includes(brand))) return 'm4a';
  }
  return null;
}

export async function POST(request) {
  const secret = process.env.CMS_PASSWORD || '';
  const hash = value => createHash('sha256').update(value).digest();
  if (secret.length < 16 || !timingSafeEqual(hash(request.headers.get('authorization') || ''), hash('Bearer ' + secret))) {
    return Response.json({error: 'Нет доступа'}, {status: 401});
  }

  try {
    if (Number(request.headers.get('content-length')) > 11000000) throw Error();
    const file = (await request.formData()).get('file');
    if (!file || typeof file.arrayBuffer !== 'function' || file.size > 10000000) throw Error();
    const bytes = Buffer.from(await file.arrayBuffer());
    const ext = extension(bytes, file.type);
    if (!ext) throw Error();
    const name = randomUUID() + '.' + ext;
    const directory = path.join(process.env.CMS_DATA_DIR || '/app/data', 'uploads');
    await fs.mkdir(directory, {recursive: true});
    await fs.writeFile(path.join(directory, name), bytes, {flag: 'wx'});
    return Response.json({url: '/uploads/' + name});
  } catch {
    return Response.json({error: 'Допустимы PDF, JPG, PNG, MP3 и M4A до 10 МБ'}, {status: 400});
  }
}
