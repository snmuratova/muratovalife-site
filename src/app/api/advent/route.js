import {hasAccess} from '../../../lib/advent-orders';
import {readAdvent, dayStatus} from '../../../lib/advent-store';
import {privateJson} from '../../../lib/cms-auth';

import {readPreview} from '../../../lib/advent-preview';

export async function GET(request) {
  const settings = await readAdvent();
  const preview = new URL(request.url).searchParams.has('preview') ? readPreview(request) : null;
  const purchased = preview ? preview.purchased : await hasAccess(request);
  const now = preview?.time ?? Date.now();
  const today = new Intl.DateTimeFormat('en-CA', {timeZone: 'Europe/Moscow'}).format(new Date(now));
  const requestDay = new URL(request.url).searchParams.get('day');
  if (!settings.visible) return privateJson({}, 404);
  if (requestDay !== null) {
    const day = settings.days.find(entry => String(entry.day) === requestDay);
    if (!day) return privateJson({}, 404);
    const status = dayStatus(day, settings, now, purchased);
    return privateJson(status === 'available' ? {day} : {status}, status === 'available' ? 200 : 403);
  }
  return privateJson({preview: Boolean(preview), purchased: Boolean(purchased), days: settings.days.map(day => ({
    day: day.day, x: day.x, y: day.y, opensAt: day.opensAt,
    paid: day.day > settings.freeDays, today: day.opensAt.startsWith(today),
    status: dayStatus(day, settings, now, purchased),
  }))});
}
