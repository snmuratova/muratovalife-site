import {notFound} from 'next/navigation';
import {readAdvent} from '../../lib/advent-store';
import Calendar from './Calendar';
import './advent.css';

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  return {title: (await readAdvent()).title + ' | MuratovaLife'};
}

export default async function AdventPage() {
  const settings = await readAdvent();
  if (!settings.visible) notFound();
  const {title, subtitle, cover, copy, price, postcardDay, freeDays} = settings;
  return <Calendar settings={{title, subtitle, cover, copy, price, postcardDay, freeDays}}/>;
}
