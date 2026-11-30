import fs from 'node:fs/promises';
import path from 'node:path';

const types = {pdf:'application/pdf', png:'image/png', jpg:'image/jpeg', mp3:'audio/mpeg', m4a:'audio/mp4'};

export async function GET(request, {params}) {
  const {name} = await params;
  if (!/^[a-f0-9-]{36}\.(pdf|png|jpg|mp3|m4a)$/.test(name)) return new Response(null, {status:404});
  try {
    const bytes = await fs.readFile(path.join(process.env.CMS_DATA_DIR || '/app/data', 'uploads', name));
    const ext = name.split('.').pop();
    const headers = new Headers({
      'Content-Type':types[ext],
      'X-Content-Type-Options':'nosniff',
      'Content-Disposition':ext === 'pdf' ? 'attachment' : 'inline',
      'Cache-Control':'public,max-age=86400',
    });
    if (ext === 'mp3' || ext === 'm4a') {
      headers.set('Accept-Ranges', 'bytes');
      const range = request.headers.get('range');
      if (range) {
        const match = /^bytes=(\d*)-(\d*)$/.exec(range);
        const start = match?.[1] ? Number(match[1]) : Math.max(0, bytes.length - Number(match?.[2]));
        const end = match?.[1] && match?.[2] ? Math.min(bytes.length - 1, Number(match[2])) : bytes.length - 1;
        if (!match || start > end || !Number.isFinite(start)) {
          headers.set('Content-Range', 'bytes */' + bytes.length);
          return new Response(null, {status:416, headers});
        }
        headers.set('Content-Range', 'bytes ' + start + '-' + end + '/' + bytes.length);
        headers.set('Content-Length', String(end - start + 1));
        return new Response(bytes.subarray(start, end + 1), {status:206, headers});
      }
    }
    headers.set('Content-Length', String(bytes.length));
    return new Response(bytes, {headers});
  } catch {
    return new Response(null, {status:404});
  }
}
