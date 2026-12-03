import fs from 'node:fs/promises';
import path from 'node:path';
import {randomUUID} from 'node:crypto';
import {adventDefaults} from './advent-defaults';

const directory = () => process.env.CMS_DATA_DIR || '/app/data';
const filename = () => path.join(directory(), 'advent.json');

export async function readAdvent() {
  try {
    const saved = JSON.parse(await fs.readFile(filename(), 'utf8'));
    const settings = {...adventDefaults, ...saved, copy: {...adventDefaults.copy, ...saved.copy}};
    if (Array.isArray(saved.days)) {
      const [firstDay, secondDay, thirdDay, fourthDay] = adventDefaults.days;
      settings.days = saved.days.map(day => {
        if (day.day === 1 && saved.firstDayEdition !== adventDefaults.firstDayEdition) {
          return {...day, title: firstDay.title, body: firstDay.body};
        }
        if (day.day === 2) {
          const updated = saved.secondDayEdition !== adventDefaults.secondDayEdition;
          const body = updated ? secondDay.body : day.body;
          const audio = (!day.audio && updated) || day.audio === '/images/advent-day-02.mp3'
            ? secondDay.audio : day.audio;
          return {
            ...day,
            title: updated ? secondDay.title : day.title,
            body: day.closingLine === undefined
              ? body.replace('\n\nВ сегодняшнем аудио поговорим о том, как стремление к совершенству мешает наслаждаться жизнью.', '')
              : body,
            audio,
            closingLine: day.closingLine ?? secondDay.closingLine,
          };
        }
        if (day.day === 3 && saved.thirdDayEdition !== adventDefaults.thirdDayEdition) {
          return {...day, title: thirdDay.title, body: thirdDay.body, audio: thirdDay.audio};
        }
        if (day.day === 4 && saved.fourthDayEdition !== adventDefaults.fourthDayEdition) {
          return {...day, title: fourthDay.title, body: fourthDay.body,
            options: fourthDay.options, closingLine: fourthDay.closingLine};
        }
        // Update the old default placement while preserving custom window positions.
        if (settings.cover === adventDefaults.cover && day.day === 7 && day.x === 89 && day.y === 89.5) {
          return {...day, x: adventDefaults.days[6].x};
        }
        return day;
      });
    }
    settings.fourthDayEdition = adventDefaults.fourthDayEdition;
    settings.thirdDayEdition = adventDefaults.thirdDayEdition;
    settings.secondDayEdition = adventDefaults.secondDayEdition;
    settings.firstDayEdition = adventDefaults.firstDayEdition;
    return settings;
  } catch (error) {
    if (error.code === 'ENOENT') return adventDefaults;
    throw error;
  }
}

export async function saveAdvent(settings) {
  await fs.mkdir(directory(), {recursive: true});
  const temp = path.join(directory(), randomUUID() + '.tmp');
  try {
    await fs.writeFile(temp, JSON.stringify(settings), {mode: 0o600});
    await fs.rename(temp, filename());
  } finally {
    await fs.rm(temp, {force: true});
  }
}

export function openingTime(day) {
  return Date.parse(day.opensAt + ':00+03:00');
}

export function dayStatus(day, settings, now = Date.now(), hasPurchase = false) {
  if (openingTime(day) > now) return 'future';
  return day.day <= settings.freeDays || hasPurchase ? 'available' : 'paid';
}
