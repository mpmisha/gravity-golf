const text = {
  title:['Gravity Golf','גולף בחלל'],
  settings:['Settings','הגדרות'],
  levels:['Choose a hole','בחירת מסלול'],
  sound:['Sound','צליל'],
  vibration:['Vibration','רטט'],
  back:['← Back to Games','חזרה למשחקים →'],
  close:['Close','סגירה'],
  shots:['Shots','חבטות'],
  best:['Best','שיא'],
  hole:['Hole','מסלול'],
  hint:['Pull back anywhere • Release to shoot','גררו לאחור מכל מקום ושחררו'],
  rules:['Pull farther for more power. Drag back to your starting point to cancel. Curve around planets into the gold cup. The thin line shows your last shot.',
    'גררו רחוק יותר לחבטה חזקה יותר. לביטול חזרו לנקודת ההתחלה. עקפו את כוכבי הלכת כדי להגיע לגומה הזהובה. הקו הדק מראה את החבטה הקודמת.'],
  keys:['Gravity Golf board. Left/right: aim. Up/down: power. Enter or Space: shoot. Esc: cancel or return to tee.',
    'לוח גולף בחלל. ימינה ושמאלה לכיוון, למעלה ולמטה לעוצמה. אנטר או רווח לחבטה. אסקייפ לביטול או לחזרה לנקודת ההתחלה.'],
  aim:['Aim','כיוון'],
  power:['Power','עוצמה'],
  set:['Set','סדרה'],
  prevSet:['Previous set','לסדרה הקודמת'],
  nextSet:['Next set','לסדרה הבאה'],
  done:['Completed','הושלמו'],
  scoreKey:['Best shot count','שיא חבטות למסלול'],
  setWin:['Set complete!','סיימתם את הסדרה!'],
  escape:['Try a softer shot','נסו חבטה עדינה יותר'],
  planet:['Aim a little wider','נסו לכוון קצת יותר הצידה'],
  orbit:['Try a little more power','נסו להוסיף קצת עוצמה'],
  flight:['In flight','במעוף'],
  stop:['Return to tee','חזרה לנקודת ההתחלה'],
  replay:['Restart hole','התחילו את המסלול מחדש'],
  cancel:['Cancel','ביטול'],
  again:['Play Again','שחקו שוב'],
  next:['Next hole','למסלול הבא'],
  win:['Nice shot!','יופי של חבטה!'],
  ace:['Hole in one!','בחבטה אחת!'],
  all:['All 90 complete!','סיימתם את כל 90 המסלולים!'],
};

export function read(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
export function save(key,value) {
  try { localStorage.setItem(key,value); } catch { /* Play without storage. */ }
}
const valid = value => value==='he' || value==='en';
const urlLang = new URLSearchParams(location.search).get('lang');
const stored = read('lang');
const browser = (navigator.languages || []).find(l=>/^(he|iw|en)\b/i.test(l)) || navigator.language;
let lang = valid(urlLang) ? urlLang : valid(stored) ? stored : /^(he|iw)\b/i.test(browser) ? 'he' : 'en';
if(valid(urlLang)) save('lang',lang);
export const t = key => text[key][lang==='he'?1:0];

function apply() {
  document.documentElement.lang=lang;
  document.documentElement.dir=lang==='he'?'rtl':'ltr';
  document.title=t('title');
  document.querySelectorAll('[data-t]').forEach(el=>el.textContent=t(el.dataset.t));
  document.querySelectorAll('[data-label]').forEach(el=>el.setAttribute('aria-label',t(el.dataset.label)));
}
apply();
window.addEventListener('message',event=>{
  if(event.origin!==location.origin || event.data?.type!=='playground:lang' || !valid(event.data.lang)) return;
  lang=event.data.lang;
  save('lang',lang);
  apply();
  window.dispatchEvent(new Event('localechange'));
});
