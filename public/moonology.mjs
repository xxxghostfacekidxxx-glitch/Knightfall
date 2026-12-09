import { phases, lunarSnapshot } from './lunar-phases.mjs';
import { loadAstronomy } from './moon-widget.mjs';
import { localDateKey as dateKey, mountDateJournal } from './date-journal.mjs?v=20261207-moonology-v27-saved-question1';

const byId = id => document.getElementById(id);
function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}
const localNoon = day => new Date(day + 'T12:00:00');
const phaseTime = new Intl.DateTimeFormat(undefined, {dateStyle: 'medium'});
const dateLabel = new Intl.DateTimeFormat(undefined, {dateStyle: 'full'});
const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
let astronomy;
let selectedDay = dateKey(new Date());
let eventPrompt = '';
let eventPromptDay = '';

function updateSky() {
  const now = new Date();
  const {index, illumination} = lunarSnapshot(astronomy, now);
  byId('moon-now-icon').textContent = phases[index].icon;
  byId('moon-now-phase').textContent = phases[index].name;
  byId('moon-now-details').textContent = Math.round(illumination * 100) + '% illuminated';
  byId('moon-time-zone').textContent = 'Times shown in ' + timeZone.replaceAll('_', ' ') + '.';
  let event = astronomy.SearchMoonQuarter(now);
  const upcoming = [];
  for (let i = 0; i < 4; i++) {
    const phase = phases[event.quarter * 2];
    const row = element('li');
    const time = element('time', phase.icon + ' ' + phase.name + ' · ' + phaseTime.format(event.time.date));
    time.dateTime = event.time.date.toISOString();
    row.append(time);
    upcoming.push(row);
    event = astronomy.NextMoonQuarter(event);
  }
  byId('moon-upcoming').replaceChildren(...upcoming);
}

function selectCalendarDate(day) {
  selectedDay = day;
  const time = localNoon(day);
  if (!Number.isFinite(+time) || dateKey(time) !== day) {
    byId('moon-selected').textContent = 'This date was skipped in your device’s time zone.';
    byId('moon-write-date').hidden = true;
  } else {
    const {index, illumination} = lunarSnapshot(astronomy, time);
    byId('moon-selected').textContent =
      dateLabel.format(time) + ' · ' + phases[index].name + ' · ' + Math.round(illumination * 100) + '% illuminated';
    byId('moon-write-date').hidden = false;
  }
  byId('moon-calendar').querySelectorAll('button').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.day === day));
  });
}

function renderCalendar() {
  const month = byId('moon-month');
  if (!/^(19\d{2}|20\d{2}|2100)-(0[1-9]|1[0-2])$/.test(month.value)) return;
  const [year, number] = month.value.split('-').map(Number);
  const firstDay = new Date(year, number - 1, 1, 12).getDay();
  const lastDate = new Date(year, number, 0, 12).getDate();
  const nodes = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => element('span', day, 'moon-weekday'));
  for (let i = 0; i < firstDay; i++) nodes.push(element('span'));
  for (let i = 1; i <= lastDate; i++) {
    const day = month.value + '-' + String(i).padStart(2, '0');
    const time = localNoon(day);
    const button = element('button', '', 'moon-day');
    button.type = 'button';
    button.dataset.day = day;
    const phase = phases[lunarSnapshot(astronomy, time).index];
    const disk = element('span', phase.icon);
    disk.setAttribute('aria-hidden', 'true');
    button.append(element('span', String(i)), disk);
    button.setAttribute('aria-label', dateLabel.format(time) + ', ' + phase.name);
    if (day === dateKey(new Date())) button.setAttribute('aria-current', 'date');
    if (dateKey(time) !== day) {
      button.disabled = true;
      button.setAttribute('aria-label', day + ', skipped in this time zone');
    }
    button.addEventListener('click', () => selectCalendarDate(day));
    nodes.push(button);
  }
  byId('moon-calendar').replaceChildren(...nodes);
  selectCalendarDate(selectedDay.startsWith(month.value) ? selectedDay : month.value + '-01');
}

