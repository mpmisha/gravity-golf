import {ballRadius,cupRadius,dt} from './physics.js';

const ink = '#402c25', cream = '#fff3cd', gold = '#ffce59';
const paints = [
  ['#f87a45','#ffc35a','#ffebac','#ca4932'],
  ['#6989ee','#50d6d2','#bcf7dc','#364699'],
  ['#a373cc','#ec86a4','#ffdab5','#71417f'],
  ['#47b991','#bada67','#fff5ac','#197576'],
];

function finish(c,fill,stroke,width) {
  if (fill) { c.fillStyle=fill; c.fill(); }
  if (stroke) { c.strokeStyle=stroke; c.lineWidth=width; c.stroke(); }
}
function oval(c,x,y,r,fill,stroke,width=2,h=r) {
  c.beginPath();
  c.ellipse(x,y,r,h,0,0,Math.PI*2);
  finish(c,fill,stroke,width);
}
function shape(c,path,fill,stroke,width=2) {
  const p=new Path2D(path);
  if (fill) { c.fillStyle=fill; c.fill(p); }
  if (stroke) { c.strokeStyle=stroke; c.lineWidth=width; c.stroke(p); }
}
function gradient(g,...colors) {
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
  return g;
}
function pin(c,x,y,r) {
  oval(c,x,y,r,gradient(c.createLinearGradient(x,y-r,x,y+r),cream,gold,'#b46424'),ink,1.5);
  oval(c,x-1,y-1,r*.35,'#fffae7');
}
function sparkle(c,x,y,r) {
  c.save();
  c.translate(x,y);
  c.scale(r/10,r/10);
  shape(c,'M0 -12 Q1 -1 9 0 Q1 1 0 12 Q-1 1 -9 0 Q-1 -1 0 -12',cream);
  c.restore();
}

// The brass arms and engraved orbital scales are below the playing surface.
function plate(c,course) {
  let seed=719;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  c.fillStyle=gradient(c.createLinearGradient(0,0,190,540),'#103f46','#216d68','#164e52');
  c.fillRect(0,0,360,540);
  for(let i=0;i<14000;i++) {
    c.fillStyle=i%2?'#fffbd60b':'#05273110';
    c.fillRect(random()*360,random()*540,random()*3,.9);
  }
  for(let i=0;i<105;i++) oval(c,random()*360,random()*540,random()*1.25+.25,'#ffefbe83');
  for(const [x,y,r] of [[38,73,6],[174,62,9],[308,151,7],[43,374,8],[288,395,10],[238,484,5],[125,155,4],[314,300,5]])
    sparkle(c,x,y,r);
  c.save();
  c.translate(180,270);
  for(const radius of [118,174,225,232]) {
    c.setLineDash(radius===174?[4,7]:[]);
    oval(c,0,0,radius,null,'#ffe7a43b',1);
  }
  c.setLineDash([]);
  for(let i=0;i<120;i++) {
    c.fillStyle='#ffe5a853';
    c.fillRect(-.7,225,1.4,i%5===0?-9:-4);
    c.rotate(Math.PI/60);
  }
  c.restore();
  for(const [x,y] of course[2]) {
    const arm=`M180 270 L${x} ${y}`;
    shape(c,arm,null,'#102e36',13);
    shape(c,arm,null,'#b68849',9);
    shape(c,arm,null,'#efd28a',2);
  }
  pin(c,180,270,10);
  for(const [x,y,r,id] of course[2]) {
    oval(c,x,y,r+22,null,'#f7e6b851',1);
    planet(c,x,y,r,id);
  }
  const [x,y]=course[0];
  c.save();
  c.translate(x,y);
  shape(c,'M-16 11 Q0 16 16 11 L7 21 L5 31 H-5 L-7 21 Z','#ed7851',ink,2.5);
  oval(c,0,31,17,'#c48349',ink,2,5);
  oval(c,0,29,15,'#ffe099',ink,1.5,4);
  c.restore();
  flag(c,...course[1]);
}

