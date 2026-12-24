import {t,read,save} from './i18n.js';
import './telemetry.js';
import {SoundPlayer,Haptics} from './audio.js';
import {courses,trace,pull,dt} from './physics.js';
import {renderer} from './art.js';

const $ = id => document.getElementById(id);
const board=$('board'), frame=$('frame'), draw=renderer(board);
const preferences={
  isSoundEnabled:read('soundEnabled')!=='false',
  areHapticsEnabled:read('hapticsEnabled')!=='false',
};
const audio=new SoundPlayer(preferences), haptics=new Haptics(preferences);
function unlock() {
  if(preferences.isSoundEnabled) audio.unlock();
}
addEventListener('pointerdown',unlock,true);
addEventListener('keydown',unlock,true);
for(const [id,prop,key] of [['sound','isSoundEnabled','soundEnabled'],['vibration','areHapticsEnabled','hapticsEnabled']]) {
  $(id).setAttribute('aria-checked',preferences[prop]);
  $(id).onclick=()=>{
    preferences[prop]=!preferences[prop];
    save(key,preferences[prop]);
    $(id).setAttribute('aria-checked',preferences[prop]);
    if(id==='sound') audio.play('rail');
    else haptics.pickUp();
  };
}

const hub=new URLSearchParams(location.search).get('hub');
if(hub) {
  let target=new URL('https://mpmisha.github.io/playground/');
  try {
    const url=new URL(hub);
    if(url.origin===location.origin && ['https:','http:'].includes(url.protocol)) target=url;
  } catch { /* Only return to a trusted origin. */ }
  $('back').hidden=false;
  $('back').onclick=()=>{
    if(parent!==window) parent.postMessage({type:'playground:back'},target.origin);
    else location.assign(target.href);
  };
}

const best=courses.map((_,i)=>{
  const value=Number(read(`gg_best_${i}`));
  return Number.isSafeInteger(value) && value>0 ? value : null;
});
let level, shots, history, aim, drag, flight, lastAim, won, message;
let animation, start, index;
const setSize=9, setCount=courses.length/setSize;
let page, celebration;
const buttons=Array.from({length:setSize},(_,slot)=>{
  const button=document.createElement('button');
  $('grid').append(button);
  button.onclick=()=>{
    const i=page*setSize+slot;
    $('select').close();
    if(i!==level || won) reset(i);
    board.focus();
  };
  return button;
});

