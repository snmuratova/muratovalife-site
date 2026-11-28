import {notFound} from 'next/navigation';
import {readAdvent} from '../../../lib/advent-store';
import '../advent.css';

export const dynamic = 'force-dynamic';

export default async function AdventAbout() {
  const {visible, title, price, copy} = await readAdvent();
  if (!visible) notFound();

  return <main className="advent-page advent-about">
    <header className="advent-intro advent-cover">
      <a className="advent-back advent-text-link" href="/uyutny-dekabr">{copy.backToCalendar}</a>
      <div className="advent-subtitle advent-about-cover">
        <h1>{title}</h1>
        <p className="advent-about-script">{copy.infoTitle}</p>
        <p className="advent-about-lead">{copy.infoLead}</p>
      </div>
    </header>
    <section className="advent-about-questions" aria-labelledby="advent-questions-title">
      <h2 id="advent-questions-title">{copy.questionsTitle}</h2>
      <ul>{[copy.questionRest, copy.questionSimplicity, copy.questionFun, copy.questionFamily].map((text, i) => <li key={i}>{text}</li>)}</ul>
      <div className="advent-about-invitation">
        <h3>{copy.invitationTitle}</h3>
        <p>{copy.invitationText}</p>
      </div>
    </section>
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
    <section className="advent-about-invitation advent-about-gift">
      <h2>{copy.giftTitle}</h2>
      <p>{copy.fullPriceLabel} <strong>{price}</strong></p>
      <a className="advent-button" href="#advent-checkout">{copy.giftLink}</a>
    </section>
    <section id="advent-checkout" className="advent-about-invitation">
      <p>{copy.paymentUnavailable}</p>
      <a className="advent-button" href="/uyutny-dekabr#advent-windows">{copy.start}</a>
    </section>
    <img className="advent-footer-art" src="/images/advent-footer.webp" alt="" width={720} height={360} loading="lazy"/>
  </main>;
}
