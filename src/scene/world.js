import * as THREE from 'three';
import { animate } from 'motion';
import { content } from '../content/content';
import { theme } from '../theme/theme';
import { clamp, hexMix, mix, smooth } from '../lib/math';
import { makeBlocks } from './bricks';
import { FORMS, LOOK, STACK } from './forms';
import { V, matte, mesh } from './mesh';

// The 3D world behind the page. It reads where the sections are on the screen, and moves the camera and the blocks to match.
// root: the page. stage: the renderer's shared values (see stage.js).
export function createWorld(root, stage) {
  const { canvas } = stage;
  const s = stage, scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, .1, 100);
  const W = 6, D = 4.4;
  const lite = innerWidth < 760;

  const sky = new THREE.HemisphereLight('#fff', '#aeb6c0', 1.6); scene.add(sky);
  // Materials are asked for by role, and recolour() fills them from the scheme.
  const roles = {}, tone = r => (roles[r] ||= matte('#888'));
  const key = new THREE.DirectionalLight('#fff6ec', 2); key.position.set(-5, 11, 7); scene.add(key, key.target);
  const fill = new THREE.DirectionalLight('#e6ecf2', .5); fill.position.set(8, 2, 5); scene.add(fill);
  if (!lite) { key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.normalBias = .04; Object.assign(key.shadow.camera, { left: -7, right: 7, top: 8, bottom: -8, near: 1, far: 30 }); }

  const dummy = new THREE.Object3D(), many = (geo, mat, n, put, parent) => { const m = new THREE.InstancedMesh(geo, mat, n); for (let i = 0; i < n; i++) { dummy.position.set(0, 0, 0); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1); put(dummy, i); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); } m.castShadow = m.receiveShadow = true; m.frustumCulled = false; parent.add(m); return m; };
  // Unseen boxes over the stack's three buttons, to find out which one was pressed.
  const buttons = [0, 1, 2].map(n => { const b = mesh(new THREE.BoxGeometry(.8, .4, .6), matte('#fff'), (3.5 + n * 5 - 14.5) * .2, STACK.y[0] + .2, 1.3, scene); b.visible = false; b.updateMatrixWorld(); return b; }); // unseen meshes are placed by hand, the renderer skips them

  // The request, its trail, and a small pool of extra requests.
  const cap = new THREE.BoxGeometry(.34, .34, .34), hot = matte('#888');
  const req = mesh(cap, hot, 0, 5, 0, scene); req.castShadow = false;
  const TRAIL = 6, trail = Array.from({ length: TRAIL }, () => V(0, 6, 0)), tail = many(new THREE.BoxGeometry(.22, .22, .22), hot, TRAIL, () => {}, scene); tail.castShadow = false;
  const spare = new THREE.Group(); scene.add(spare); const extras = Array.from({ length: 6 }, () => { const m = mesh(cap, hot, 0, 0, 0, spare); m.scale.setScalar(.75); m.visible = m.castShadow = false; m.userData.k = 2; return m; });
  const fire = (up, x = 0, z = 1.2) => { const m = extras.find(e => e.userData.k > 1); if (m && !s.reduced) { Object.assign(m.userData, { k: 0, up }); m.position.set(x, 0, z); m.visible = true; } };

  // The paper plane and the dashes behind it. The orbit runs diagonally: AX and AY are its two directions.
  const orbit = new THREE.Group(), plane = new THREE.Group(), WAKE = 24, AX = V(.79, .61, 0), AY = V(.2, -.26, .945).normalize(), up = V(), fwd = V(), basis = new THREE.Matrix4(); scene.add(orbit); orbit.add(plane);
  const fold = (role, ...pts) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3)); g.computeVertexNormals(); const m = tone(role); m.side = THREE.DoubleSide; mesh(g, m, 0, 0, 0, plane); };
  const nose = [0, 0, .66], keel = [0, -.24, -.4];
  fold('sheet', nose, [-.46, .1, -.44], [-.06, .02, -.44], nose, [.06, .02, -.44], [.46, .1, -.44]); fold('crease', nose, [-.06, .02, -.44], keel, nose, keel, [.06, .02, -.44]);
  const wake = many(new THREE.BoxGeometry(.075, .075, .16), tone('req'), WAKE, () => {}, orbit); wake.castShadow = false;
  let angle = 2.2, boost = 0, since = 0;

  // One camera pose per [data-key] element. x: where the stack sits, as a share of the width.
  // The object changes sides from section to section, and from item to item in Work and Projects, always opposite the words (.flip and .r in the CSS).
  // form: which object the blocks build (see FORMS in forms.js). 1 is the stack itself.
  // title: 1 when the words are on the right, so that the section's title moves over the item it belongs to.
  // turn: how far the blocks' object is turned on top of its own angle.
  const pose = (az, el, dist, y, x, more) => ({ az, el, dist, y, x, rx: 0, ry: 3.2, rz: 0, title: +(x < 0), form: 0, turn: 0, ...more });
  const JOBS = content.experience.map(e => e.points.length), STAND = [0, 17, 14.5, 0];
  const POSES = [
    pose(0, 4, 13.4, 0, .235), pose(-34, 17, 23, -.1, -.22, { rx: -3.7, ry: 3.2, rz: 2.6, form: 1 }),
    ...JOBS.flatMap((n, job) => Array.from({ length: n }, (_, i) => pose(...STAND, job % 2 ? -.25 : .25, { form: 2 + job, turn: (.5 - i / (n - 1)) * (job ? -.7 : .9) }))),
    ...Array.from({ length: content.skills.length / 4 + 1 }, (_, i) => pose(...STAND, .212, { form: 4 + i })),
    ...[...content.projects, content.education].map((_, i) => pose(...STAND, i % 2 ? -.25 : i ? .25 : .23, { form: 8 + i })),
    pose(...STAND, .215, { form: FORMS.length - 1 })];
  const SIDE = FORMS.map((_, n) => POSES.find(p => p.form === n).x), blocks = makeBlocks(scene), right = V(), light = [0, 0, 0, 0];
  function recolour(p, dark) {
    for (const r in roles) roles[r].color.set(p[r] || (r === 'sheet' ? hexMix(p.req, '#ffffff', .15) : p.b1));
    for (const r of ['sheet', 'crease']) roles[r].emissive.copy(roles[r].color).multiplyScalar(.42); // paper lets light through
    blocks.recolour(p, dark);
    hot.color.set(p.req); sky.intensity = mix(1.6, 1.15, dark); key.intensity = mix(2, 1.6, dark); s.dirty = true;
  }
  const keys = [...root.querySelectorAll('[data-key]')], now = { ...POSES[0] }, speed = Object.fromEntries(Object.keys(now).map(p => [p, 0]));
  // On load the bricks fly in and build the character.
  let arrive = s.reduced ? 1 : 0; const touch = matchMedia('(hover: none)').matches;
  const entrance = s.reduced ? null : animate(0, 1, { duration: 2.2, ease: 'easeOut', delay: .2, onUpdate: v => { arrive = v; } });
  // For each pose, the last panel before the next one's words, and where those words begin.
  const panels = [...root.querySelectorAll('.panel')], gaps = keys.map((_, i) => { const q = keys[i + 1]; if (!q) return null; const part = q.closest('section'), job = q.closest('.job'), to = part === q || part.querySelector('[data-key]') === q ? part.querySelector('.head') || q : job?.querySelector('[data-key]') === q ? job : q; const from = panels.findLast(p => !q.contains(p) && p.compareDocumentPosition(q) & 4); return [from || root.querySelector('#top .in'), to]; });
  const serve = [...root.querySelectorAll('.serve button')], leads = root.querySelector('.leads');
  let service = 0, lit = -1, row = -1; // what the visitor chose or points at, set through the methods at the end
  const heads = [...root.querySelectorAll('.head')], bare = [...heads, root.querySelector('#top .in')];
  // The titles that change sides: the first and last pose of their section, and something on the right to line up with.
  const movers = new Map([...root.querySelectorAll('.duo')].map(el => { const own = keys.flatMap((q, n) => el.contains(q) ? [n] : []); return [el.querySelector('.head'), { lo: own[0], hi: own.at(-1), across: el.querySelector('.r') }]; }));
  let active = -1, ground = '', reached = 0;
  // On phones every part has a picture of its own above its words (Figure in Reveal.jsx). key: the pose it shows. since: when it came into view and began to build.
  const figures = [...root.querySelectorAll('.figure')].map(el => {
    const own = keys.indexOf(el.closest('[data-key]')), key = own >= 0 ? own : keys.findIndex(q => el.compareDocumentPosition(q) & 4);
    return { el, canvas: el.firstElementChild, key, since: null };
  });
  // Pressing the stack's own buttons.
  const ray = new THREE.Raycaster(), press = e => {
    if (e.target.closest('a,button,input,textarea,summary,label,nav')) return;
    const f = s.narrow && figures.find(f => f.el.contains(e.target)); if (f) aim(f, 0);
    if ((s.narrow && !f) || Math.abs(now.form - 1) > .1) return;
    camera.updateMatrixWorld(); const r = (f ? f.el : canvas).getBoundingClientRect(); ray.setFromCamera({ x: (e.clientX - r.left) / r.width * 2 - 1, y: 1 - (e.clientY - r.top) / r.height * 2 }, camera);
    const hit = ray.intersectObjects(buttons)[0]; if (hit) { STACK.press[buttons.indexOf(hit.object)] = 1; fire(false, hit.object.position.x, 1.25); s.dirty = true; }
  };
  addEventListener('click', press);

  const gauge = root.querySelector('.gauge'), stops = [...gauge.querySelectorAll('a')], pin = gauge.querySelector('i'), spots = stops.map(a => document.getElementById(a.hash.slice(1)));
  const grounds = [...root.querySelectorAll('[data-ground]')], tmp = V();
  const toScreen = (x, y, z) => { tmp.set(x, y, z).project(camera); return [(tmp.x + 1) / 2 * s.w, (1 - tmp.y) / 2 * s.h]; };

  function update(dt) {
    // Where are we between two keyed elements?
    const mid = innerHeight * .52;
    let i = 0, k = 0, prev = null;
    for (let n = 0; n < keys.length; n++) {
      const r = keys[n].getBoundingClientRect(), c = r.top + Math.min(r.height / 2, innerHeight * .6);
      if (c <= mid) { i = n; prev = c; } else { k = prev === null ? 0 : (mid - prev) / (c - prev); break; }
    }
    reached = i;
    if (s.narrow) return page(mid);
    const a = POSES[i], b = POSES[Math.min(i + 1, POSES.length - 1)];
    // When the stack changes sides it leaves early, so it is out of the way before the next words arrive.
    // Between two objects on opposite sides the crossing follows the open gap in the words, so the blocks fly through clear space.
    if (a.form !== b.form && a.x * b.x < 0) { const [p, q] = gaps[i], g = (p.getBoundingClientRect().bottom + q.getBoundingClientRect().top) / 2; const from = Math.min(innerHeight * .84, i ? 1e9 : g + scrollY - 8); k = clamp((from - g) / (innerHeight * .64)); if (s.reduced) k = Math.round(k); }
    else k = s.reduced ? Math.round(k) : a.form !== b.form ? smooth(.28, .72, k) : a.x * b.x < 0 ? smooth(.08, .6, k) : smooth(.22, .85, k);
    // A spring carries the camera and the layers from pose to pose, so they settle instead of stopping.
    for (const p in now) { const to = mix(a[p], b[p], k); if (s.reduced) { now[p] = to; speed[p] = 0; } else { speed[p] += ((to - now[p]) * 46 - speed[p] * 11.5) * dt; now[p] += speed[p] * dt; } }
    const at = i + k, near = Math.round(at);

    if (near !== active) { keys[active]?.removeAttribute('data-on'); keys[near].setAttribute('data-on', ''); active = near; }
    dress(dt, near, s.w, s.h, arrive);
    const onRight = el => { const m = movers.get(el); return m ? (i < m.lo ? POSES[m.lo].title : i >= m.hi ? POSES[m.hi].title : now.title) > .5 : !!el.closest('.flip'); };
    for (const [el, m] of movers) el.style.transform = onRight(el) ? `translateX(${m.across.offsetLeft}px)` : '';
    // Bare words show only while the stack is on the other side, so it never passes through them. (Panels have their own ground.)
    for (const el of bare) { el.style.opacity = smooth(.02, .16, onRight(el) ? -now.x : now.x); }
    // A topic only needs the ground behind it once it has stopped at the top and panels pass under it.
    for (const h of heads) h.toggleAttribute('data-stuck', h.getBoundingClientRect().top <= 1.5);

    // Leader lines from the chosen service to the layers it covers.
    const ra = serve[service].getBoundingClientRect(), vis = (1 - smooth(.25, .5, Math.abs(at - 1))) * smooth(innerHeight, innerHeight - 90, ra.bottom);
    leads.style.opacity = vis;
    if (vis) { const x = ra.left - 22, y = ra.top + ra.height / 2; leads.innerHTML = content.services[service].layers.map(l => { const [u, v] = toScreen(W / 2 + .06, STACK.y[l], D / 2 - .4), m = Math.min(x - 14, u + 60); return u > x - 16 ? '' : `<path fill="none" d="M${x} ${y}H${x - 14}L${m} ${v}H${u}"/><circle cx="${u}" cy="${v}" r="5"/>`; }).join(''); }

    page(mid);
  }

  // Sets the camera, the lights and everything in the scene for the pose in `now`, in a picture of w by h.
  // near: the pose it is closest to. built: 0-1, how far the object has been built. phone: the picture stands alone in the middle. begun: when it began to build.
  function dress(dt, near, w, h, built, phone = false, begun = null) {
    key.position.set(-5, 11 + now.y, 7); key.target.position.y = now.y;
    const az = THREE.MathUtils.degToRad(now.az + s.px * 4), el = THREE.MathUtils.degToRad(now.el - s.py * 3), far = now.dist * (phone ? (now.form === FORMS.length - 2 ? .74 : .96) * Math.max(1, 1.25 * h / w) : Math.max(1, 1.8 / (w / h)) * (1 + Math.max(0, 1100 - w) / 1000)); // smaller windows step back, so the objects stay clear of the words. The graduation cap is flat, so on phones it is seen from closer
    camera.position.set(Math.sin(az) * Math.cos(el) * far, now.y + Math.sin(el) * far, Math.cos(az) * Math.cos(el) * far); camera.lookAt(0, now.y, 0);
    // The request and its trail belong to the stack in About. The blocks fly in front of the words.
    const last = FORMS.length - 1, whole = 1 - smooth(.07, .24, Math.abs(now.form - 1)), wide = 2 * Math.tan(Math.PI / 12) * far * w / h * (phone ? 0 : 1);
    req.scale.setScalar(Math.max(.001, whole)); tail.visible = spare.visible = whole > .5; right.set(Math.cos(az), 0, -Math.sin(az));
    // In About, the chosen service lights the layers it covers. A pointed-at technology lights its part of the object. At Invento, each point lights the part of the robot it is about.
    const word = lit >= 0 && Math.round(now.form) === 4 + (lit >> 2) ? lit % 4 : -1, job = near - 2 - JOBS[0], body = job >= 0 && job < JOBS[1] ? job : -1;
    for (let g = 0; g < 4; g++) light[g] = g === word ? 1 : g === body || (Math.round(now.form) === 7 && content.skillGroups[row]?.lights.includes(g)) ? .5 : near === 1 && content.services[service].layers.includes(g) ? .8 : 0;
    // The plane circles the Earth on a tilted orbit, nose first, leaning so that its wings show. It speeds up when a message is sent.
    if (!phone && now.form < last - .6) { since = s.t; angle = -.6; } // the plane comes round from behind as the globe closes
    const shown = smooth(last - .3, last - .03, now.form) * smooth(.7, 1, built); orbit.visible = shown > .01;
    if (orbit.visible) {
      orbit.position.copy(right).multiplyScalar((SIDE[last] - now.x) * wide); angle = s.reduced ? 1 : angle + dt * (.75 + boost); boost *= Math.exp(-dt * 1.1);
      const on = (q, out) => out.copy(AX).multiplyScalar(Math.cos(q)).addScaledVector(AY, Math.sin(q)).multiplyScalar(2.55);
      on(angle, plane.position); up.copy(plane.position).normalize().addScaledVector(camera.up, .5).add(tmp.set(right.z * -.75, 0, right.x * .75)); fwd.copy(AX).multiplyScalar(-Math.sin(angle)).addScaledVector(AY, Math.cos(angle)); plane.quaternion.setFromRotationMatrix(basis.makeBasis(tmp.crossVectors(up, fwd).normalize(), up.crossVectors(fwd, tmp), fwd)); plane.rotateZ(Math.sin(s.t * 1.6) * .16); plane.scale.setScalar(shown * 1.5);
      for (let n = 0; n < WAKE; n++) { on(angle - .42 - n * .1, dummy.position); dummy.quaternion.copy(plane.quaternion); dummy.scale.setScalar(Math.max(.001, shown * (1 - n / WAKE))); dummy.updateMatrix(); wake.setMatrixAt(n, dummy.matrix); } wake.instanceMatrix.needsUpdate = true;
    }
    // The character looks at the pointer: the distance from its face, eased off towards the edges of the window.
    const follow = s.moved && !touch && !s.reduced; LOOK.x = follow ? Math.tanh((s.px - 2 * now.x * (phone ? 0 : 1)) * 1.5) : 0; LOOK.y = follow ? Math.tanh((s.py - .15) * 1.5) : 0;
    blocks.update(clamp(now.form, 0, last), { side: n => (SIDE[n] - now.x) * wide, right, turn: now.turn, light, t: s.t, dt: s.reduced || phone ? 0 : dt, arrive: built, since: begun ?? since });
    camera.aspect = w / h; camera.setViewOffset(w, h, phone ? 0 : -now.x * w, 0, w, h);
    for (let n = 0; n < 3; n++) STACK.press[n] *= Math.exp(-dt * 7);
    req.position.set(now.rx, now.ry + Math.sin(s.t * 1.6) * .08, now.rz);
    trail[0].lerp(tmp.copy(req.position).setY(req.position.y + .36), 1); for (let n = 1; n < TRAIL; n++) trail[n].lerp(tmp.copy(trail[n - 1]).setY(trail[n - 1].y + .25), s.reduced ? 1 : Math.min(1, dt * 22));
    for (let n = 0; n < TRAIL; n++) { dummy.position.copy(trail[n]); dummy.scale.setScalar(1 - n / TRAIL); dummy.updateMatrix(); tail.setMatrixAt(n, dummy.matrix); } tail.instanceMatrix.needsUpdate = true;
    for (const m of extras) if (m.visible) { const u = m.userData; u.k += dt * .75; const p = smooth(0, 1, u.k); m.position.y = u.up ? mix(STACK.y[2] - 1, STACK.y[0] + 2.5, p) : mix(STACK.y[0] + .6, STACK.y[2] - .2, p); if (u.k > 1) m.visible = false; }

  }

  // Points the scene at the picture of one part, for phones. The object turns a little as it passes up the screen.
  function aim(f, dt) {
    const pose = POSES[f.key], r = f.el.getBoundingClientRect(), pass = s.reduced ? 0 : clamp((r.top + r.height / 2) / innerHeight, -.2, 1.2) - .5;
    Object.assign(now, pose, { x: 0, turn: pass * (pose.form ? 1.1 : .3) });
    if (f.since === null && r.top < innerHeight - r.height * .25) f.since = s.t;
    const built = s.reduced ? 1 : f.since === null ? 0 : 1 - (1 - clamp((s.t - f.since) / 1.7)) ** 2;
    dress(dt, POSES[reached].form === pose.form ? reached : f.key, r.width, r.height, built, true, f.since ?? s.t);
  }

  // What does not depend on the 3D object. mid: the height on the screen where a section counts as reached.
  function page(mid) {
    // The section dots.
    let on = 0; spots.forEach((el, n) => { if (el.getBoundingClientRect().top < mid) on = n; });
    stops.forEach((a, n) => n === on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    const top = spots[on].getBoundingClientRect().top, next = spots[on + 1]?.getBoundingClientRect().top ?? top + innerHeight, f = clamp((mid - top) / (next - top));
    pin.style.transform = `translateY(${(on + (on < spots.length - 1 ? f : 0)) * 44}px)`; gauge.style.setProperty('--at', s.scroll);
    // One ground for the whole page: it blends into the next section's colour as that section comes up.
    const { palette } = theme, hi = innerHeight * (s.narrow ? .98 : .85), lo = innerHeight * (s.narrow ? .5 : .3); let c = palette.g[0];
    for (const el of grounds) { const f = smooth(hi, lo, el.getBoundingClientRect().top); if (f > 0) c = hexMix(c, palette.g[el.dataset.ground], f); }
    if (c !== ground) document.documentElement.style.setProperty('--now', ground = c);
  }

  const redraw = () => { s.dirty = true; }, unpaint = theme.onPaint(recolour);
  return {
    scene, camera, update, figures, aim,
    dispose() { unpaint(); entrance?.stop(); removeEventListener('click', press); document.documentElement.style.removeProperty('--now'); },
    // What the page tells the world.
    chooseService(i) { if (i !== service) fire(false, -1.2 + Math.random() * 2.4); service = i; redraw(); },
    pointAtSkill(i) { lit = i; redraw(); },
    pointAtGroup(i) { row = i; redraw(); },
    messageSent() { boost = 6; redraw(); },
  };
}
