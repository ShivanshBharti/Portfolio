import { motion, useReducedMotion } from 'motion/react';
import { content } from '../content/content';
import { QUICK, SPRING } from '../lib/motion';
import { Figure, Rising } from './Reveal';

export default function Hero() {
  const { role, place, headline } = content.profile, still = useReducedMotion();
  const enter = (i) => ({ initial: still ? false : { opacity: 0, y: 26 }, animate: { opacity: 1, y: 0, transition: { ...SPRING, delay: 0.55 + i * 0.1 } } });
  return (
    <section id="top" tabIndex={-1} data-ground="0" data-key="">
      <div className="in">
        <Figure />
        <h1><Rising now text="Hi, I'm Shivansh" /></h1>
        <motion.p className="role" {...enter(0)}><span>{role},</span> <span>{place}</span></motion.p>
        <motion.p className="line" {...enter(1)}>{headline}</motion.p>
        <motion.a className="go" href="#about" {...enter(2)} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.96 }} transition={QUICK}>Follow the request</motion.a>
      </div>
    </section>
  );
}
