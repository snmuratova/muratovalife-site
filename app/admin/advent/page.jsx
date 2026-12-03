'use client';

import {useState} from 'react';
import {DayContent} from '../../uyutny-dekabr/Calendar';
import '../../uyutny-dekabr/advent.css';

const copyLabels = {
  firstDayAudio: 'Подпись плеера первого окошка',
  detailsLink: 'Ссылка подробнее',
  infoTitle: 'Заголовок информации',
  infoLead: 'Вступление',
  questionsTitle: 'Заголовок вопросов',
  questionRest: 'Вопрос об отдыхе',
  questionSimplicity: 'Вопрос о простоте',
  questionFun: 'Вопрос о радости',
  questionFamily: 'Вопрос о близких',
  invitationTitle: 'Заголовок предложения',
  invitationText: 'Текст предложения',
  calmTitle: 'Заголовок о покое',
  calmText: 'Текст о покое',
  visionTitle: 'Заголовок образа декабря',
  visionMorning: 'Тихое утро',
  visionWalk: 'Прогулка',
  visionTogether: 'Вечер с близкими',
  visionChoice: 'Свои планы',
  includesTitle: 'Заголовок состава',
  guideTitle: 'Название мини-гида',
  guideText: 'Описание мини-гида',
  practicesTitle: 'Название практик',
  practicesText: 'Описание практик',
  keepsakeTitle: 'Название открытки в составе',
  keepsakeText: 'Описание открытки в составе',
  letterTitle: 'Заголовок письма',
  calmClosing: 'Текст письма',
  letterSignature: 'Подпись письма',
  giftTitle: 'Заголовок подарка',
  giftLink: 'Подарочная ссылка',
  fullPriceLabel: 'Подпись полной стоимости',
  aboutCalendarLink: 'Кнопка «Открыть адвент-календарь» на странице описания',
  backToCalendar: 'Ссылка обратно к календарю',
  start:'Кнопка входа', calendarStart:'Кнопка под календарём', freeNote:'Подпись под кнопкой', calendar:'Название области с окнами',
  imageAlt:'Описание обложки', back:'Ссылка на главную', close:'Кнопка закрытия',
  date:'Дата окошка ({day})', opens:'Закрытое окно ({date})', dateTime:'Дата открытия ({date}, {time})',
  available:'Доступно', today:'Сегодня', future:'Будущее окошко', paid:'Платное окошко',
  dayLabel:'Доступное имя окна ({date}, {status})', save:'Сохранить ритуал', saved:'Ритуал сохранён',
  choose:'Подсказка для выбора', openError:'Ошибка открытия', postcard:'Название открытки',
  postcardLead:'Вступление к открытке', postcardEmpty:'Пустая открытка', note:'Название поля своей фразы',
  notePlaceholder:'Подсказка в поле фразы', saveNote:'Кнопка сохранения фразы', noteSaved:'Фраза сохранена',
  download:'Кнопка скачивания', offer:'Заголовок предложения', offerLead:'Описание предложения',
  priceLabel:'Подпись цены', emailLabel:'Поле email', buy:'Кнопка оплаты',
  paymentUnavailable:'Оплата недоступна', paymentSuccess:'Оплата подтверждена', paymentPending:'Оплата не завершена',
  paymentRetry:'Кнопка повтора оплаты', emailSubject:'Тема письма о доступе', emailBody:'Текст письма ({link})',
  purchaseName:'Наименование покупки', openPostcard:'Открыть открытку',
  persistenceError:'Ошибка сохранения на устройстве',
  mobileHint:'Подсказка для телефона', checkoutHint:'Подсказка об оплате',
};

