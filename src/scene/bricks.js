import * as THREE from 'three';
import { clamp, hexMix, mix, smooth } from '../lib/math';
import { matte } from './mesh';
import { FORMS, blink } from './forms';

// The character is coloured from the scheme, not from a photo.
const cast = (p, dark) => ({ skin: hexMix(hexMix(p.req, p.b1, .45), '#ffe2c4', .22), hair: hexMix(p.ink, p.data, dark * .5), pupil: hexMix(p.ink, '#000000', .35), tongue: p.b1, shirt: p.data, stripe: p.data2, collar: p.gate, phones: p.ui, pad: p.pipe, brain: hexMix(p.b1, '#f0b0a2', .75 - dark * .15), small: hexMix(p.b1, '#e08f82', .6), fold: hexMix(hexMix(p.b1, '#b8564e', .6), p.ink, .35) });

export function makeBlocks(scene) {
  const forms = FORMS.map(f => f.make()), N = Math.max(...forms.map(f => f.length));
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  // Bricks are matched from form to form by height, so they flow and do not cross at random. Spare ones shrink away inside.
  const data = forms.map(f => {
    f = f.map(b => [b[1] + rnd() * .3, b]).sort((a, b) => a[0] - b[0]).map(q => q[1]); const out = { p: new Float32Array(N * 3), s: new Float32Array(N), t: new Float32Array(N), g: new Int8Array(N), j: new Int8Array(N), ph: new Float32Array(N), x: new Float32Array(N), eye: new Int8Array(N), role: [], c: new Float32Array(N * 3) };
    for (let i = 0; i < N; i++) { const b = f[Math.min(f.length - 1, Math.floor(i * f.length / N))], spare = i && Math.floor(i * f.length / N) === Math.floor((i - 1) * f.length / N); out.p.set([b[0], b[1], b[2]], i * 3); out.s[i] = spare ? 0 : b[3]; out.t[i] = b[5]; const [role, row] = String(b[4]).split('~'); out.role[i] = role; out.eye[i] = row ?? -1; out.g[i] = b[6] ?? -1; out.j[i] = b[7] ?? -1; out.ph[i] = b[8] ?? -1; out.x[i] = b[9] || 0; }
    return out;
  });
  const e = .09, sq = new THREE.Shape([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => new THREE.Vector2(x * (.5 - e), y * (.5 - e))));
  const geo = new THREE.ExtrudeGeometry(sq, { depth: 1 - e * 2, bevelEnabled: true, bevelSize: e, bevelThickness: e, bevelSegments: 1, curveSegments: 1 }); geo.translate(0, 0, -(.5 - e));
  const bricks = new THREE.InstancedMesh(geo, matte('#fff'), N); bricks.castShadow = bricks.receiveShadow = true; bricks.frustumCulled = false; bricks.visible = false; scene.add(bricks);
  bricks.setColorAt(0, new THREE.Color()); // makes the colour buffer
  const luck = Float32Array.from({ length: N }, rnd), lane = Float32Array.from({ length: N }, () => rnd() * Math.PI * 2), wide = Float32Array.from({ length: N }, () => .35 + rnd() * 1.25);
  const o = new THREE.Object3D(), hot = new THREE.Color(), lift = new THREE.Color('#93a3b5'), glow = new Float32Array(4), qa = [0, 0, 0, 0, 0, 0], qb = [0, 0, 0, 0, 0, 0], tone = new THREE.Color(), lid = new THREE.Color(), lash = new THREE.Color(), M4 = bricks.instanceMatrix.array, C3 = bricks.instanceColor.array;

  return {
    // solid: the bull's own colour, deep on a light page and lighter on a dark one so it stands out.
    // Photo colours are lifted so that they look like the photo again under the scene's lights.
    recolour(p, dark) { hot.set(p.hot); p = { ...p, solid: hexMix(p.api, p.data, dark * .8), ...cast(p, dark) }; lid.set(p.skin); lash.set(p.hair); for (const d of data) for (let i = 0; i < N; i++) { const r = d.role[i]; tone.set(r[0] === '#' ? r : p[r]); if (r[0] === '#') { if (tone.r + tone.g + tone.b < .12) tone.lerp(lift, .06 * dark); tone.multiplyScalar(mix(1.25, 1.6, dark)); } d.c[i * 3] = tone.r; d.c[i * 3 + 1] = tone.g; d.c[i * 3 + 2] = tone.b; } },
    // form: 0..last, whole numbers are finished objects. side(n): how far form n sits from the camera's centre. right: the camera's right.
    // arrive: 0-1, the bricks flying in to build the object: when the page opens, and on phones when an object comes into view.
    // since: when the globe began to form, so that it starts with India in view.
    // turn: extra turn for all. light: four 0-1 values, the parts to light. t: time.
    update(form, { side, right, turn, light, t: time, dt, arrive, since }) {
      const end = forms.length - 2; bricks.visible = true;
      const n = Math.min(end, Math.floor(form)), t = form - n, A = data[n], B = data[n + 1], near = t < .5 ? A : B;
      const sa = side(n), sb = side(n + 1), dir = Math.sign(sb - sa);
      for (let g = 0; g < 4; g++) glow[g] = mix(glow[g], light[g], dt ? Math.min(1, dt * 8) : 1);
      const yaw = m => { const f = FORMS[m]; return f.spin ? (f.face || 0) + (f.face ? time - since : time) * f.spin : f.still ? 0 : f.turn + turn + Math.sin(time * .45 + m) * .14; };
      const ya = yaw(n), yb = yaw(n + 1), trig = [Math.cos(ya), Math.sin(ya), Math.cos(yb), Math.sin(yb)], joints = [n, n + 1].map(m => (FORMS[m].joints || []).map(q => { const a = q.at(time); return Array.isArray(a) ? [q.p, q.axis, a, q.from, q.to] : [q.p, q.axis, a, Math.cos(a), Math.sin(a)]; }));
      // Where a brick stands in a finished form: its joint first, then the turn of the whole object. q: x, y, z, tilt about x, tilt about z, turn.
      const stand = (q, D, i, J, c, s) => {
        // On an orbit it faces the front, whichever way the whole object turns.
        let x = D.p[i * 3], y = D.p[i * 3 + 1], z = D.p[i * 3 + 2]; q[3] = q[4] = q[5] = 0; const w = J[D.j[i]];
        if (w) { const [p, axis, a, C, S] = w; if (axis === 'up') y += a; else if (axis === 'shift') { x += a[0]; y += a[1]; z += a[2]; } else if (axis === 'orbit') { const h = x; x = h * c - z * s + a[0]; y += a[1]; z = z * c + h * s + a[2] + .3; q[5] = Math.atan2(-s, c); }
        else if (axis === 'bend') {
          const k = C === undefined ? 1 : smooth(C, S, y), ax = a[0] * k, ay = a[1] * k, az = a[2] * k; let X = x - p[0], Y = y - p[1], Z = z - p[2], h = X;
          X = X * Math.cos(az) - Y * Math.sin(az); Y = h * Math.sin(az) + Y * Math.cos(az); h = Y; Y = Y * Math.cos(ax) - Z * Math.sin(ax); Z = h * Math.sin(ax) + Z * Math.cos(ax); h = X; X = X * Math.cos(ay) + Z * Math.sin(ay); Z = Z * Math.cos(ay) - h * Math.sin(ay);
          x = p[0] + X; y = p[1] + Y; z = p[2] + Z; q[3] = ax; q[4] = az; q[5] = ay;
        } else { const X = x - p[0], Y = y - p[1], Z = z - p[2]; if (axis === 'z') { x = p[0] + X * C - Y * S; y = p[1] + X * S + Y * C; q[4] = a; } else if (axis === 'x') { y = p[1] + Y * C - Z * S; z = p[2] + Y * S + Z * C; q[3] = a; } else { x = p[0] + X * C + Z * S; z = p[2] + Z * C - X * S; q[5] = a; } } }
        q[0] = x * c + z * s; q[1] = y; q[2] = z * c - x * s;
      };
      const shut = n ? 0 : blink(time) * 3;
      for (let i = 0; i < N; i++) {
        const j = i * 3; stand(qa, A, i, joints[0], trig[0], trig[1]); if (t) stand(qb, B, i, joints[1], trig[2], trig[3]);
        // A spare brick that is hidden at both ends costs nothing.
        if (!A.s[i] && (!t || !B.s[i])) { M4.fill(0, i * 16, i * 16 + 15); continue; }
        // Bricks nearest the far side leave first, so the object unravels into a ribbon. Changing on the spot, it unravels from the top.
        const wait = clamp(.5 - (dir ? dir * qa[0] / 6 : qa[1] / 5.5)) * .3 + luck[i] * .16, u = smooth(wait, wait + .54, t), fly = Math.sin(Math.PI * u), a = lane[i] * .35 + u * 7.5 + qa[1] * .5, off = mix(sa, sb, u), pull = dir ? .55 : .25, reach = wide[i] * fly * (dir ? 1 : .8);
        const x = mix(qa[0], qb[0], u) + (dir ? 0 : Math.cos(a) * reach), y = mix(qa[1], qb[1], u) * (1 - fly * pull) + Math.sin(a) * reach * (dir ? 1 : .4), z = mix(qa[2], qb[2], u) * (1 - fly * .5) + (dir ? Math.cos(a) : Math.sin(a)) * reach;
        let grow = 1, px = 0, py = 0, pz = 0;
        if (arrive < 1) { const w = smooth(luck[i] * .35 + (y + 2.5) * .05, luck[i] * .35 + (y + 2.5) * .05 + .4, arrive), r = 1 - w; px += Math.cos(lane[i]) * wide[i] * 4 * r; py += (Math.sin(lane[i]) * wide[i] * 2 - 1.5) * r; pz += Math.sin(lane[i] * 3) * 4 * r; grow *= w;
        }
        o.position.set(x + px + right.x * off, y + py, z + pz + right.z * off);
        o.rotation.set(fly * (lane[i] - 3) + mix(A.x[i] + qa[3], B.x[i] + qb[3], u), mix(A.t[i] + ya + qa[5], B.t[i] + yb + qb[5], u), fly * wide[i] * 2.4 + mix(qa[4], qb[4], u), 'YXZ');
        o.scale.setScalar(Math.max(.0001, mix(A.s[i], B.s[i], u) * grow * (1 - fly * .12)));
        o.updateMatrix(); o.matrix.toArray(M4, i * 16);
        const g = near.g[i], pulse = near.ph[i] < 0 ? 0 : smooth(.72, 1, (((near.ph[i] - time * .55) % 1) + 1) % 1), lit = Math.max(g < 0 ? 0 : glow[g], pulse) * (1 - fly);
        C3[j] = mix(mix(A.c[j], B.c[j], u), hot.r, lit); C3[j + 1] = mix(mix(A.c[j + 1], B.c[j + 1], u), hot.g, lit); C3[j + 2] = mix(mix(A.c[j + 2], B.c[j + 2], u), hot.b, lit);
        // The dark lash moves down row by row, with skin above it, and rests on the fourth row.
        if (shut && A.eye[i] >= 0) { const row = A.eye[i], dark = row % 4 ? clamp(shut - row + 1) * (1 - u) : 0, skin = clamp(row > 3 ? shut - 2 : shut - row) * (1 - u); C3[j] = mix(mix(C3[j], lash.r, dark), lid.r, skin); C3[j + 1] = mix(mix(C3[j + 1], lash.g, dark), lid.g, skin); C3[j + 2] = mix(mix(C3[j + 2], lash.b, dark), lid.b, skin); }
      }
      bricks.instanceMatrix.needsUpdate = bricks.instanceColor.needsUpdate = true;
    }
  };
}
