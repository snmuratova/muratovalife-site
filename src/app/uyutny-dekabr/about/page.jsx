import {notFound} from 'next/navigation';
import {readAdvent} from '../../../lib/advent-store';
import '../advent.css';

export const dynamic = 'force-dynamic';

export default async function AdventAbout() {
  const {visible, title, price, copy} = await readAdvent();
  if (!visible) notFound();

  return <main className="advent-page advent-about">
    <header className="advent-intro">
      <a className="advent-text-link" href="/uyutny-dekabr">{copy.backToCalendar}</a>
      <h1>{title}</h1>
      <h2>{copy.infoTitle}</h2>
      <p>{copy.infoLead}</p>
    </header>
    <section>
      <h2>{copy.questionsTitle}</h2>
      <ul>{[copy.questionRest, copy.questionSimplicity, copy.questionFun, copy.questionFamily].map((text, i) => <li key={i}>{text}</li>)}</ul>
    </section>
    <section className="advent-about-invitation">
      <h2>{copy.invitationTitle}</h2>
      <p>{copy.invitationText}</p>
      <p>{copy.fullPriceLabel} <strong>{price}</strong></p>
      <a className="advent-button" href="#advent-checkout">{copy.buy}</a>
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
      <dl>
        {[[copy.guideTitle, copy.guideText], [copy.practicesTitle, copy.practicesText], [copy.keepsakeTitle, copy.keepsakeText]].map(([heading, text], i) =>
          <div key={i}><dt>{heading}</dt><dd>{text}</dd></div>)}
      </dl>
    </section>
    <section className="advent-about-invitation">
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