function planet(c,x,y,r,id) {
  const [base,band,light,dark]=paints[id];
  c.save();
  c.translate(x,y);
  c.rotate(id%2?.32:-.32);
  c.scale(r/60,r/60);
  oval(c,-2,6,62,'#07242d70');
  oval(c,0,3,60,dark,ink,4);
  oval(c,0,0,60,base,ink,3);
  c.save();
  c.clip();
  shape(c,'M-64 -45 Q-4 -13 64 -42 V-24 Q-4 2 -64 -26Z',band);
  shape(c,'M-64 -30 Q0 -1 64 -29 V-23 Q0 6 -64 -23Z',light);
  shape(c,'M-62 4 C-22 15 -14 -1 17 9 Q38 15 61 3 L61 33 Q8 53 -62 27Z',band);
  shape(c,'M-62 16 C-30 28 -8 10 18 20 Q41 28 62 13',null,light,6);
  shape(c,'M-62 33 Q4 57 62 31',null,dark,5);
  for(const [u,v,s] of [[23,14,14],[-30,-34,8],[-14,31,4]]) {
    oval(c,u,v,s,light,null,0,s*.63);
    oval(c,u+1,v,s*.68,base,null,0,s*.42);
  }
  oval(c,0,0,60,gradient(c.createRadialGradient(-22,-31,3,-16,-19,82),
    '#fff4ba55','#ffffff00','#58202900','#3f172964'));
  shape(c,'M-49 -23 Q-39 -46 -14 -51',null,'#fff9dba6',5);
  oval(c,-51,-12,3,'#fff9dbb0');
  c.restore();
  pin(c,0,0,6);
  c.restore();
}

function flag(c,x,y) {
  c.save();
  c.translate(x,y);
  oval(c,0,4,cupRadius,'#a74c26',ink,3);
  oval(c,0,0,cupRadius,gold,ink,3);
  oval(c,0,0,17,'#163632',cream,2);
  shape(c,'M0 -5 V-70',null,ink,7);
  shape(c,'M0 -5 V-70',null,cream,3);
  const pennant='M2 -68 C17 -77 30 -59 49 -66 L41 -53 L49 -42 C27 -34 20 -51 2 -43Z';
  shape(c,pennant,'#ff5e47',ink,3);
  shape(c,'M13 -69 L22 -68 L13 -46 L5 -46Z M31 -65 L40 -64 L31 -42 L23 -45Z',cream);
  pin(c,0,-73,5);
  c.restore();
}

function ball(c,x,y) {
  oval(c,x,y+2,ballRadius,'#aa8862',ink,2);
  oval(c,x,y,ballRadius,gradient(c.createRadialGradient(x-3,y-4,2,x,y,11),
    '#fff','#fff9df','#e5c89b'),ink,1.8);
  for(const [dx,dy] of [[4,2],[0,5],[-4,3],[0,0],[5,-3]]) oval(c,x+dx,y+dy,1,'#c2ab8d');
}

export function icon(c,size) {
  c.scale(size/180,size/180);
  c.fillStyle='#175a58';
  c.fillRect(0,0,180,180);
  c.lineJoin=c.lineCap='round';
  oval(c,90,90,81,null,gold,4);
  planet(c,63,103,46,0);
  flag(c,123,115);
  sparkle(c,62,37,10);
  for(let i=0;i<6;i++) oval(c,90+i*7,155-i*i*.85,2,cream);
  ball(c,72,155);
}

export function renderer(canvas) {
  const bg=document.createElement('canvas');
  bg.width=canvas.width=1080;
  bg.height=canvas.height=1620;
  const base=bg.getContext('2d'), c=canvas.getContext('2d');
  for (const ctx of [base,c]) {
    ctx.scale(3,3);
    ctx.lineCap=ctx.lineJoin='round';
  }
  let previous;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  return (course,history,aim,flight,index,won)=>{
    if(previous!==course) { plate(base,course); previous=course; }
    c.drawImage(bg,0,0,360,540);
    if(history) {
      c.beginPath();
      for(const [x,y] of history) c.lineTo(x,y);
      finish(c,null,'#fffad77a',2);
      oval(c,...history.at(-1),4,null,'#fffad796');
    }
    if(aim) {
      const preview=aim.path.points;
      // Bound by both time and distance so a fast shot still hides the finish.
      let length=0, next=21;
      for(let i=1;i<Math.min(preview.length,.85/dt);i++) {
        const [x,y]=preview[i];
        length+=Math.hypot(x-preview[i-1][0],y-preview[i-1][1]);
        if(length>200) break;
        if(length>=next) {
          oval(c,x,y,4-length*.008,cream,'#143538',1);
          next+=14;
        }
      }
      const [x,y]=course[0];
      oval(c,x,y,16,null,'#092d31',5);
      c.beginPath();
      c.arc(x,y,16,-Math.PI/2,Math.PI*(2*aim.power/100-.5));
      finish(c,null,gold,3.5);
    }
    if(flight && !reduce.matches) {
      for(let i=1;i<=4 && index>=i*3;i++)
        oval(c,...flight[index-i*3],6-i,'#ffedac80');
    }
    const pos=won?course[1]:flight?flight[index]:course[0];
    ball(c,...pos);
    if(won) for(const sign of [-1,1]) sparkle(c,pos[0]+sign*31,pos[1]-16,10);
  };
}
