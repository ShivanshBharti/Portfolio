import { stagger } from 'motion/react';

export const OUT = [0.16, 1, 0.3, 1];
export const SPRING = { type: 'spring', stiffness: 170, damping: 24 };
export const QUICK = { type: 'spring', stiffness: 420, damping: 22 };
export const POP = { type: 'spring', stiffness: 480, damping: 14 };

/** A list whose items follow each other in. Give it to the parent, and ITEM to each child. */
export const LIST = { hidden: {}, shown: { transition: { delayChildren: stagger(0.045, { startDelay: 0.15 }) } } };
export const ITEM = { hidden: { opacity: 0, y: 16 }, shown: { opacity: 1, y: 0, transition: SPRING } };
