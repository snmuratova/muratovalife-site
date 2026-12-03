import Checkout from '../Checkout';
import Promo from '../Promo';
import AboutMetrics from '../AboutMetrics';
import {notFound} from 'next/navigation';
import {readAdvent} from '../../../lib/advent-store';
import '../advent.css';
import './about.css';

export const dynamic = 'force-dynamic';

export default async function AdventAbout() {
  const {visible, title, price, copy} = await readAdvent();
  if (!visible) notFound();

  return <main className="advent-page advent-about">
    <AboutMetrics/>
    <div className="advent-about-opening">
      <header className="advent-intro advent-cover">
        <div className="advent-subtitle advent-about-cover">
          <h1>{title}</h1>
          <p className="advent-about-script">{copy.infoTitle}</p>
          <p className="advent-about-lead">{copy.infoLead}</p>
          <a className="advent-secondary advent-about-open" href="/uyutny-dekabr#advent-windows">{copy.aboutCalendarLink}</a>
        </div>
      </header>
      <section className="advent-about-questions" aria-labelledby="advent-questions-title">
        <h2 id="advent-questions-title">{copy.questionsTitle}</h2>
        <ul>{[copy.questionRest, copy.questionSimplicity, copy.questionFun, copy.questionFamily].map((text, i) => <li key={i}>{text}</li>)}</ul>
        <div className="advent-about-invitation">
          <h3>{copy.invitationTitle}</h3>
        </div>
      </section>
    </div>
    <p className="advent-about-transition">{copy.invitationText}</p>
    <section>
      <h2>{copy.calmTitle}</h2>
      <p>{copy.calmText}</p>
    </section>
    <section>
      <h2>{copy.visionTitle}</h2>
      <ul>{[copy.visionMorning, copy.visionWalk, copy.visionTogether, copy.visionChoice].map((text, i) => <li key={i}>{text}</li>)}</ul>
    </section>
    <section>
      <h2>{copy.includesTitle}</h2>
      <dl className="advent-includes">
        {[[copy.guideTitle, copy.guideText], [copy.practicesTitle, copy.practicesText], [copy.keepsakeTitle, copy.keepsakeText]].map(([heading, text], i) =>
          <div key={i}><dt>{heading}</dt><dd>{text}</dd></div>)}
      </dl>
    </section>
    {copy.calmClosing && <aside className="advent-calm-closing" aria-label={copy.letterTitle || undefined}>
      {copy.letterTitle && <h2>{copy.letterTitle}</h2>}
      <p>{copy.calmClosing}</p>
      {copy.letterSignature && <footer className="advent-letter-signature">{copy.letterSignature}</footer>}
    </aside>}
    <div className="advent-about-ending">
      <section className="advent-about-invitation advent-about-gift">
        <h2>{copy.giftTitle}</h2>
        <p>{copy.fullPriceLabel} <strong>{price}</strong></p>
        <a className="advent-button" href="#advent-checkout">{copy.giftLink}</a>
      </section>
      <section id="advent-checkout" className="advent-about-invitation">
        <Checkout/>
        <a className="advent-button" id="advent-free-start" style={{marginTop:40,background:'#DDE5DC',color:'#394c40'}} href="/uyutny-dekabr#advent-windows">{copy.start}</a>
        <Promo/>
      </section>
      <img className="advent-footer-art" src="/images/advent-footer.webp" alt="" width={720} height={360} loading="lazy"/>
    </div>
  </main>;
}
