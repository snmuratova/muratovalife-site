import {notFound} from 'next/navigation';
import {siteUrl} from '../../lib/seo';
import {readAdvent} from '../../lib/advent-store';
import Calendar from './Calendar';
import './advent.css';

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  const {title, subtitle} = await readAdvent();
  const url = siteUrl + '/uyutny-dekabr';
  return {
    title: title + ' | MuratovaLife',
    description: subtitle,
    alternates: {canonical: url},
    openGraph: {
      title,
      description: subtitle,
      url,
      siteName: 'MuratovaLife',
      locale: 'ru_RU',
      type: 'website',
      images: [{url: siteUrl + '/images/advent-share.png', width: 1200, height: 630, alt: 'Открытка «Уютный декабрь»'}],
    },
  };
}

export default async function AdventPage() {
  const settings = await readAdvent();
  if (!settings.visible) notFound();
  const {title, subtitle, cover, copy, price, postcardDay, freeDays} = settings;
  return <Calendar settings={{title, subtitle, cover, copy, price, postcardDay, freeDays}}/>;
}
