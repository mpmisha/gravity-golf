import assert from 'node:assert/strict';
import {courses, trace, pull,dt} from '../js/physics.js';

assert.equal(pull(5,6), null);
assert.equal(pull(0,300).power,100);
assert.equal(trace(courses[0],180,90).result,'escape');
assert.equal(trace(courses[1],0,38).result,'planet');
const orbit=trace(courses[3],-154,5);
assert.equal(orbit.result,'orbit');
assert.equal(orbit.points.length,1+5/dt);
assert.deepEqual(orbit,trace(courses[3],-154,5));
assert.equal(trace(courses[3],0,100).result,'planet');
assert.equal(courses.length,90);
const layouts=new Set();
for (const [index, course] of courses.entries()) {
  // Paint, body order and horizontal reflection don't make a new route.
  const [tee,cup,bodies]=course;
  for(const mirror of [false,true]) {
    const point=([x,y,r])=>[mirror?360-x:x,y,r];
    const key=JSON.stringify([point(tee),point(cup),bodies.map(point).sort()]);
    if(!mirror) assert.ok(!layouts.has(key),`Repeated layout on hole ${index+1}`);
    layouts.add(key);
  }
  const wins = new Map();
  function hit(x,y) {
    const {angle,power} = pull(x,y);
    const key = `${angle}/${power}`;
    if (!wins.has(key)) wins.set(key, trace(course,angle,power).result === 'cup');
    return wins.get(key);
  }
  // Every release inside the box must work, not just the corners.
  let best = -1, center;
  for (let p=5; p<=100; p+=2) {
    for (let a=-80; a<=80; a++) {
      const d = p*1.2 + 54;
      const x = Math.round(-d*Math.sin(a*Math.PI/180));
      const y = Math.round(d*Math.cos(a*Math.PI/180));
      rings: for (let r=0; r<=10; r++) {
        for (let i=-r; i<=r; i++) {
          if (!hit(x+i,y-r) || !hit(x+i,y+r) || !hit(x-r,y+i) || !hit(x+r,y+i))
            break rings;
        }
        if (r > best) {
          best = r;
          center = [x,y];
        }
      }
    }
  }
  console.log(index+1, center, '±', best, 'px');
  assert.ok(best >= 3, `Narrow release on hole ${index+1}`);
  const {angle,power} = pull(...center);
  assert.ok(power>=1 && power<=99,`Keyboard power range on hole ${index+1}`);
  for (let a=angle-1; a<=angle+1; a++)
    for (let p=power-1; p<=power+1; p++)
      assert.equal(trace(course,a,p).result,'cup');
}