function paint() {
  draw(courses[level],history,aim,flight?.points,index,won);
}
function updateControls() {
  $('hint').textContent=aim ?
    `${t('aim')} \u2066${aim.angle}°\u2069  ·  ${t('power')} ${aim.power}%` :
    t(won?'win':flight?'flight':message);
  const action=flight?'stop':aim||drag?'cancel':'replay';
  $('action').textContent=action==='replay'?'↻':'×';
  $('action').setAttribute('aria-label',t(action));
  $('action').title=t(action);
}
function completed(set) {
  return best.slice(set*setSize,(set+1)*setSize).filter(Boolean).length;
}
function showSet(set) {
  page=(set+setCount)%setCount;
  $('setTitle').textContent=`${t('set')} ${page+1}/${setCount}`;
  $('setProgress').textContent=`${t('done')} ${completed(page)}/${setSize}`;
  buttons.forEach((button,slot)=>{
    const i=page*setSize+slot;
    button.dataset.hole=i+1;
    button.textContent=i+1;
    button.setAttribute('aria-current',String(i===level));
    button.setAttribute('aria-label',`${t('hole')} ${i+1}${best[i]?`, ${t('best')} ${best[i]}`:''}`);
    if(best[i]) {
      const mark=document.createElement('small');
      mark.textContent=`✓ ${best[i]}`;
      button.append(mark);
    }
  });
}
$('prevSet').onclick=()=>showSet(page-1);
$('nextSet').onclick=()=>showSet(page+1);
function update() {
  $('hole').textContent=level+1;
  $('shots').textContent=shots;
  $('best').textContent=best[level]??'–';
  updateControls();
  if($('select').open) showSet(page);
  $('congrats').textContent=t(celebration);
  $('result').textContent=`${t('hole')} ${level+1} · ${t('shots')} ${shots} · ${t('best')} ${best[level]??'–'}`;
  $('next').textContent=t(level===courses.length-1?'levels':(level+1)%setSize===0?'nextSet':'next');
  paint();
}
function reset(i) {
  level=i;
  save('gg_hole',i);
  shots=0;
  won=false;
  celebration='win';
  history=aim=drag=flight=null;
  message='hint';
  lastAim={angle:0,power:60};
  update();
}
function cancel() {
  drag=aim=null;
  update();
}
function retry() {
  if(flight) {
    cancelAnimationFrame(animation);
    flight=null;
    message='hint';
    update();
  } else if(drag || aim) cancel();
  else reset(level);
}
function tick(now) {
  start ??= now;
  index=Math.min(flight.points.length-1, Math.floor((now-start)/(dt*1000)));
  paint();
  if(index<flight.points.length-1) {
    animation=requestAnimationFrame(tick);
    return;
  }
  won=flight.result==='cup';
  if(won) {
    const firstWin=!best[level];
    best[level]=Math.min(best[level]??Infinity,shots);
    celebration=shots===1?'ace':'win';
    if(firstWin && completed(Math.floor(level/setSize))===setSize)
      celebration=best.every(Boolean)?'all':'setWin';
    save(`gg_best_${level}`,best[level]);
    audio.play('clearSingle');
    haptics.place();
  } else {
    history=flight.points;
    message=flight.result;
    audio.play('place');
  }
  flight=null;
  update();
  if(won) $('win').showModal();
}
function shoot() {
  if(!aim || flight || won) return;
  const {angle,power,path}=aim;
  lastAim={angle,power};
  flight=path;
  aim=drag=null;
  shots++;
  start=null;
  index=0;
  audio.play('rail');
  haptics.pickUp();
  update();
  animation=requestAnimationFrame(tick);
}
function setAim({angle,power}) {
  aim={angle,power,path:trace(courses[level],angle,power)};
  updateControls();
  paint();
}
frame.onpointerdown=e=>{
  if(e.button!==0 || !e.isPrimary || drag || flight || won) return;
  if(e.pointerType==='mouse') board.focus({preventScroll:true});
  else document.activeElement?.blur();
  frame.setPointerCapture(e.pointerId);
  drag={x:e.clientX,y:e.clientY,id:e.pointerId};
  aim=null;
  update();
};
function move(e) {
  if(drag?.id!==e.pointerId) return;
  const shot=pull(e.clientX-drag.x,e.clientY-drag.y);
  if(shot) setAim(shot);
  else if(aim) { aim=null; update(); }
}
frame.onpointermove=move;
frame.onpointerup=e=>{
  if(drag?.id!==e.pointerId) return;
  move(e);
  if(aim) shoot();
  else cancel();
};
frame.onpointercancel=frame.onlostpointercapture=e=>{
  if(drag?.id===e.pointerId) cancel();
};
frame.oncontextmenu=e=>{ e.preventDefault(); if(drag) cancel(); };
addEventListener('blur',()=>{ if(drag) cancel(); });
addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]') || e.altKey || e.ctrlKey || e.metaKey) return;
  if(e.key==='Escape' && (flight||drag||aim)) { retry(); return; }
  if(flight || won || drag || e.target.closest('button')) return;
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' '].includes(e.key)) return;
  e.preventDefault();
  board.focus();
  if(e.key==='Enter'||e.key===' ') {
    if(!e.repeat) aim?shoot():setAim(lastAim);
    return;
  }
  let {angle,power}=aim||lastAim;
  const step=e.shiftKey?5:1;
  if(e.key==='ArrowLeft') angle-=step;
  if(e.key==='ArrowRight') angle+=step;
  if(e.key==='ArrowUp') power+=step;
  if(e.key==='ArrowDown') power-=step;
  setAim({angle:(angle+540)%360-180,power:Math.max(0,Math.min(100,power))});
});

function openMenu(id) {
  if(drag) cancel();
  if(flight) {
    cancelAnimationFrame(animation);
    animation=null;
  }
  if(id==='select') showSet(Math.floor(level/setSize));
  $(id).showModal();
  if(id==='select') buttons[level%setSize].focus();
}
for(const id of ['settings','select']) {
  $(id).querySelector('.close').onclick=()=>$(id).close();
  $(id).onclose=()=>{
    if(flight && animation===null && !document.querySelector('dialog[open]')) {
      start=performance.now()-index*dt*1000;
      animation=requestAnimationFrame(tick);
    }
  };
}
$('gear').onclick=()=>openMenu('settings');
$('levels').onclick=()=>openMenu('select');
$('action').onclick=()=>{ retry(); board.focus(); };
$('again').onclick=()=>{ $('win').close(); reset(level); board.focus(); };
$('win').oncancel=e=>{ e.preventDefault(); $('again').click(); };
$('next').onclick=()=>{
  $('win').close();
  if(level===courses.length-1) {
    reset(level);
    openMenu('select');
  } else {
    reset(level+1);
    board.focus();
  }
};
addEventListener('localechange',update);
const saved=Number(read('gg_hole'));
reset(Number.isInteger(saved)&&courses[saved]?saved:0);
if('serviceWorker' in navigator) navigator.serviceWorker.register('./service-worker.js');
