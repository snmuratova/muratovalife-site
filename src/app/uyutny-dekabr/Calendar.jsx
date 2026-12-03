'use client';

import Checkout from './Checkout';
import Promo from './Promo';
import {metric,visit,opened} from './metrics';
import {useEffect, useRef, useState} from 'react';

const fill = (template, values) => template.replace(/\{(\w+)\}/g, (match, name) => values[name] ?? match);
const baseStorageKey = 'muratovalife:advent:2026';
const previewQuery = () => new URLSearchParams(window.location.search).has('preview') ? '&preview=1' : '';
const storageKey = () => baseStorageKey + previewQuery();
const emptyPostcard = {items: {}, note: ''};
const winterChecklist = '/images/advent-day-03-checklist.png';

function AudioDayContent({day, copy, cover, onClose}) {
  return <section className="advent-first-day" data-advent-day={day.day} style={{'--advent-first-day-cover': 'url(' + JSON.stringify(cover) + ')'}}>
    <header>
      <p className="advent-date">{fill(copy.date, {day: day.day})}</p>
      <h2>{day.title}</h2>
    </header>
    <div className="advent-first-day-intro">
      <h3>Добро пожаловать в «Уютный декабрь»!</h3>
      <p className="advent-body">{day.body}</p>
    </div>
    {day.audio && <div className="advent-first-day-player">
      <p>{copy.firstDayAudio}</p>
      <audio key={day.audio} controls onPlay={()=>metric('play',day.day)} onEnded={()=>metric('end',day.day)} preload="none" src={day.audio} aria-label={copy.firstDayAudio}/>
    </div>}
    {day.day === 1 && <p className="advent-first-day-quote">
      <span>Я не буду думать об этом сегодня.</span>
      <span>Я подумаю об этом завтра.</span>
    </p>}
    {day.day === 2 && day.closingLine && <p className="advent-first-day-quote">{day.closingLine}</p>}
    {day.day === 3 && <section className="advent-winter-checklist">
      <h3>Мои зимние привычки</h3>
      <a href={winterChecklist} target="_blank" rel="noopener noreferrer" aria-label="Открыть чек-лист в полном размере">
        <img src={winterChecklist} alt="Чек-лист зимних привычек с местом для заметок" loading="lazy"/>
      </a>
      <a className="advent-button" href={winterChecklist} onClick={()=>metric('download',day.day)} download>Скачать чек-лист</a>
    </section>}
    {onClose && <button type="button" className="advent-button" onClick={onClose}>К окошкам</button>}
  </section>;
}

export function DayContent({day, copy, cover, onClose, onSave, saved}) {
  const [choice, setChoice] = useState('');
  if (day.day <= 3) return <AudioDayContent day={day} copy={copy} cover={cover} onClose={onClose}/>;
  return <>
    <p className="advent-date">{fill(copy.date, {day: day.day})}</p>
    <h2>{day.title}</h2>
    {day.image && <img className="advent-day-image" src={day.image} alt={day.imageAlt}/>}
    <p className="advent-body">{day.body}</p>
    {day.audio && <audio controls onPlay={()=>metric('play',day.day)} onEnded={()=>metric('end',day.day)} preload="none" src={day.audio}/>}
    {day.options.length > 0 && <fieldset>
      <legend>{copy.choose}</legend>
      {day.options.map((option, i) => <label key={i}>
        <input type="radio" name="advent-choice" checked={choice === option} onChange={() => setChoice(option)}/> {option}
      </label>)}
    </fieldset>}
    {onSave && <button className="advent-button" onClick={() => onSave(choice)}>{saved ? copy.saved : copy.save}</button>}
  </>;
}

