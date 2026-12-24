// Portrait board units. Each body is [x, y, solid radius, paint].
export const courses = [
  [[108,444], [238,126], [[79,244,54,0]]],
  [[273,459], [95,116], [[253,254,60,1]]],
  [[100,450], [194,112], [[124,262,62,2]]],
  [[180,456], [180,106], [[180,281,58,0]]],
  [[238,446], [95,103], [[162,260,67,3]]],
  [[76,453], [283,117], [[77,310,46,1],[287,226,44,2]]],
  [[265,445], [137,100], [[222,295,59,3],[75,201,35,0]]],
  [[138,463], [235,102], [[171,305,53,2],[278,194,38,1]]],
  [[180,455], [180,156], [[180,296,51,0],[56,106,34,3],[304,106,34,1]]],
];

export const dt = 1 / 120;
export const ballRadius = 10;
export const cupRadius = 23;

// Integrate once at aim time; playback samples the very same sequence.
export function trace([tee, cup, bodies], degrees, power) {
  const a = degrees * Math.PI / 180;
  const speed = 92 + power * 2.4;
  let vx = speed * Math.sin(a), vy = -speed * Math.cos(a);
  let [x,y] = tee;
  const points = [tee];
  for (let i = 0; i < 5 / dt; i++) {
    for (const [cx,cy,r] of bodies) {
      const dx = cx-x, dy = cy-y;
      const impulse = dt * 42000 * r / (dx*dx + dy*dy) ** 1.5;
      vx += impulse * dx;
      vy += impulse * dy;
    }

    x += vx * dt;
    y += vy * dt;
    points.push([x,y]);
    if (Math.hypot(x-cup[0],y-cup[1]) <= cupRadius + ballRadius)
      return {points, result:'cup'};
    if (bodies.some(([cx,cy,r]) => Math.hypot(cx-x,cy-y) <= r + ballRadius))
      return {points, result:'planet'};
    if (x < 0 || x > 360 || y < 0 || y > 540)
      return {points, result:'escape'};
  }
  return {points, result:'orbit'};
}

export function pull(dx, dy) {
  const distance = Math.hypot(dx,dy);
  if (distance < 14) return null;
  return {
    angle: Math.round(Math.atan2(-dx,dy) * 180 / Math.PI),
    power: Math.max(0, Math.min(100, Math.round((distance-54) / 1.2))),
  };
}
