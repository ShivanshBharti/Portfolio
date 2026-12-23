import { useEffect, useRef } from 'react';

/** The 3D scene behind the page. It loads after the words, and the page works without it. world: a ref that receives the 3D world. */
export default function Scene({ root, world }) {
  const canvas = useRef(null);
  useEffect(() => {
    let stage = null, gone = false;
    const page = root.current;
    import('../scene/stage')
      .then(({ startStage }) => {
        if (gone) return;
        // Every start gets a canvas of its own, because a closed WebGL canvas cannot be opened again.
        const el = canvas.current.appendChild(document.createElement('canvas'));
        try { stage = startStage(el, page); } catch (error) { el.remove(); throw error; }
        world.current = stage.world;
        if (import.meta.env.DEV) window.__stage = stage;
      })
      .catch((error) => { console.warn('The 3D scene is off:', error); page.classList.add('no3d'); });
    return () => { gone = true; stage?.destroy(); stage?.canvas.remove(); world.current = null; };
  }, [root, world]);
  return <div id="stage" ref={canvas} aria-hidden="true" />;
}