export default function Calendar({settings}) {
  const {title, subtitle, cover, copy, price, postcardDay, freeDays} = settings;
  const [days, setDays] = useState([]);
  const [preview, setPreview] = useState(null);
  const [selection, setSelection] = useState(null);
  const [postcard, setPostcard] = useState(emptyPostcard);
  const [note, setNote] = useState('');
  const [notice, setNotice] = useState('');
  const [loadError, setLoadError] = useState(false);
  const dialog = useRef(null);
  const sequence = useRef(0);

  async function refresh(signal) {
    try {
      const response = await fetch('/api/advent?' + previewQuery(), {signal, cache: 'no-store'});
      if (!response.ok) throw Error();
      const data = await response.json();
      setDays(data.days);
      setPreview(data.preview ? data : null);
      setLoadError(false);
    } catch (error) {
      if (error.name !== 'AbortError') setLoadError(true);
    }
  }

  useEffect(() => {
    visit();
    const controller = new AbortController();
    refresh(controller.signal);
    const timer = setInterval(() => refresh(controller.signal), 30000);
    try {
      const data = JSON.parse(localStorage.getItem(storageKey()));
      if (data?.items && typeof data.note === 'string') {
        setPostcard(data);
        setNote(data.note);
      }
    } catch {}
    return () => {controller.abort(); clearInterval(timer);};
  }, []);

  const dateLabel = day => fill(copy.date, {day});
  const dateOf = day => {
    const date = new Intl.DateTimeFormat('ru-RU', {day:'numeric', month:'long', timeZone:'Europe/Moscow'})
      .format(new Date(day.opensAt + ':00+03:00'));
    return fill(copy.dateTime, {date, time: day.opensAt.slice(11)});
  };

  async function openDay(day) {
    const trigger = document.activeElement;
    const request = ++sequence.current;
    setNotice('');
    try {
      const response = await fetch('/api/advent?day=' + day.day + previewQuery(), {cache: 'no-store'});
      const result = await response.json();
      if (request !== sequence.current) return;
      const status = response.ok ? 'available' : result.status;
      if(response.ok) opened(day.day);
      if (!status) throw Error();
      setSelection({...day, ...result.day, status});
      if (!dialog.current.open) {
        dialog.current.showModal();
        if (trigger instanceof HTMLElement) dialog.current.addEventListener('close', () => trigger.focus(), {once:true});
      }
    } catch {
      if (request === sequence.current) setNotice(copy.openError);
    }
  }

  function persist(next, feedback) {
    try {
      localStorage.setItem(storageKey(), JSON.stringify(next));
      setPostcard(next);
      setNotice(feedback);
    } catch {
      setNotice(copy.persistenceError);
    }
  }

  function downloadPostcard() {
    const escape = text => String(text).replace(/[&<>"']/g, char => ({
      '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;',
    })[char]);
    const cards = Object.values(postcard.items).map(item => {
      const image = new URL(item.image || cover, location.origin);
      const photo = ['https:', 'http:'].includes(image.protocol) ? '<img src="' + escape(image.href) + '" alt="">' : '';
      return '<article>' + photo + '<p>' + escape(item.label) + '</p></article>';
    }).join('');
    const html = '<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width">' +
      '<title>' + escape(copy.postcard) + '</title><style>body{max-width:740px;margin:32px auto;padding:12px;background:#f7f5ef;color:#394c40;font:18px Georgia,serif}' +
      'h1{text-align:center}section{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px}' +
      'article{border:1px solid #d9d0bf;background:#fffaf2;padding:12px}img{width:100%;height:115px;object-fit:cover}blockquote{white-space:pre-wrap;text-align:center}</style>' +
      '<h1>' + escape(copy.postcard) + '</h1><section>' + cards + '</section>' +
      (note.trim() ? '<blockquote>' + escape(note.trim()) + '</blockquote>' : '') + '</html>';
    const url = URL.createObjectURL(new Blob([html], {type: 'text/html;charset=utf-8'}));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'moya-zimnyaya-otkrytka.html';
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const isAudioDayOpen = selection?.status === 'available' && selection.day <= 3;
  const canSeeOffer = days.some(day => day.day === freeDays && day.status === 'available');
  const canPostcard = days.some(day => day.day === postcardDay && day.status === 'available');
  return <main className="advent-page">
    <header className="advent-intro advent-cover">
      <a className="advent-back advent-text-link" href="/">{copy.back}</a>
      <div className="advent-subtitle">
        <p>{subtitle}</p>
        <a className="advent-text-link" href="/uyutny-dekabr/about">{copy.detailsLink}</a>
      </div>
    </header>
    <section id="advent-windows" aria-labelledby="advent-title">
      <a className="advent-back advent-text-link advent-calendar-back" href="/">{copy.back}</a>
      <h1 id="advent-title">{title}</h1>
      <p className="advent-mobile-hint">{copy.mobileHint}</p>
      <div className="advent-viewport" tabIndex={0}>
        <div className="advent-village">
          <img src={cover} alt={copy.imageAlt}/>
          {days.map(day => <button key={day.day} id={'advent-day-' + day.day} type="button"
            className={'advent-window ' + day.status + (day.today ? ' today' : '') + (day.paid ? ' premium' : '')}
            style={{left: day.x + '%', top: day.y + '%'}}
            aria-label={fill(copy.dayLabel, {date: dateLabel(day.day), status: (day.today ? copy.today + '. ' : '') + copy[day.status] + (day.paid && day.status === 'future' ? '. ' + copy.paid : '')})}
            onClick={() => openDay(day)}><span>{day.day}</span></button>)}
        </div>
      </div>
      <div className="advent-entry">
        <a className="advent-button" style={{marginTop:40,background:'#DDE5DC',color:'#394c40'}} onClick={()=>metric('free')} href="#advent-day-1">{copy.calendarStart}</a>
        <p className="advent-note">{copy.freeNote}</p>
      </div>
      {loadError && <button className="advent-retry" onClick={() => refresh()}>{copy.openError}</button>}
      <p role="status">{notice}</p>
    </section>
    <dialog ref={dialog} className={'advent-dialog' + (isAudioDayOpen ? ' advent-first-day-dialog' : '')} onClose={() => {setSelection(null); setNotice('');}}>
      {selection && <>
        <button type="button" className="advent-close" onClick={() => dialog.current.close()}>{copy.close}</button>
        {selection.status === 'available' ? <>
          <DayContent key={selection.day} day={selection} copy={copy} cover={cover} onClose={() => dialog.current.close()}
            saved={Boolean(postcard.items[selection.day])}
            onSave={selection.day === postcardDay ? null : choice => persist({
              ...postcard, items: {...postcard.items, [selection.day]: {
                label: choice ? selection.title + ' · ' + choice : selection.title,
                image: selection.image, alt: selection.imageAlt,
              }},
            }, copy.saved)}/>
          {selection.day === postcardDay && <a className="advent-button" href="#advent-postcard" onClick={() => dialog.current.close()}>{copy.openPostcard}</a>}
        </> : <>
          <h2>{dateLabel(selection.day)}</h2>
          <p>{selection.status === 'future' ? fill(copy.opens, {date: dateOf(selection)}) : copy.paid}</p>
          {selection.status === 'future' && selection.paid && <p>{copy.paid}</p>}
          {selection.status === 'paid' && canSeeOffer && <a className="advent-button" href="#advent-offer" onClick={() => dialog.current.close()}>{copy.offer}</a>}
        </>}
        <p role="status">{notice}</p>
      </>}
    </dialog>
    {canPostcard && <section id="advent-postcard" className="advent-panel">
      <h2>{copy.postcard}</h2>
      <p>{copy.postcardLead}</p>
      {Object.keys(postcard.items).length > 0 ? <ul className="advent-saved">
        {Object.entries(postcard.items).map(([day, item]) => <li key={day}>
          {item.image && <img src={item.image} alt={item.alt || ''}/>}
          <span>{item.label}</span>
        </li>)}
      </ul> : <p>{copy.postcardEmpty}</p>}
      <label>{copy.note}<textarea value={note} maxLength={500} placeholder={copy.notePlaceholder} onChange={e => setNote(e.target.value)}/></label>
      <button className="advent-button" onClick={() => persist({...postcard, note: note.trim()}, copy.noteSaved)}>{copy.saveNote}</button>
      <button className="advent-secondary" onClick={downloadPostcard}>{copy.download}</button>
      <p role="status">{notice}</p>
    </section>}
    {canSeeOffer && freeDays < 24 && <section id="advent-offer" className="advent-panel">
      <h2>{copy.offer}</h2>
      <p>{copy.offerLead}</p>
      {price && <p><strong>{copy.priceLabel} </strong>{price}</p>}
      {preview?.purchased ? <p>{copy.paymentSuccess}</p> : <>
        {preview && <p>{copy.paymentPending}</p>}
        <Checkout/>
        <Promo/>
      </>}
    </section>}
    <img className="advent-footer-art" src="/images/advent-footer.webp" alt="" width={720} height={360} loading="lazy"/>
  </main>;
}
