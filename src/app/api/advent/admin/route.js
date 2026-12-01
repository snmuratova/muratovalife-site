import {adventDefaults} from '../../../../lib/advent-defaults';
import {openingTime, readAdvent, saveAdvent} from '../../../../lib/advent-store';
import {isCmsAdmin, privateJson} from '../../../../lib/cms-auth';

const plainText = (data, limit = 2000) => typeof data === 'string' && data.length <= limit;
const asset = value => plainText(value) && (!value || /^https:\/\/[^\s]+$/i.test(value) ||
  /^\/(images|uploads)\/[a-zA-Z0-9._/-]+$/.test(value) && !value.includes('..'));
const range = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;

function validate(value) {
  if (!value || typeof value.visible !== 'boolean' || !range(value.freeDays, 1, 24) || !range(value.postcardDay, 1, 24)) return false;
  if (!['menu', 'title', 'subtitle', 'price'].every(key => plainText(value[key])) || !asset(value.cover) || !value.cover) return false;
  if (!Object.keys(adventDefaults.copy).every(key => plainText(value.copy?.[key], 10000))) return false;
  return Array.isArray(value.days) && value.days.length === 24 && value.days.every((day, index) =>
    day?.day === index + 1 && ['title', 'body', 'imageAlt'].every(key => plainText(day[key], 16000)) &&
    (day.closingLine === undefined || plainText(day.closingLine, 1000)) &&
    asset(day.image) && asset(day.audio) && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(day.opensAt) &&
    Number.isFinite(openingTime(day)) && [day.x, day.y].every(pos => Number.isFinite(pos) && pos >= 0 && pos <= 100) &&
    Array.isArray(day.options) && day.options.length <= 12 && day.options.every(option => plainText(option, 1000)));
}

export async function GET(request) {
  if (!isCmsAdmin(request)) return privateJson({error: 'Нет доступа'}, 401);
  return privateJson(await readAdvent());
}

export async function PUT(request) {
  if (!isCmsAdmin(request)) return privateJson({error: 'Нет доступа'}, 401);
  try {
    const raw = await request.text();
    if (raw.length > 600000) return privateJson({error: 'Слишком большой запрос'}, 413);
    const settings = JSON.parse(raw);
    if (!validate(settings)) return privateJson({error: 'Проверьте даты, ссылки и обязательные поля'}, 400);
    await saveAdvent(settings);
    return privateJson({ok: true});
  } catch {
    return privateJson({error: 'Не удалось сохранить календарь'}, 400);
  }
}
