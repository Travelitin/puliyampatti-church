// Feast start, in Indian time. Change it here and in index.html if the time moves.
const START = Date.parse('2027-01-16T17:30:00+05:30');
const REPLAY_AFTER = START + 4 * 3600e3;
const YOUTUBE = /^https:\/\/((www|m)\.)?(youtube\.com|youtu\.be)\/\S+$/i;
const $ = id => document.getElementById(id);
let link = '', skew = 0;

function draw() {
  const now = Date.now() + skew, left = START - now;
  $('timer').hidden = left <= 0;
  if (left > 0) {
    const s = Math.floor(left / 1000), two = n => String(n).padStart(2, '0');
    $('d').textContent = two(Math.floor(s / 86400));
    $('h').textContent = two(Math.floor(s / 3600) % 24);
    $('m').textContent = two(Math.floor(s / 60) % 60);
    $('s').textContent = two(s % 60);
  }
  const ended = now > REPLAY_AFTER, live = $('live');
  $('status').hidden = left > 0; // the countdown speaks for itself
  $('status').textContent = left > 0 ? '' : ended ? 'இனிதே நிறைவுற்றது' : 'தொடங்கிவிட்டது';
  // The live link is separate from the countdown: it depends only on live-link.txt.
  live.classList.toggle('on', !!link);
  if (link) live.href = link; else live.removeAttribute('href');
  $('liveText').textContent = ended && link ? 'விழாவை மீண்டும் பார்க்க' : link ? 'நேரலையைப் பார்க்க' : 'நேரலை';
  $('liveNote').textContent = link ? 'YouTube' : 'விரைவில் இங்கே வரும்';
}

// The YouTube link is the one line in live-link.txt.
async function readLink() {
  try {
    const r = await fetch('live-link.txt?t=' + Date.now(), { cache: 'no-store' });
    const server = Date.parse(r.headers.get('date'));
    if (server) skew = Math.abs(server - Date.now()) > 90e3 ? server - Date.now() : 0; // phone clock is wrong
    if (!r.ok) return;
    const url = ((await r.text()).match(/https:\/\/\S+/) || [''])[0];
    link = YOUTUBE.test(url) ? url : '';
    draw();
  } catch { /* offline: keep what we have */ }
}

// Add to calendar: iPhone and iPad open event.ics; Android and computers open Google Calendar.
// (Safari on a Mac only downloads an .ics file, so Macs get Google. An iPad says it is a Mac, but has touch.)
const UA = navigator.userAgent, IOS = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1);
const PHONE = IOS || /Android/.test(UA);
let calendar = 'event.ics';
if (!IOS) {
  const utc = t => new Date(t).toISOString().replace(/[-:]|\.\d+/g, '');
  calendar = 'https://calendar.google.com/calendar/render?' + new URLSearchParams({
    action: 'TEMPLATE',
    text: 'முப்பெரும் விழா, புனித அந்தோணியார் ஆலயம்',
    dates: utc(START) + '/' + utc(REPLAY_AFTER),
    ctz: 'Asia/Kolkata',
    location: 'புனித அந்தோணியார் ஆலயம், புன்செய்புளியம்பட்டி',
    details: 'நேரலை, ஆலயத்திற்கு வழி: ' + new URL('./', location.href).href,
  });
  document.querySelectorAll('[data-cal]').forEach(a => { a.href = calendar; if (!PHONE) { a.target = '_blank'; a.rel = 'noopener'; } });
}

// Thank-you message: shown when the page opens, but not on the way back from the invitation page.
// It cannot be closed for the first 2 seconds.
const HOLD = 2000, thanks = $('thanks'), closers = thanks.querySelectorAll('button');
let held = false;
const hold = on => { held = on; closers.forEach(b => { b.disabled = on; }); };
if (thanks.showModal && !/\/invitation(\.html)?$/.test(document.referrer)) {
  hold(true);
  thanks.showModal();
  setTimeout(hold, HOLD, false);
}
// The first tap on the big close button also opens the calendar's own "save event" screen:
// in place on a phone, in a new tab on a computer. Browsers allow that only after a tap,
// never by itself on opening. The X just closes.
function offerCalendar() {
  if (Date.now() + skew > START) return;
  try {
    if (localStorage.getItem('calendar')) return; // once per device
    localStorage.setItem('calendar', '1');
  } catch { /* private mode: offer it anyway */ }
  if (PHONE) location.href = calendar; else window.open(calendar, '_blank', 'noopener');
}
thanks.addEventListener('click', e => {
  if (held) return;
  if (e.target === thanks || e.target.closest('button')) thanks.close(); // a tap outside closes it too
  if (e.target.closest('.get')) offerCalendar();
});
thanks.addEventListener('cancel', e => held && e.preventDefault());
thanks.addEventListener('close', () => held && thanks.showModal()); // some browsers let Escape or Back through

// Feast details: folded on phones to keep the page short, open on wide screens.
const wide = matchMedia('(min-width:900px)'), fold = () => { $('more').open = wide.matches; };
fold();
wide.addEventListener('change', fold);

draw();
readLink();
setInterval(draw, 1000);
setInterval(() => document.hidden || readLink(), 30e3);
document.addEventListener('visibilitychange', () => document.hidden || readLink());
