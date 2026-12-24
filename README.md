# Gravity Golf

Play 90 holes in ten sets of nine on a wooden model of the solar system.
Pull back anywhere on the teal board and release. Longer pulls add power.
Start near the middle
for room to move. Drag back to your starting point to cancel. The gold ring
shows power and the cream dots predict just the first part of the flight.

Planets pull the ball toward them. Try a softer, wider shot to reach a cup
hidden on the far side. Touch the gold cup at any speed to finish. A planet
hit, escape or long orbit returns the ball to the same tee. Compare the thin
line of the last completed miss with your next aim. The × button recalls a
ball without replacing that line; a launched shot still counts. ↻ restarts
the hole.

Open **Choose a hole** to see the current set. **Previous set** and **Next set**
wrap between sets 1 and 10. Pick any hole in any order. The grid shows how
many holes you've completed in the set and marks each win with ✓ and your
fewest shots.

After a win, **Next hole** advances one hole. After holes 9, 18, …, 81,
**Next set** starts the following set. After hole 90, **Choose a hole**
returns to the grid. You complete a set when you’ve won all nine holes,
even if you finish them out of order.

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

Run `node tests/courses.mjs` (Node 24). It checks for exactly 90 layouts
and rejects duplicates, including horizontal reflections, regardless of
planet color or order. For each hole it finds a winning pull and checks
every whole-pixel offset within ±3 pixels on both axes, plus all nine
keyboard combinations within ±1° and ±1 power point of that aim. It also
checks collisions, escape and the five-second orbit limit.

To check navigation in the browser, open the grid on hole 1 and go back
one set to see holes 82–90. Go forward again, win hole 9 and check that
**Next set** starts hole 10. Win hole 90 and check that **Choose a hole**
opens set 10. Reload to verify the selected hole and best scores persist.

`js/physics.js` integrates in 1/120-second steps. The preview and the shot
use the same points. `js/art.js` includes the icon drawing routine.

Progress (chosen hole and per-hole best), language and preferences are local.
Playground supplies `?hub=` and `?lang=en` or `?lang=he`. No network assets.
The shared Playground telemetry module sends anonymous aggregate diagnostics
and usage, not individual shots. It respects Do Not Track, Global Privacy
Control and the hub opt-out (`localStorage.setItem('telemetry','off')`).
