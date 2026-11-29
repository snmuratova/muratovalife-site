'use client';

import {useEffect, useRef, useState} from 'react';
import styles from './AdventPopup.module.css';

const sessionKey = 'muratovalife-advent-popup-2026';
const shareText = 'Новый адвент «Уютный декабрь» ❤️\nПереходите по ссылке, чтобы узнать, как прожить декабрь уютно и с удовольствием.';

export default function AdventPopup({title, subtitle, freeNote, detailsLink, url}) {
  const dialog = useRef(null);
  const [copyStatus, setCopyStatus] = useState('');
  const telegram = new URLSearchParams({url, text: shareText});

  useEffect(() => {
    try {
      if (sessionStorage.getItem(sessionKey)) return;
    } catch {}
    const timeout = window.setTimeout(() => {
      const element = dialog.current;
      if (!element || element.open) return;
      element.showModal();
      try {
        sessionStorage.setItem(sessionKey, '1');
      } catch {}
    }, 1400);
    return () => window.clearTimeout(timeout);
  }, []);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopyStatus('copied');
    } catch {
      setCopyStatus('manual');
    }
  }

  return (
    <dialog ref={dialog} className={styles.dialog} aria-labelledby="advent-popup-title" aria-describedby="advent-popup-description">
      <button className={styles.close} type="button" aria-label="Закрыть" onClick={() => dialog.current.close()}>×</button>
      <h2 id="advent-popup-title">{title}</h2>
      <p className={styles.subtitle}>{subtitle}</p>
      <p id="advent-popup-description">
        С 1 по 24 декабря каждый день открывается новое окошко с короткой практикой или зимним ритуалом.
        {freeNote && <span className={styles.note}>{freeNote}</span>}
      </p>
      <a className={styles.cta} href="/uyutny-dekabr/about">{detailsLink}</a>
      <img className={styles.art} src="/images/advent-footer.webp" width="720" height="360" alt=""/>
      <div className={styles.share}>
        <button type="button" onClick={copyLink}>Скопировать ссылку</button>
        <a href={'https://t.me/share/url?' + telegram} target="_blank" rel="noopener noreferrer">Поделиться через Telegram</a>
      </div>
      <div className={styles.shareHelp} role="status">
        {copyStatus === 'copied' && 'Ссылка скопирована.'}
        {copyStatus === 'manual' && <input readOnly aria-label="Ссылка на календарь" value={url} onFocus={event => event.currentTarget.select()}/>}
      </div>
    </dialog>
  );
}
