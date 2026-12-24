# Gravity Golf

Nine hand-built holes in a wooden model of the solar system. Pull back anywhere
on the teal board and release. Longer pulls add power. Start near the middle
for room to move. Drag back to your starting point to cancel. The gold ring
shows power and the cream dots predict just the first part of the flight.

Planets pull the ball toward them. Try a softer, wider shot to reach a cup
hidden on the far side. Touch the gold cup at any speed to finish. A planet
hit, escape or long orbit returns the ball to the same tee. Compare the thin
line of the last completed miss with your next aim. The × button recalls a
ball without replacing that line; a launched shot still counts. ↻ restarts
the hole. The grid lets you play any hole and shows your fewest shots.

Focus the board and press Enter or Space to preview the last aim. Left/right
turn one degree, up/down change added power by one point. Shift steps by five.
Enter or Space shoots from preview. Escape cancels or recalls the ball.
Physical directions stay the same in Hebrew. Settings include sound and
vibration. Reduced motion removes moving tails and panel animation.

## Run and check

Serve the root with `python3 -m http.server 8000 --bind 127.0.0.1` and open
`http://127.0.0.1:8000/`. Use HTTPS or localhost for offline installation.
After the first online load choose Install or Share → Add to Home Screen.
The Pages workflow publishes the root on pushes to `main` or manual dispatch.
Update `service-worker.js`'s shell and cache version with runtime changes.

Run `node tests/courses.mjs` (Node 24). It sweeps actual pull vectors, checks
every integer offset in a winning square per hole and verifies nearby keyboard
settings, collisions, escape and bounded orbit recovery. `js/physics.js`
integrates in 1/120-second steps; drawing the preview and playing the shot
use the same points. `js/art.js` includes the icon drawing routine.

Progress (chosen hole and per-hole best), language and preferences are local.
Playground supplies `?hub=` and `?lang=en` or `?lang=he`. No network assets.
The shared Playground telemetry module sends anonymous aggregate diagnostics
and usage, not individual shots. It respects Do Not Track, Global Privacy
Control and the hub opt-out (`localStorage.setItem('telemetry','off')`).
