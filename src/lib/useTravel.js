import { useEffect } from 'react';
import { animate } from 'motion';
import { clamp, mix } from './math';

/** Links to a section glide there. The visitor's own scrolling always wins. */
export function useTravel() {
  useEffect(() => {
    let trip = null;
    const off = new AbortController(), stop = () => { trip?.stop(); trip = null; };
    for (const type of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(type, stop, { passive: true, signal: off.signal });

    addEventListener('click', (event) => {
      const link = event.target.closest?.('a[href^="#"]'), to = link && document.getElementById(link.hash.slice(1));
      if (!to || event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      stop();
      to.focus({ preventScroll: true });
      const from = scrollY, html = document.documentElement, room = html.scrollHeight - innerHeight;
      const end = clamp(from + to.getBoundingClientRect().top - (parseFloat(getComputedStyle(html).scrollPaddingTop) || 0), 0, room);
      const step = (k) => scrollTo({ top: mix(from, end, k), behavior: 'instant' });
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) step(1);
      else trip = animate(0, 1, { duration: clamp(Math.abs(end - from) / 3200, 0.7, 1.7), ease: [0.65, 0, 0.2, 1], onUpdate: step });
      if (link.hash !== location.hash) history.pushState(null, '', link.hash);
    }, { signal: off.signal });

    // A link to a section from another page: the section only exists now.
    if (location.hash && !scrollY) document.getElementById(location.hash.slice(1))?.scrollIntoView();
    return () => { stop(); off.abort(); };
  }, []);
}