export default function AdventAdmin() {
  const [password, setPassword] = useState('');
  const [settings, setSettings] = useState(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [positionDay, setPositionDay] = useState(1);
  const [previewDate, setPreviewDate] = useState('2026-12-08T12:00');
  const [previewPurchase, setPreviewPurchase] = useState(false);
  const [previewReady, setPreviewReady] = useState(false);
  const headers = {Authorization: 'Bearer ' + password};

  async function request(method) {
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch('/api/advent/admin', {
        method, headers: {...headers, 'Content-Type': 'application/json'},
        body: method === 'PUT' ? JSON.stringify(settings) : undefined,
      });
      const data = await response.json();
      if (!response.ok) throw Error(data.error);
      if (method === 'GET') setSettings(data);
      else setMessage('Изменения сохранены');
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function preview(method) {
    setBusy(true);
    try {
      const response = await fetch('/api/advent/preview', {
        method, headers: {...headers, 'Content-Type': 'application/json'},
        body: method === 'POST' ? JSON.stringify({opensAt:previewDate, purchased:previewPurchase}) : undefined,
      });
      const data = await response.json();
      if (!response.ok) throw Error(data.error);
      setPreviewReady(method === 'POST');
      setMessage(method === 'POST' ? 'Предпросмотр готов на один час.' : 'Предпросмотр выключен.');
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  function setValue(key, value) {
    setSettings(current => ({...current, [key]: value}));
  }

  function updateDay(number, changes) {
    setSettings(current => ({
      ...current,
      days: current.days.map(day => day.day === number ? {...day, ...changes} : day),
    }));
  }

  async function upload(file, onUpload) {
    if (!file) return;
    setBusy(true);
    try {
      const data = new FormData();
      data.append('file', file);
      const response = await fetch('/api/upload', {method: 'POST', headers, body: data});
      const result = await response.json();
      if (!response.ok) throw Error(result.error);
      onUpload(result.url);
      setMessage('Файл загружен. Сохраните изменения.');
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  function placeWindow(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    const percent = (position, size) => Math.round(position / size * 1000) / 10;
    updateDay(positionDay, {x: percent(event.clientX - rect.left, rect.width), y: percent(event.clientY - rect.top, rect.height)});
  }

  return <main className="cms">
    <a href="/admin">← Управление сайтом</a>
    <h1>Уютный декабрь</h1>
    {!settings ? <form onSubmit={event => {event.preventDefault(); request('GET');}}>
      <label>Пароль администратора<input type="password" autoComplete="current-password" required value={password} onChange={event => setPassword(event.target.value)}/></label>
      <button disabled={busy}>Войти</button>
    </form> : <>
      <label><input type="checkbox" checked={settings.visible} onChange={event => setValue('visible', event.target.checked)}/> Показывать календарь на сайте</label>
      {Object.entries({menu:'Пункт меню', title:'Заголовок', subtitle:'Подзаголовок', cover:'Адрес обложки', price:'Полная цена с валютой'}).map(([key, label]) =>
        <label key={key}>{label}<input value={settings[key]} onChange={event => setValue(key, event.target.value)}/></label>)}
      <label>Загрузить обложку<input type="file" accept="image/png,image/jpeg" disabled={busy} onChange={event => upload(event.target.files[0], url => setValue('cover', url))}/></label>
      <label>Бесплатных дней<input type="number" min="1" max="24" value={settings.freeDays} onChange={event => setValue('freeDays', Number(event.target.value))}/></label>
      <label>День открытия открытки<input type="number" min="1" max="24" value={settings.postcardDay} onChange={event => setValue('postcardDay', Number(event.target.value))}/></label>
      <details><summary>Тексты сайта, оплаты и письма</summary>
        {Object.entries(settings.copy).map(([key, value]) => <label key={key}>{copyLabels[key] || key}
          <textarea rows={2} value={value} onChange={event => setValue('copy', {...settings.copy, [key]: event.target.value})}/>
        </label>)}
      </details>
      <details><summary>Предпросмотр календаря и платного доступа</summary>
        <p>Предпросмотр использует сохранённые настройки. Гости продолжают видеть календарь по настоящей дате.</p>
        <label>Дата и время по Москве<input type="datetime-local" value={previewDate} onChange={event => setPreviewDate(event.target.value)}/></label>
        <label><input type="checkbox" checked={previewPurchase} onChange={event => setPreviewPurchase(event.target.checked)}/> Проверить с подтверждённой тестовой оплатой</label>
        <button disabled={busy} onClick={() => preview('POST')}>Подготовить предпросмотр</button>
        {previewReady && <> <a href="/uyutny-dekabr?preview=1" target="_blank" rel="noreferrer">Открыть предпросмотр ↗</a> <button disabled={busy} onClick={() => preview('DELETE')}>Выключить</button></>}
      </details>
      <details><summary>Расположение цифр на иллюстрации</summary>
        <label>День<select value={positionDay} onChange={event => setPositionDay(Number(event.target.value))}>
          {settings.days.map(day => <option key={day.day} value={day.day}>{day.day}. {day.title}</option>)}
        </select></label>
        <p>Выберите день и нажмите на нужное окно. Координаты можно уточнить в карточке дня.</p>
        <div style={{position:'relative', cursor:'crosshair', maxWidth:700}} onClick={placeWindow}>
          <img style={{width:'100%', display:'block'}} src={settings.cover} alt={settings.copy.imageAlt}/>
          {settings.days.map(day => <span key={day.day} style={{
            position:'absolute', left:day.x + '%', top:day.y + '%', transform:'translate(-50%, -50%)', pointerEvents:'none',
            color:'white', background:positionDay === day.day ? '#915132' : '#394d40', padding:'3px 6px', borderRadius:5,
          }}>{day.day}</span>)}
        </div>
      </details>
      {settings.days.map(day => <details key={day.day}>
        <summary>{day.day}. {day.title}</summary>
        <label>Дата и время по Москве<input type="datetime-local" value={day.opensAt} onChange={event => updateDay(day.day, {opensAt:event.target.value})}/></label>
        {Object.entries({title:'Название', body:'Полный текст', image:'Адрес иллюстрации', imageAlt:'Описание иллюстрации', audio:'Адрес аудио'}).map(([key,label]) =>
          <label key={key}>{label}<textarea rows={key === 'body' ? 5 : 1} value={day[key]} onChange={event => updateDay(day.day, {[key]:event.target.value})}/></label>)}
        {(day.day === 2 || day.day === 4) && <label>Фраза под плеером
          <textarea rows={2} maxLength={1000} value={day.closingLine ?? ''} onChange={event => updateDay(day.day, {closingLine: event.target.value})}/>
        </label>}
        <label>Загрузить иллюстрацию<input type="file" accept="image/png,image/jpeg" disabled={busy} onChange={event => upload(event.target.files[0], url => updateDay(day.day, {image:url}))}/></label>
        <label>{day.audio ? 'Заменить аудио' : 'Загрузить аудио'} (MP3, M4A)
          <input type="file" accept="audio/mpeg,audio/mp4,.mp3,.m4a" disabled={busy} onChange={event => {
            const file = event.target.files[0];
            event.target.value = '';
            upload(file, url => updateDay(day.day, {audio:url}));
          }}/>
        </label>
        <label>Варианты выбора, по одному на строку<textarea value={day.options.join('\n')} onChange={event => updateDay(day.day, {options:event.target.value ? event.target.value.split('\n') : []})}/></label>
        {['x','y'].map(axis => <label key={axis}>Положение {axis.toUpperCase()}, %
          <input type="number" min="0" max="100" step=".1" value={day[axis]} onChange={event => updateDay(day.day, {[axis]:Number(event.target.value)})}/>
        </label>)}
        <details><summary>Предпросмотр окошка</summary><div className="advent-page"><DayContent day={day} copy={settings.copy} cover={settings.cover}/></div></details>
      </details>)}
      <button disabled={busy} onClick={() => request('PUT')}>Сохранить изменения</button>
      <button onClick={() => {setSettings(null); setPassword(''); setMessage('');}}>Выйти</button>
    </>}
    <p role="status">{message}</p>
  </main>;
}