const journalQuestion = byId('moon-journal-question');
let journalQuestionBaseline = '';
const journal = mountDateJournal({
  prefix: 'moon',
  name: 'Moon Journal',
  initialDay: selectedDay,
  extraControls: [journalQuestion],
  extraDirty: () => journalQuestion.value !== journalQuestionBaseline,
  onEntry(entry, day, source) {
    if (source === 'deleted') {
      journalQuestion.value = '';
    } else if (entry) {
      // An existing entry's blank question is intentional; never refill it from the event button.
      journalQuestion.value = entry.prompt_text || '';
    } else {
      journalQuestion.value = day === eventPromptDay ? eventPrompt : '';
    }
    journalQuestionBaseline = journalQuestion.value;
    if (source === 'saved' || source === 'deleted') {
      if (day === eventPromptDay) { eventPrompt = ''; eventPromptDay = ''; }
    }
  },
  historyLabel: item => phases[item.phase_index]?.name,
  writeFields(entry, day) {
    let phaseAt = entry?.phase_at;
    let zone = entry?.time_zone;
    if (!phaseAt || !zone) {
      const date = localNoon(day);
      if (!Number.isFinite(+date) || dateKey(date) !== day || date.getHours() !== 12) {
        throw new Error('Choose a date with a local noon in your device’s time zone.');
      }
      phaseAt = date.toISOString();
      zone = timeZone;
    }
    return {phase_at: phaseAt, time_zone: zone, prompt_text: journalQuestion.value.trim() || null};
  }
});
byId('moon-write-date').addEventListener('click', () => { eventPrompt = ''; eventPromptDay = ''; journal.openDay(selectedDay); });
for (const button of document.querySelectorAll('[data-journal-day], [data-journal-question]')) {
  if (button.dataset.journalQuestion) {
    button.addEventListener('click', async () => {
      eventPrompt = button.dataset.journalQuestion;
      eventPromptDay = button.dataset.journalQuestionDay;
      await journal.openDay(eventPromptDay);
      // A selected prompt becomes editable journal text. Existing saved entries remain intact
      // until the member chooses to save the changed entry.
      journalQuestion.value = eventPrompt;
      byId('journal').scrollIntoView({behavior:'smooth', block:'start'});
      journalQuestion.focus({preventScroll:true});
    });
    continue;
  }
  button.addEventListener('click', () => {
    eventPrompt = button.dataset.journalPrompt || '';
    eventPromptDay = button.dataset.journalDay;
    journal.openDay(button.dataset.journalDay);
    byId('journal').scrollIntoView({behavior:'smooth', block:'start'});
  });
}
const lensToggle = byId('moon-lens-enabled');
const lensControls = byId('moon-lens-controls');
const lensSignButtons = [...document.querySelectorAll('[data-rising-sign]')];
const lensHelp = byId('moon-lens-help');
const lensResultsList = byId('moon-lens-results-list');
const newHouseResult = byId('moon-new-house-result');
const fullHouseResult = byId('moon-full-house-result');
const newRisingResult = byId('moon-new-rising-result');
const fullRisingResult = byId('moon-full-rising-result');
const newHouseInsight = byId('moon-new-house-insight');
const fullHouseInsight = byId('moon-full-house-insight');
const newHouseInsightText = byId('moon-new-house-insight-text');
const fullHouseInsightText = byId('moon-full-house-insight-text');
const zodiacSigns = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
let selectedRisingSign = '';

function houseForSign(risingSign, moonSign) {
  const risingIndex = zodiacSigns.indexOf(risingSign);
  const moonIndex = zodiacSigns.indexOf(moonSign);
  if (risingIndex < 0 || moonIndex < 0) return null;
  return ((moonIndex - risingIndex + 12) % 12) + 1;
}
const ordinal = number => number + (number % 100 >= 11 && number % 100 <= 13 ? 'th' : ({1:'st',2:'nd',3:'rd'}[number % 10] || 'th'));

const houseFocus = [
  'self and identity',
  'resources and values',
  'learning and communication',
  'home and foundations',
  'creativity and joy',
  'work and daily routines',
  'partnerships',
  'intimacy and shared resources',
  'beliefs and wider horizons',
  'career and public direction',
  'community and future hopes',
  'inner life and restoration'
];
const newMoonHouseGuidance = [
  'Consider how you want to show up, express yourself, or begin a fresh personal direction.',
  'Explore skills, values, and practical resources that could give you more choice and independence.',
  'Follow a question, study something new, or open a conversation that broadens your thinking.',
  'Revisit what home, family, and belonging mean to you; consider a fresh perspective on your foundations.',
  'Make room for creative exploration, play, and experiences that let you express yourself more freely.',
  'Look at work, routines, and wellbeing; a new skill or habit could make daily life more fulfilling.',
  'Broaden the conversation in close partnerships; explore shared plans while making room for different perspectives.',
  'Explore trust, intimacy, shared resources, and the beliefs that shape how you navigate them.',
  'Let curiosity lead through travel, study, philosophy, or an experience that expands your worldview.',
  'Explore a wider vision for your career, public role, or longer-term direction.',
  'Connect with communities and people who broaden your perspective, and revisit hopes for the future.',
  'Make room for inner exploration, spiritual questions, and a quieter kind of growth.'
];
const fullMoonHouseGuidance = [
  'Notice what your feelings, needs, and sense of identity are asking you to acknowledge more openly.',
  'Consider what gives you a genuine sense of security, from practical resources to self-worth and emotional steadiness.',
  'Notice the tone of everyday conversations; name a need clearly rather than hoping it will be understood indirectly.',
  'Bring attention to home, family, chosen family, and the foundations that help you feel rooted.',
  'Make room for affection, creativity, play, and quality time with the people you love.',
  'Review the balance between daily responsibilities and the care your time, body, and routines require.',
  'Look at emotional reciprocity in close relationships; consider where needs, care, or boundaries deserve a conversation.',
  'Notice what is being shared emotionally or materially; consider what needs honesty, support, or a clearer boundary.',
  'Reflect on the beliefs, experiences, and wider meaning that shape your sense of belonging.',
  'Consider how your ambitions and public responsibilities balance with home life, emotional needs, and quality time.',
  'Notice which friendships and communities feel like chosen family, and where mutual support could use more attention.',
  'Give private feelings room to surface; consider what you have been carrying quietly and what could help you feel supported.'
];

