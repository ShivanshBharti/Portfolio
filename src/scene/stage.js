import * as THREE from 'three';
import { createWorld } from './world';

/**
 * Starts the 3D scene on a canvas and keeps it drawing. Throws when the browser has no WebGL.
 * The returned object holds the values the world reads, and `destroy` stops everything.
 */
export function startStage(canvas, root) {
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = THREE.PCFSoftShadowMap;

  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const stage = {
    canvas, world: null,
    // px, py: the pointer in -1..1, eased towards tx, ty. scroll: 0..1 down the page. t: seconds. narrow: the phone layout.
    px: 0, py: 0, tx: 0, ty: 0, moved: false, scroll: 0, w: 1, h: 1, narrow: false, t: 0,
    // With reduced motion the scene stands still, and is drawn only when something changed (dirty).
    reduced: still.matches, dirty: true, paused: false,
    frame(dt) {
      const k = this.reduced ? 1 : 1 - Math.exp(-dt * 5);
      this.px += (this.tx - this.px) * k;
      this.py += (this.ty - this.py) * k;
      if (!this.reduced) this.t += dt;
      this.scroll = Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight));
      this.world.update(dt);
      gl.render(this.world.scene, this.world.camera);
    },
    destroy,
  };

  const size = () => {
    stage.narrow = innerWidth < 760;
    stage.w = canvas.clientWidth || innerWidth;
    stage.h = canvas.clientHeight || innerHeight;
    gl.setPixelRatio(Math.min(devicePixelRatio, stage.narrow ? 1.25 : 1.75));
    gl.setSize(stage.w, stage.h, false);
    const { camera } = stage.world;
    camera.aspect = stage.w / stage.h;
    camera.updateProjectionMatrix();
    stage.dirty = true;
  };

  const off = new AbortController(), on = { passive: true, signal: off.signal };
  addEventListener('resize', size, on);
  addEventListener('scroll', () => { stage.dirty = true; }, on);
  addEventListener('pointermove', (e) => {
    stage.tx = (e.clientX / innerWidth) * 2 - 1;
    stage.ty = 1 - (e.clientY / innerHeight) * 2;
    stage.moved = stage.dirty = true;
  }, on);
  still.addEventListener('change', () => { stage.reduced = still.matches; stage.dirty = true; }, on);

  stage.world = createWorld(root, stage);
  size();

  let last = 0, id = requestAnimationFrame(function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!document.hidden && !stage.paused && (!stage.reduced || stage.dirty)) {
      stage.dirty = false;
      stage.frame(dt);
    }
    id = requestAnimationFrame(loop);
  });

  function destroy() {
    cancelAnimationFrame(id);
    off.abort();
    stage.world.dispose();
    stage.world.scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); o.dispose?.(); });
    gl.dispose();
  }
  return stage;
}
