import { clamp, mix, smooth } from '../lib/math';
import { BULL } from './bull';
import { GLOBE } from './globe';

// ---------- the blocks: one set of small bricks that builds a different object for each job, technology group, project and Education ----------
// A form is a list of bricks: [x, y, z, size, colour role, turn, group, joint, phase, tilt]. Every form is centred on 0,0,0 and about 5 units tall.
// group: 0-3, a part that can light up. joint: an index in the form's `joints`, parts that move. phase: 0-1, where a brick sits on a line that carries pulses.
// Where the character looks, each -1 to 1: x to the right, y up. The page sets it from the pointer.
export const LOOK = { x: 0, y: 0 };
// The character blinks every 5 seconds: 0 is open, 1 is closed. It closes fast and opens a little slower.
export const blink = t => { const q = t % 5 - 4.6; return q < 0 ? 0 : smooth(0, .09, q) * (1 - smooth(.15, .32, q)); };
// The stack in About. y: the height of its layers, from the top. press: 0-1, how far each of the three buttons is pressed.
export const STACK = { y: [2.95, .12, -3.37], press: [0, 0, 0] };
export const FORMS = (() => {
  const TAU = Math.PI * 2;
  const ring = (out, r, y, n, role, size = TAU * r / n * .97, shift = 0) => { for (let i = 0; i < n; i++) { const a = (i + shift) / n * TAU; out.push([Math.sin(a) * r, y, Math.cos(a) * r, size, typeof role === 'function' ? role(i / n) : role, a]); } };
  const disc = (out, r, y, step, role) => { for (let q = r; q > step * .4; q -= step) ring(out, q, y, Math.max(1, Math.round(TAU * q / step)), role, step * .97); };

  // Rising bars with a trend arrow: the portfolio orchestrator.
  const chart = () => {
    const out = [], c = .235, at = (x, y, z, role) => out.push([(x - 11) * c, (y - 11) * c, (z - 3.5) * c, c * .97, role, 0]);
    for (let x = 0; x < 23; x++) for (let z = 0; z < 8; z++) at(x, 0, z, 'data2');
    [5, 8, 6, 10, 13, 17].forEach((h, b) => { for (let y = 1; y <= h; y++) for (let x = 0; x < 3; x++) for (let z = 0; z < 3; z++) if (x !== 1 || z !== 1 || y === h) at(1 + b * 3.6 + x, y, 1.6 + z, b === 5 ? 'b1' : b % 2 ? 'data' : 'gate'); });
    const line = [[0, 8], [5.5, 12], [9.5, 9.5], [21.5, 22.5]];
    for (let s = 0; s < 3; s++) { const [a, b] = [line[s], line[s + 1]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])); for (let i = 0; i < n; i++) at(mix(a[0], b[0], i / n), mix(a[1], b[1], i / n), 6.4, 'req'); }
    for (let i = 0; i < 5; i++) { at(21.5 - i, 22.5, 6.4, 'req'); if (i) at(21.5, 22.5 - i, 6.4, 'req'); }
    return out;
  };

  // Three shipping containers: the containerized pipeline.
  const boxes = () => {
    const out = [], c = .27, L = 15, H = 6, D = 6;
    const box = (ox, oy, oz, turn, main, rib) => { for (let x = 0; x < L; x++) for (let y = 0; y < H; y++) for (let z = 0; z < D; z++) {
      const edge = (x === 0 || x === L - 1) + (y === 0 || y === H - 1) + (z === 0 || z === D - 1); if (!edge) continue;
      const role = edge > 1 ? main : x === 0 || x === L - 1 ? (z === 2 || z === 3 ? 'gate' : main) : x % 2 ? rib : main, px = (x - (L - 1) / 2) * c, pz = (z - (D - 1) / 2) * c, s = Math.sin(turn), k = Math.cos(turn);
      out.push([ox + px * k + pz * s, oy + (y - (H - 1) / 2) * c, oz - px * s + pz * k, c * .97, role, turn]);
    } };
    box(-.2, -1.68, 0, .1, 'api', 'ink'); box(.25, -.04, 0, -.16, 'b1', 'hot'); box(-.1, 1.6, 0, .24, 'data', 'data2');
    return out;
  };

  // A barber pole: Fade & Co. The stripes climb as it turns.
  const pole = () => {
    const out = [], n = 26, r = .94, c = TAU * r / n, rows = 15;
    for (let y = 0; y < rows; y++) ring(out, r, (y - (rows - 1) / 2) * c, n, f => ['hot', 'gate', 'ink', 'gate'][Math.floor(((f * 2 + y / 9) % 1) * 4)]);
    const end = rows / 2 * c;
    for (const s of [-1, 1]) { ring(out, 1.18, s * (end + .13), 30, 'pipe'); ring(out, 1.32, s * (end + .38), 32, 'gate'); ring(out, 1.18, s * (end + .63), 30, 'pipe'); disc(out, .94, s * (end + .63), .25, 'pipe'); }
    const R = .55; for (let i = 0; i < 90; i++) { const y = 1 - 2 * (i + .5) / 90, q = Math.sqrt(1 - y * y), a = i * 2.39996; out.push([Math.sin(a) * q * R, end + 1.18 + y * R, Math.cos(a) * q * R, .205, 'req', a]); }
    disc(out, .8, -end - .9, .25, 'gate');
    return out.map(b => [b[0], b[1] - .3, ...b.slice(2)]);
  };

  // A graduation cap: Education.
  const cap = () => {
    const out = [], c = .262, n = 18, h = (n - 1) / 2;
    for (let x = 0; x < n; x++) for (let z = 0; z < n; z++) { const rim = Math.max(Math.abs(x - h), Math.abs(z - h)) === h, px = (x - h) * c, pz = (z - h) * c; out.push([(px + pz) * Math.SQRT1_2, .75, (pz - px) * Math.SQRT1_2, c * .97, rim ? 'data' : 'api', Math.PI / 4]); }
    for (let y = 0; y < 6; y++) ring(out, 1.36 + y * .035, .48 - y * .27, 32, y === 5 ? 'data' : y === 4 ? 'b1' : 'api');
    disc(out, .3, .98, .2, 'req');
    const tip = h * c * Math.SQRT2 - .1; for (let i = 1; i < 18; i++) out.push([tip * i / 17, .95, .02, .15, 'req', 0]);
    for (let i = 0; i < 9; i++) out.push([tip + .1, .86 - i * .15, .02, .15, 'req', 0]);
    for (let y = 0; y < 5; y++) ring(out, .1 + y * .025, -.55 - y * .17, 6, y ? 'req' : 'b1', .17);
    return out.map(b => [b[0], b[1] + .4, ...b.slice(2)]);
  };

  // The stack: an interface, an API and a data layer, each 30 by 22 bricks. Joint and group 0-2 are the layers from the top.
  // Joint 3 is the cursor, 4 the slider's knob, 5-7 the buttons.
  const stack = () => {
    const out = [], c = .2, W = 30, D = 22, inside = (x, z, a, b, w, d) => x >= a && x < a + w && z >= b && z < b + d;
    const put = (l, x, y, z, role, { g = -1, j = l, ph = -1, size = c * .97 } = {}) => out.push([(x - (W - 1) / 2) * c, STACK.y[l] + y * c, (z - (D - 1) / 2) * c, size, role, 0, g, j, ph]);
    const edge = (x, z) => x === 0 || x === W - 1 || z === 0 || z === D - 1, corner = (x, z) => Math.min(x, W - 1 - x) + Math.min(z, D - 1 - z) < 2;
    // One slab: its sides from row `low` up, and a top. Cells that something stands on are left out.
    const slab = (l, low, high, side, top, taken) => { for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) { if (corner(x, z)) continue; for (let y = low; y < high; y++) if (edge(x, z) || [-1, 0, 1].some(q => corner(x + q, z + 1) || corner(x + q, z - 1) || corner(x + q, z))) put(l, x, y, z, typeof side === 'function' ? side(y) : side); if (!taken?.(x, z)) put(l, x, high, z, top); } };
    // A flat piece raised from a slab. paint can give single bricks another colour.
    const tile = (l, a, b, w, d, y, role, more, paint) => { for (let x = 0; x < w; x++) for (let z = 0; z < d; z++) put(l, a + x, y, b + z, paint?.(x, z) || role, more); };

    // Interface: a window, a chart, a slider, three buttons, a switch and a cursor.
    slab(0, -1, 0, 'pipe', 'ui', (x, z) => inside(x, z, 2, 1, 15, 12) || inside(x, z, 19, 1, 9, 8));
    tile(0, 2, 1, 15, 12, 1, 'ink', {}, (x, z) => z === 1 && x < 7 && x % 2 ? ['b1', 'req', 'data'][x >> 1] : z > 3 && z % 2 === 0 && x > 7 && x < [0, 0, 14, 14, 12, 10][z >> 1] ? 'gate' : 0);
    tile(0, 3, 5, 5, 6, 2, 'b1', { g: 0 });
    tile(0, 19, 1, 9, 8, 1, 'b2', { g: 0 }); [2, 4, 3, 6].forEach((h, n) => tile(0, 20 + n * 2, 8 - h, 1, h, 2, 'gate'));
    tile(0, 19, 11, 9, 1, 1, 'data2'); tile(0, 22, 10, 2, 3, 2, 'b1', { j: 4 });
    ['b1', 'ink', 'b2'].forEach((role, n) => tile(0, 2 + n * 5, 16, 4, 3, 1, role, { g: 0, j: 5 + n }));
    tile(0, 20, 16, 6, 3, 1, 'data'); tile(0, 23, 16, 3, 3, 2, 'gate');
    ['#....', '##...', '###..', '####.', '#####', '###..', '#.##.', '...#.'].forEach((row, z) => [...row].forEach((q, x) => { if (q === '#') put(0, 16.5 + x * .8, 4, 13.5 + z * .8, 'ink', { j: 3, size: .155 }); }));

    // API: five pipes that carry signals, each through four gates.
    slab(1, -1, 0, 'api', 'api');
    for (let row = 0; row < 5; row++) {
      const z = 2 + row * 4, gate = n => 3 + n * 7 + row % 2; for (let x = 1; x < W - 1; x++) if (![0, 1, 2, 3].some(n => x >= gate(n) && x < gate(n) + 3)) put(1, x, 1.5, z + .5, 'pipe', { ph: (x / 30 + row * .37) % 1 });
      for (let n = 0; n < 4; n++) for (let y = 1; y < 4; y++) tile(1, gate(n), z, 3, 2, y, 'gate', { g: 1 }, (x, q) => y === 2 && x === 1 && q ? 'req' : 0);
    }

    // Data: twelve drums on a cabinet with four drawers.
    slab(2, -3, 2, y => y === -3 || y === 1 ? 'data' : 'data2', 'data');
    for (let a = 0; a < 4; a++) for (let b = 0; b < 3; b++) for (let y = 0; y < 5; y++) for (let x = -2; x < 4; x++) for (let z = -2; z < 4; z++) { const d = Math.hypot(x - .5, z - .5); if (d < 2.9 && (y === 4 || d > 2)) put(2, 4 + a * 7 + x - (a > 1 ? 0 : .5), 3 + y, 3 + b * 7 + z, y % 2 ? 'data2' : 'gate', y % 2 ? {} : { g: 2 }); }
    for (let n = 0; n < 4; n++) for (let x = 0; x < 6; x++) for (let y = -2; y < 1; y++) put(2, 1.5 + n * 7 + x, y, D, y === -1 && x > 1 && x < 4 ? 'b1' : 'gate');
    return out;
  };
  // ----- solid shapes, cut into bricks. A solid is [distance function, role, group, joint]; only bricks on the surface are kept. -----
  const ball = (x, y, z, rx, ry = rx, rz = rx) => (a, b, c) => (Math.hypot((a - x) / rx, (b - y) / ry, (c - z) / rz) - 1) * Math.min(rx, ry, rz);
  const block = (x, y, z, w, h, d, r = .12) => (a, b, c) => { const p = Math.abs(a - x) - w + r, q = Math.abs(b - y) - h + r, s = Math.abs(c - z) - d + r; return Math.hypot(Math.max(p, 0), Math.max(q, 0), Math.max(s, 0)) + Math.min(0, Math.max(p, q, s)) - r; };
  // A limb from one point to another, thicker at one end.
  const limb = (A, B, ra, rb = ra) => (a, b, c) => { const v = B.map((q, i) => q - A[i]), w = [a - A[0], b - A[1], c - A[2]], k = clamp((v[0] * w[0] + v[1] * w[1] + v[2] * w[2]) / (v[0] ** 2 + v[1] ** 2 + v[2] ** 2)); return Math.hypot(w[0] - v[0] * k, w[1] - v[1] * k, w[2] - v[2] * k) - mix(ra, rb, k); };
  const carve = (solids, c, [X, Y, Z], paint, front) => {
    const out = [], hit = new Map(), id = (i, j, k) => i * 1e6 + j * 1e3 + k, nx = Math.ceil(X / c), ny = Math.ceil(Y / c), nz = Math.ceil(Z / c);
    for (let i = -nx; i <= nx; i++) for (let j = -ny; j <= ny; j++) for (let k = -nz; k <= nz; k++) { let best = null, d = 0; for (const s of solids) { const q = s[0](i * c, j * c, k * c); if (q < d) { d = q; best = s; } } if (best) hit.set(id(i, j, k), [i, j, k, best]); }
    for (const [i, j, k, s] of hit.values()) {
      // front: this object is only ever seen from the front, so its back and its cut lower edge are left out. The head keeps the bricks behind each step, so no light shows through, and parts that move apart are closed where they meet.
      if (front && k * c < (s[3] === 0 ? -.8 : -.5)) continue;
      if ([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, 0, 1], ...(front ? [] : [[0, 0, -1]]), ...(front && j === -ny ? [] : [[0, -1, 0]]), ...(front && s[3] === 0 && k > 0 ? [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1]] : [])].every(([a, b, e]) => { const o = hit.get(id(i + a, j + b, k + e)); return o && (!front || o[3][3] === s[3]); })) continue;
      const x = i * c, y = j * c, z = k * c; out.push([x, y, z, c * .97, paint?.(x, y, z, s) || s[1], 0, s[2] ?? -1, s[3] ?? -1]);
    }
    return out;
  };

  // Shivansh as a character: headphones on and smiling. Joint 0 is the head, joint 1 the neck.
  const hello = () => {
    const c = .078, P = (x, y, z) => [x, y, z], HX = c, HY = .3, when = (f, test) => (a, b, e) => { const d = f(a, b, e); return d < 0 && !test(a, b, e) ? 1 : d; };
    const skull = ball(HX, HY, 0, .84, 1.1, .84), face = (x, y, lift = 0) => P(x, y, .84 * Math.sqrt(Math.max(0, 1 - ((x - HX) / .84) ** 2 - ((y - HY) / 1.1) ** 2)) + lift);
    const solids = [[skull, 'skin', -1, 0]], add = (role, joint, ...fs) => fs.forEach(f => solids.push([f, role, -1, joint]));
    // Beard: cheeks, moustache and chin, a little proud of the face, with the mouth left open.
    const beard = (x, y) => { const u = Math.abs(x - HX); return y < .28 && (u > .8 - (y < -.1 ? (-.1 - y) * .75 : 0) - .13 || y < -.47 || (y < -.02 && y > -.15 && u < .5) || (y <= -.15 && u > .47 && u < .56) || (y < -.45 && u < .1)); };
    add('hair', 0, when(ball(HX, HY - .02, .02, .9, 1.16, .9), (x, y, z) => z > -.1 && beard(x, y)));
    // Hair: a cap down to the hairline, then loose locks over the forehead and tufts on top.
    add('hair', 0, when(ball(HX, .72, -.08, .98, 1.02, .98), (x, y, z) => y > 1.02 || (z < .3 && y > .3)));
    for (const [x, y, q, r] of [[-.64, .86, -.5, .2], [-.38, 1.02, -.2, .2], [-.08, .86, .04, .2], [.16, 1.0, .24, .2], [.46, 1.04, .38, .21], [.74, .9, .6, .2]]) add('hair', 0, limb(P(q, 1.45, .62), face(x, y, .1), r, .08));
    for (const [a, b] of [[[-.3, 1.55, .3], [-.62, 1.98, .3]], [[.1, 1.6, .3], [-.08, 2.02, .36]], [[.4, 1.6, .2], [.36, 2.0, .2]], [[-.6, 1.3, .2], [-.98, 1.52, .25]], [[.75, 1.35, .1], [1.02, 1.62, .1]], [[-.7, 1.05, .3], [-1.02, 1.12, .34]]]) add('hair', 0, limb(a, b, .24, .07));
    // Brows, nose.
    add('hair', 0, ...[-1, 1].flatMap(k => [limb(face(HX + k * .2, .76, .06), face(HX + k * .4, .84, .06), .07, .09), limb(face(HX + k * .4, .84, .06), face(HX + k * .62, .74, .04), .09, .07)]));
    add('skin', 0, limb(face(.1, .42, .0), face(.1, .14, .08), .08, .12));
    // Headphones: a band over the top and two cups.
    for (let i = 0; i < 12; i++) { const at = k => { const a = (k / 12 - .5) * Math.PI * 1.08; return P(HX + Math.sin(a) * 1.13, .46 + Math.cos(a) * 1.5, -.12); }; add('phones', 0, limb(at(i), at(i + 1), .11)); }
    for (const k of [-1, 1]) add('pad', 0, block(HX + k * .95, .22, .02, .11, .4, .38, .1)), add('phones', 0, block(HX + k * 1.13, .22, .02, .13, .47, .43, .13)), add('req', 0, block(HX + k * 1.26, .22, .02, .06, .24, .22, .05));
    // Neck, polo shirt with a collar and an open V.
    add('skin', 1, limb(P(HX, -.5, -.05), P(HX, -1.4, -.02), .42, .46));
    add('shirt', -1, ball(.12, -2.5, -.12, 1.72, 1.32, .86), ball(1.35, -2.25, -.1, .62, .8, .62), ball(-1.12, -2.25, -.05, .62, .8, .62));
    for (const k of [-1, 1]) add('collar', -1, limb(P(HX + k * .5, -.98, -.2), P(HX + k * .56, -1.2, .34), .17, .16), limb(P(HX + k * .56, -1.2, .34), P(HX + k * .56, -1.5, .62), .16, .1), limb(P(HX + k * .5, -1.2, .45), P(HX + k * .2, -1.56, .72), .16, .1));
    const out = carve(solids, c, [2.1, 2.45, 1.15], (x, y, e, s) => {
      const u = x - HX;
      if (s[1] === 'skin' && s[3] === 0 && e > .3) {
        // Eyes: five bricks wide and five high with cut corners, a dark lid on top and one bright brick in each pupil.
        // The number after ~ is the brick's row from the top, for the blink.
        const ex = Math.round(Math.abs(u) / c) - 5, ey = Math.round(y / c) - 6, wx = Math.round(x / c) - 1 - Math.sign(u) * 5;
        if (Math.abs(ex) < 3 && ey > -3 && ey < 3) { const edge = Math.abs(ex) === 2, role = ey === 2 ? (edge ? 'skin' : 'hair') : edge && ey === 1 ? 'hair' : edge && ey === -2 ? 'skin' : edge || ey === -2 || (wx === -1 && ey === 1) ? 'ui' : 'pupil'; return role + '~' + (2 - ey); }
        // The smile: both lips curve up to the corners.
        const top = -.2 + u * u * .7, low = -.47 + u * u * 1.5; if (Math.abs(u) < .47 && y < top && y > low) return y > top - .1 ? 'ui' : y > low + .11 || Math.abs(u) > .25 ? 'pupil' : 'tongue';
      }
      if (s[1] === 'shirt') { if (e > .2 && y > -1.98 && Math.abs(u) < (y + 1.98) * .62) return 'skin'; if (e > .3 && Math.abs(u) < .1) return 'collar'; if (Math.abs(((x + 9) % .43) - .2) < .05) return 'stripe'; }
    }, true);
    // The lower edge breaks up into loose bricks.
    return out.filter(b => { const left = (-1.95 - b[1]) / .6, dice = Math.abs(Math.sin(b[0] * 127.1 + b[1] * 311.7 + b[2] * 74.7) * 43758.5) % 1; if (left > 0) { if (dice < left ** 1.2) return false; b[3] *= 1 - left * .3; b[1] -= dice * left * .2; } return true; }).map(b => { b[0] -= .1; b[1] += .22; if (b[7] === 1) b[3] *= 1.22; return b; }); // the neck's bricks overlap, so it stays closed when it stretches
  };
  // The bull of the Equentis logo, given a body: the further a brick is from the outline, the further it swells out, front and back.
  const bull = () => {
    const out = [], H = BULL.length, W = Math.max(...BULL.map(r => r.length)), c = 4.7 / H, at = (x, y) => (BULL[y]?.[x] || '.') !== '.';
    const deep = (x, y) => { if (!at(x, y)) return 0; let d = 9; for (let a = -9; a <= 9; a++) for (let b = -9; b <= 9; b++) if (!at(x + a, y + b)) d = Math.min(d, Math.hypot(a, b)); return Math.round(2.35 * Math.sqrt(d)) ; };
    const D = BULL.map((_, y) => Array.from({ length: W }, (_, x) => deep(x, y)));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const h = D[y][x]; if (!h) continue; const low = Math.min(h, ...[[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => (D[y + b]?.[x + a] || 0) + 1));
      for (let z = low; z <= h; z++) for (const s of [-1, 1]) out.push([(x - W / 2) * c, (H / 2 - y) * c + .12, s * (z - .5) * c, c * .98, BULL[y][x] === '+' ? 'gate' : 'solid', 0, -1, x < 12 && y < 32 ? 0 : -1]);
    }
    for (let x = -11; x <= 11; x++) for (let z = -4; z <= 4; z++) out.push([x * .19, -2.36, z * .19, .185, 'req', 0]);
    return out;
  };

  // A humanoid robot that waves: Invento Robotics.
  const robot = () => {
    const solids = [
      [block(0, 1.92, 0, .64, .5, .52, .22), 'gate', 0, 0], [ball(-.68, 1.92, 0, .16, .24, .24), 'b1', 0, 0], [ball(.68, 1.92, 0, .16, .24, .24), 'b1', 0, 0], [limb([0, 2.4, 0], [0, 2.68, 0], .1), 'pipe', 3, 0], [ball(0, 2.8, 0, .17), 'req', 3, 0],
      [limb([0, 1.3, 0], [0, 1.5, 0], .24), 'data2'], [block(0, .68, 0, .88, .64, .5, .26), 'gate', 1], [block(0, -.12, 0, .56, .28, .38, .12), 'data2', 1], [block(0, -.56, 0, .66, .26, .44, .16), 'gate', 1],
      [ball(-1.12, 1.0, 0, .34), 'b1', 2], [ball(1.12, 1.0, 0, .34), 'b1', 2],
      [limb([1.18, .85, 0], [1.36, .12, 0], .23), 'gate', 2], [ball(1.38, .05, .02, .25), 'data2', 2], [limb([1.38, 0, .05], [1.3, -.62, .35], .24, .2), 'gate', 2], [ball(1.28, -.84, .44, .26), 'api', 2],
      [limb([-1.18, .92, 0], [-1.72, .5, 0], .23), 'gate', 2], [ball(-1.8, .46, 0, .25), 'data2', 2, 1], [limb([-1.84, .55, .04], [-2.0, 1.3, .12], .23, .2), 'gate', 2, 1], [ball(-2.03, 1.58, .14, .27), 'api', 2, 1], [limb([-2.2, 1.7, .14], [-2.36, 1.95, .14], .09), 'api', 2, 1], [limb([-2.03, 1.8, .14], [-2.05, 2.1, .14], .09), 'api', 2, 1], [limb([-1.88, 1.7, .14], [-1.74, 1.94, .14], .09), 'api', 2, 1]];
    for (const s of [-1, 1]) solids.push([limb([s * .4, -.75, 0], [s * .44, -1.4, .02], .3, .26), 'gate', 3], [ball(s * .44, -1.48, .04, .28), 'b1', 3], [limb([s * .44, -1.55, .02], [s * .46, -2.15, 0], .27, .24), 'gate', 3], [block(s * .47, -2.42, .14, .32, .16, .5, .1), 'api', 3]);
    return carve(solids, .165, [2.7, 3.1, 1], (x, y, z, s) => {
      if (s[3] === 0 && s[1] === 'gate' && z > .4 && Math.abs(x) < .5 && y > 1.72 && y < 2.2) return Math.abs(Math.abs(x) - .25) < .1 && y > 1.85 && y < 2.12 ? 'req' : 'ink';
      if (s[2] === 1 && z > .4 && Math.abs(x) < .52 && y > .38 && y < 1.02) return [.7, .7, .54, .86, .7, .7, .7][Math.round(x / .165) + 3] === Math.round(y / .165) * .165 || Math.abs(y - .66) < .08 ? 'req' : 'ink';
    }).map(b => { b[0] += .2; b[1] -= .1; if (b[4] === 'ink' || b[4] === 'req') b[6] = -1; return b; }); // the face and the chest screen keep their colours
  };

  // A laptop whose screen has four parts, one per technology: the interface.
  const laptop = () => {
    const out = [], c = .2, W = 24, H = 16, put = (x, y, z, role, g = -1, j = -1) => out.push([(x - (W - 1) / 2) * c, y * c, z * c, c * .97, role, 0, g, j]);
    for (let x = 0; x < W; x++) for (let z = 0; z < 14; z++) { const keys = z > 1 && z < 8 && x > 1 && x < W - 2, pad = z > 8 && z < 13 && x > 8 && x < 15; put(x, 0, z, keys ? (x + z) % 2 ? 'gate' : 'pipe' : pad ? 'data2' : 'data'); }
    for (let x = 0; x < W; x++) for (let y = 1; y <= H; y++) {
      const X = x - 1, Y = H - 1 - y, edge = x === 0 || x === W - 1 || y === 1 || y === H; let role = edge ? 'api' : 'ink', g = -1;
      if (!edge) {
        if (Y === 0) role = X < 1 ? 'b1' : X < 2 ? 'req' : X < 3 ? 'data' : 'pipe';
        else if (X > 0 && X < 6 && Y > 1 && Y < 13) { g = 0; role = Y % 3 === 2 ? 'gate' : 'data'; }
        else if (X > 6 && X < 15 && Y > 1 && Y < 8) { g = 1; role = Y > 11 - Math.abs(X - 10) * 1.6 - 5 ? 'b1' : 'gate'; }
        else if (X > 15 && X < 21 && Y > 1 && Y < 8) { g = 2; role = 7 - Y < [2, 4, 3, 5, 6][X - 16] ? 'b2' : 'gate'; }
        else if (X > 6 && X < 21 && Y > 8 && Y < 13) { g = 3; role = X > 16 && Y > 9 ? 'b1' : Y % 2 ? 'gate' : 'data'; }
      }
      put(x, y, 0, role, g, 0); if (g >= 0) put(x, y, .55, role, g, 0);
    }
    return out.map(b => [b[0], b[1] - 1.75, b[2] - .9, ...b.slice(3)]);
  };

  // One service in the middle, four around it, and requests running between them: the API.
  const hub = () => {
    const out = carve([[ball(0, 0, 0, .98), 'api']], .185, [1.2, 1.2, 1.2], (x, y) => Math.abs(y) < .1 ? 'req' : 0), P = [[-1.75, 1.5, .5], [1.8, 1.25, -.35], [-1.7, -1.35, -.4], [1.75, -1.5, .5]];
    P.forEach(([x, y, z], g) => {
      out.push(...carve([[block(0, 0, 0, .58, .58, .58, .16), ['gate', 'data', 'data', 'gate'][g], g]], .185, [.8, .8, .8], (a, b, e) => e > .45 && Math.abs(a) < .3 && Math.abs(Math.abs(b) - .19) < .06 ? 'b1' : 0).map(b => [b[0] + x, b[1] + y, b[2] + z, ...b.slice(3, 7), g]));
      const len = Math.hypot(x, y, z), n = 9; for (let i = 0; i < n; i++) { const k = mix(1.02, len - .72, i / (n - 1)) / len; out.push([x * k, y * k, z * k, .15, 'pipe', 0, g, -1, i / n]); }
    });
    for (let i = 0; i < 84; i++) { const a = i / 84 * TAU; out.push([Math.cos(a) * 2.75, Math.sin(a) * .5, Math.sin(a) * 2.2, .13, 'data2', -a, -1, -1, (i / 28) % 1]); }
    return out;
  };

  // Four drums of data.
  const drums = () => {
    const out = [], c = .235, r = 1.6; for (let g = 0; g < 4; g++) {
      const y0 = 1.72 - g * 1.18, one = []; for (let y = 0; y < 3; y++) ring(one, r, y0 - y * c, 42, f => y === 1 && f > .02 && f < .13 && Math.round(f * 42) % 2 ? 'req' : y === 1 ? ['data2', 'api'][g % 2] : ['data', 'api'][g % 2]);
      for (let q = r - c; q > (g ? .75 : .1); q -= c) ring(one, q, y0, Math.max(1, Math.round(TAU * q / c)), g % 2 ? 'data2' : 'gate', c * .97); if (!g) one.push([0, y0, 0, c, 'gate', 0]);
      out.push(...one.map(b => [...b, g, g]));
    }
    return out;
  };

  // The full skill list: a brain, with a database, an API and a frontend circling it. Group 0-2 are those three, joint 0-2 their places on the orbit, group 3 the brain's folds.
  const brain = () => {
    const c = .098, wave = (x, y, z) => Math.sin(x * 2.3 + Math.sin(y * 2.9 + z * 1.7) * 1.25) + Math.sin(y * 2.7 - x * .8 + Math.sin(x * 2.6 - z * 2.1) * 1.35) + Math.sin(z * 2.9 + Math.sin(x * 1.9 + y * 2.3));
    // Folds: the level lines of a smooth wave, one brick deep.
    const fold = (x, y, z) => Math.abs(Math.sin(wave(x, y, z) * 2.5)) < .5, lobes = [ball(0, .2, .5, 1.45, 1.0, .7), ball(0, .2, -.5, 1.45, 1.0, .7), ball(.3, -.45, .62, .9, .44, .5), ball(.3, -.45, -.62, .9, .44, .5)];
    const whole = (x, y, z) => Math.min(...lobes.map(f => f(x, y, z))), q = c * 1.1, near = [[q, 0, 0], [-q, 0, 0], [0, q, 0], [0, -q, 0], [0, 0, q], [0, 0, -q]];
    const out = carve([
      [(x, y, z) => { const d = whole(x, y, z); return d < 0 && fold(x, y, z) && near.some(([a, b, e]) => whole(x + a, y + b, z + e) > 0) ? 1 : d; }, 'brain'],
      [ball(-.92, -.66, 0, .56, .42, .74), 'small'], [limb([-.5, -.6, 0], [-.68, -1.42, 0], .27, .19), 'small']], c, [1.8, 1.6, 1.5],
      (x, y, z, s) => s[1] === 'small' ? (Math.abs(Math.sin(y * 14.5)) < .42 ? 'fold' : 0) : fold(x, y, z) ? 'fold' : 0).map(b => b[4] === 'fold' ? [...b.slice(0, 6), 3, -1, (((b[0] * .3 + b[1] * .22 + Math.sin(b[2] * 2) * .1) % 1) + 1) % 1] : b);
    const k = .1, put = (g, x, y, z, role) => out.push([x * k, y * k, z * k, k * .97, role, 0, g, g]);
    // Database: three drums.
    for (let d = 0; d < 3; d++) for (let x = -6; x <= 6; x++) for (let z = -6; z <= 6; z++) for (let y = 0; y < 3; y++) { const r = Math.hypot(x, z); if (r < 6.4 && (r > 5.4 || y === 2)) put(0, x, 5 - d * 5 + y - 2, z, y === 2 ? 'gate' : y === 1 && z > 3 && x > 1 && x < 4 ? 'req' : d % 2 ? 'data2' : 'data'); }
    // Two flat signs with rounded corners and a picture made of letters.
    const sign = (g, rows, key, back) => { const W = rows[0].length, H = rows.length; for (let z = 0; z < 3; z++) rows.forEach((r, y) => [...r].forEach((q, x) => { const ex = Math.min(x, W - 1 - x), ey = Math.min(y, H - 1 - y); if (ex + ey === 0 || (z < 2 && ex && ey)) return; put(g, x - (W - 1) / 2, (H - 1) / 2 - y, z - 1, z === 2 ? key[q] : back); })); };
    sign(1, ['...............', '...............', '..###.###.###..', '..#.#.#.#..#...', '..###.###..#...', '..#.#.#....#...', '..#.#.#...###..', '...............', '...............'], { '.': 'api', '#': 'gate' }, 'ink');
    sign(2, ['###############', '#r#y#g#########', '###############', '...............', '.bbbbb.lllllll.', '.bbbbb.........', '.bbbbb.llllll..', '.bbbbb.........', '.bbbbb.oooo....', '.......oooo....', '...............'], { '#': 'ink', '.': 'ui', r: 'b1', y: 'req', g: 'data', b: 'data', l: 'pipe', o: 'b1' }, 'pipe');
    // The orbit, a line of dots that carries signals.
    for (let i = 0; i < 96; i++) { const a = i / 96 * TAU, [x, y, z] = around(a); out.push([x, y, z, .07, 'data2', 0, -1, -1, (i / 32) % 1]); }
    return out;
  };
  // A place on the brain's orbit: low in front, high behind, so nothing on it is ever hidden.
  const around = a => [Math.cos(a) * 2.02, -Math.sin(a) * 1.78 - .05, Math.sin(a) * 1.7];

  // The Earth, with a pin on Mumbai. Every brick faces straight out. Longitude 0 looks at the camera until the globe is turned.
  const earth = () => {
    const out = [], R = 1.95, rows = GLOBE.length, c = Math.PI * R / rows, rad = Math.PI / 180, TINT = { '.': '#2f6690', l: '#6f9a58', d: '#c2a468', i: '#dfe7ea' };
    const at = (lat, lon, r, size, role) => out.push([Math.sin(lon) * Math.cos(lat) * r, Math.sin(lat) * r, Math.cos(lon) * Math.cos(lat) * r, size, role, lon, -1, -1, -1, -lat]);
    GLOBE.forEach((row, y) => [...row].forEach((k, x) => at((90 - (y + .5) * 180 / rows) * rad, ((x + .5) / row.length * 360 - 180) * rad, k === '.' ? R : R + .055, c * 1.03, TINT[k])));
    for (let i = 0; i < 4; i++) at(19 * rad, 72.9 * rad, R + .13 + i * .07, i === 3 ? .14 : .05, 'req');
    return out;
  };

  const nod = (p, axis, at) => ({ p, axis, at });
  const float = n => nod([0, 0, 0], 'up', t => Math.sin(t * .9 - n * 1.1) * .05), shift = at => nod([0, 0, 0], 'shift', at);
  // The head turns, nods and tips over around the foot of the neck. With from and to, two heights, the turn grows between them, so the neck bends.
  const lean = (from, to) => ({ p: [-.02, -1.02, -.05], axis: 'bend', from, to, at: t => [-LOOK.y * .3 + Math.sin(t * .9) * .015, LOOK.x * .52 + Math.sin(t * .6) * .05, -LOOK.x * .17 + Math.sin(t * .7 + 1) * .02] });
  return [
    { make: hello, turn: -.1, joints: [lean(), lean(-1.02, -.5)] },
    { make: stack, still: true, joints: [...[0, 1, 2].map(float), shift(t => [Math.sin(t * .5) * .5, Math.sin(t * 1.3) * .05, Math.cos(t * .4) * .3]), shift(t => [Math.sin(t * .7) * .6, float(0).at(t), 0]), ...[0, 1, 2].map(n => nod([0, 0, 0], 'up', t => float(0).at(t) - STACK.press[n] * .17))] },
    { make: bull, turn: .12, joints: [nod([-.85, -.35, 0], 'z', t => Math.sin(t * 1.6) * .07)] },
    { make: robot, turn: .1, joints: [nod([.2, 1.5, 0], 'y', t => Math.sin(t * .7) * .4), nod([-1.6, .36, 0], 'z', t => Math.sin(t * 4.2) * .3 * smooth(-.2, .4, Math.sin(t * .8)))] },
    { make: laptop, turn: -.5, joints: [nod([0, -1.65, -.9], 'x', () => -.22)] },
    { make: hub, turn: .25 },
    { make: drums, turn: .1, joints: [0, 1, 2, 3].map(g => nod([0, 0, 0], 'up', t => Math.sin(t * 1.1 - g * .7) * .07)) },
    { make: brain, turn: -.2, joints: [0, 1, 2].map(g => ({ p: [0, 0, 0], axis: 'orbit', at: t => around(t * .32 + g * TAU / 3 + .5) })) },
    { make: chart, turn: -.42 }, { make: boxes, turn: .55 }, { make: pole, spin: .55 }, { make: () => cap().map(([x, y, z, size, ...rest]) => [x * .78, y * .78, z * .78, size * .78, ...rest]), turn: -.35 }, { make: earth, face: -1.15, spin: .13 }];
})();

