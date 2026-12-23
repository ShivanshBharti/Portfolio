import { useState } from 'react';
import { motion } from 'motion/react';
import { content } from '../content/content';
import { QUICK } from '../lib/motion';
import { Figure, Head, Panel } from './Reveal';

/** tell: sends a message to the 3D world (see App.jsx). */
export default function About({ tell }) {
  const [chosen, setChosen] = useState(0);
  const choose = (i) => { setChosen(i); tell('chooseService', i); };
  return (
    <section id="about" className="flip" tabIndex={-1} data-ground="0" data-key="">
      <div className="in">
        <Head>About</Head>
        <Figure />
        <Panel><p>{content.profile.bio}</p></Panel>
        <Panel className="serve">
          {content.services.map(({ name }, i) => (
            <motion.button key={name} type="button" aria-pressed={i === chosen} onClick={() => choose(i)} whileTap={{ scale: 0.96 }} transition={QUICK}>
              {i === chosen && <motion.i className="mark" layoutId="chosen-service" transition={{ type: 'spring', stiffness: 320, damping: 30 }} />}
              <span>{name}</span>
            </motion.button>
          ))}
        </Panel>
      </div>
    </section>
  );
}
