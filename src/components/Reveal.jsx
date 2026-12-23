import { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ITEM, LIST, OUT, SPRING } from '../lib/motion';

const VARIANTS = {
  hidden: { opacity: 0, y: 56, scale: 0.97 },
  shown: { opacity: 1, y: 0, scale: 1, transition: { ...SPRING, opacity: { duration: 0.35 }, delayChildren: LIST.shown.transition.delayChildren } },
};

/** Springs in when it comes up from below. Items inside it follow. With reduced motion it is simply there. */
export function Reveal({ as = 'div', children, ...props }) {
  const still = useReducedMotion(), Tag = motion[as];
  const move = still ? { initial: false, animate: 'shown' } : { initial: 'hidden', whileInView: 'shown', viewport: { once: true, margin: '0px 0px -7% 0px' } };
  return <Tag variants={VARIANTS} {...move} {...props}>{children}</Tag>;
}

export const Panel = ({ className = '', ...props }) => <Reveal className={`panel ${className}`} {...props} />;

/** One item of a list inside a Reveal. */
export function Item({ as = 'li', ...props }) {
  const Tag = motion[as];
  return <Tag variants={ITEM} {...props} />;
}

/** Shrinks back and fades on the way out, just before it slides under the title of its section. */
export function Leaving({ as = 'div', children, ...props }) {
  const ref = useRef(null), still = useReducedMotion(), [line, setLine] = useState(100), Tag = motion[as];
  useEffect(() => {
    const head = ref.current.closest('section').querySelector('.head');
    const measure = () => setLine(getComputedStyle(head).position === 'sticky' ? head.offsetHeight : -200); // on phones the title scrolls away, and so do the words, without fading
    const watch = new ResizeObserver(measure);
    watch.observe(head);
    addEventListener('resize', measure);
    return () => { watch.disconnect(); removeEventListener('resize', measure); };
  }, []);
  const { scrollYProgress } = useScroll({ target: ref, offset: [`end ${line + 130}px`, `end ${line + 10}px`] });
  const opacity = useTransform(scrollYProgress, [0, 1], [1, 0]), scale = useTransform(scrollYProgress, [0, 1], [1, 0.93]);
  return <Tag ref={ref} style={still ? undefined : { opacity, scale }} {...props}>{children}</Tag>;
}

/** On phones: the place for the 3D object of a part, above its words. The scene draws it (see scene/world.js). Hidden on larger screens. */
export const Figure = () => <div className="figure" aria-hidden="true"><canvas /></div>;

/** Words that rise out of a line, one by one. */
export function Rising({ text, now }) {
  const still = useReducedMotion();
  return text.split(' ').map((word, i) => (
    <span key={i}>
      {i > 0 && ' '}
      <span className="mask">
        <motion.span
          variants={{ hidden: { y: '115%' }, shown: { y: '0%' } }}
          transition={{ duration: now ? 1 : 0.8, ease: OUT, delay: now ? 0.15 + i * 0.09 : 0 }}
          {...(still ? { initial: false, animate: 'shown' } : now ? { initial: 'hidden', animate: 'shown' } : {})}
        >{word}</motion.span>
      </span>
    </span>
  ));
}

/** The title of a section. It stays at the top while its content passes under it. */
export function Head({ children }) {
  const still = useReducedMotion();
  const move = still ? { initial: false, animate: 'shown' } : { initial: 'hidden', whileInView: 'shown', viewport: { once: true, margin: '0px 0px -8% 0px' } };
  return (
    <motion.header className="head" {...move}>
      <h2><Rising text={children} /></h2>
      <motion.i variants={{ hidden: { scaleX: 0 }, shown: { scaleX: 1 } }} transition={{ duration: 0.9, ease: OUT, delay: 0.12 }} />
    </motion.header>
  );
}

/** A large number that counts up once it is seen, such as "30%". */
export function Count({ children: text }) {
  const ref = useRef(null), seen = useInView(ref, { once: true, margin: '0px 0px -7% 0px' }), still = useReducedMotion();
  useEffect(() => {
    if (still || !seen) return;
    const el = ref.current;
    const run = animate(0, parseFloat(text), { duration: 1.1, ease: OUT, onUpdate: (v) => { el.textContent = text.replace(/[\d.]+/, Math.round(v)); }, onComplete: () => { el.textContent = text; } });
    return () => { run.stop(); el.textContent = text; };
  }, [seen, still, text]);
  return <span ref={ref} className="big" aria-hidden="true">{text}</span>;
}
