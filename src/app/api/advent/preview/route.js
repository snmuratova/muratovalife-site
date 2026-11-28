import {isCmsAdmin, privateJson} from '../../../../lib/cms-auth';
import {createPreview, previewCookie} from '../../../../lib/advent-preview';
import {openingTime} from '../../../../lib/advent-store';

export async function POST(request) {
  if (!isCmsAdmin(request)) return privateJson({error: 'Нет доступа'}, 401);
  try {
    const {opensAt, purchased} = await request.json();
    const time = openingTime({opensAt});
    if (!Number.isFinite(time) || time < 0) return privateJson({error: 'Укажите дату предпросмотра'}, 400);
    const secure = new URL(request.url).protocol === 'https:' ? '; Secure' : '';
    const response = privateJson({ok: true});
    response.headers.set('Set-Cookie', previewCookie + '=' + createPreview(time, purchased === true) +
      '; Path=/api/advent; HttpOnly; SameSite=Strict; Max-Age=3600' + secure);
    return response;
  } catch {
    return privateJson({error: 'Не удалось включить предпросмотр'}, 400);
  }
}

export async function DELETE(request) {
  if (!isCmsAdmin(request)) return privateJson({error: 'Нет доступа'}, 401);
  const response = privateJson({ok: true});
  response.headers.set('Set-Cookie', previewCookie + '=; Path=/api/advent; HttpOnly; SameSite=Strict; Max-Age=0');
  return response;
}