function updateRisingLens() {
  lensControls.hidden = !lensToggle.checked;
  const active = lensToggle.checked && selectedRisingSign !== '';
  lensHelp.hidden = active;
  lensResultsList.hidden = !active;
  newHouseInsight.hidden = !active;
  fullHouseInsight.hidden = !active;
  if (!active) return;
  const newHouse = houseForSign(selectedRisingSign, 'Sagittarius');
  const fullHouse = houseForSign(selectedRisingSign, 'Cancer');
  newHouseResult.textContent = ordinal(newHouse) + ' House';
  fullHouseResult.textContent = ordinal(fullHouse) + ' House';
  newRisingResult.textContent = selectedRisingSign + ' Rising · ' + houseFocus[newHouse - 1];
  fullRisingResult.textContent = selectedRisingSign + ' Rising · ' + houseFocus[fullHouse - 1];
  newHouseInsightText.textContent = selectedRisingSign + ' Rising · Sagittarius in your ' + ordinal(newHouse) + ' House: ' + newMoonHouseGuidance[newHouse - 1];
  fullHouseInsightText.textContent = selectedRisingSign + ' Rising · Cancer in your ' + ordinal(fullHouse) + ' House: ' + fullMoonHouseGuidance[fullHouse - 1];
}
for (const button of lensSignButtons) {
  button.addEventListener('click', () => {
    selectedRisingSign = button.dataset.risingSign || '';
    for (const option of lensSignButtons) option.setAttribute('aria-pressed', String(option === button));
    updateRisingLens();
  });
}
lensToggle.addEventListener('change', updateRisingLens);
byId('moon-month').addEventListener('change', renderCalendar);

const phasePresentation = [
  {theme:'Begin',description:'The cycle begins in darkness. Traditionally linked with beginnings, intentions, and possibilities just taking shape.'},
  {theme:'Build',description:'A small sliver of light appears. Nurture an intention, gather information, and make a first manageable move.'},
  {theme:'Choose',description:'A turning point for decisions and effort. What choice or action would help you move forward?'},
  {theme:'Refine',description:'Nearly full, this phase invites adjustment, patience, and attention to what is already working.'},
  {theme:'Illuminate',description:'Traditionally associated with culmination, heightened awareness, and seeing something from a fuller perspective.'},
  {theme:'Share',description:'As the light softens, consider gratitude, sharing, teaching, and carrying useful lessons forward.'},
  {theme:'Reconsider',description:'A moment for reflection, re-evaluation, and simplification. What needs adjusting?'},
  {theme:'Rest',description:'The light narrows toward renewal. Make space for rest, quiet, and a pause before the next cycle.'}
];
for (const [index, phase] of phases.entries()) {
  const display = phasePresentation[index];
  const card = element('article', '', 'moon-phase-card');
  card.append(
    element('span', phase.icon, 'moon-phase-icon'),
    element('h3', phase.name + ' · ' + display.theme),
    element('p', display.description)
  );
  byId('moon-guide').append(card);
}

byId('moon-month').value = selectedDay.slice(0, 7);
loadAstronomy().then(engine => {
  astronomy = engine;
  updateSky();
  renderCalendar();
  journal.refreshPrompt();
  let skyTimer=0;
  const stopSkyRefresh=()=>{if(skyTimer)clearTimeout(skyTimer);skyTimer=0;};
  const scheduleSkyRefresh=()=>{
    stopSkyRefresh();
    if(document.hidden)return;
    skyTimer=setTimeout(()=>{skyTimer=0;if(!document.hidden){updateSky();scheduleSkyRefresh();}},60_000);
  };
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)stopSkyRefresh();
    else{updateSky();scheduleSkyRefresh();}
  });
  window.addEventListener('pagehide',stopSkyRefresh);
  scheduleSkyRefresh();
}).catch(() => {
  byId('moon-now-phase').textContent = 'Lunar data is temporarily unavailable.';
  byId('moon-selected').textContent = 'Reload to try loading the lunar calendar again.';
});
