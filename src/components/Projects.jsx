import { motion } from 'motion/react';
import { content } from '../content/content';
import { LIST, OUT, QUICK } from '../lib/motion';
import Diagram from './Diagram';
import { Figure, Head, Item, Leaving, Panel } from './Reveal';

const wipe = { hidden: { clipPath: 'inset(0% 100% 0% 0%)' }, shown: { clipPath: 'inset(0% 0% 0% 0%)', transition: { duration: 0.9, ease: OUT, delay: 0.1 } } };
const settle = { hidden: { scale: 1.16 }, shown: { scale: 1, transition: { duration: 1.2, ease: OUT, delay: 0.1 } } };

function Project({ name, description, tags, url, image, steps }) {
  return (
    <Panel>
      <motion.div className={image ? 'shot' : 'shot drawn'} variants={wipe}>
        <motion.div variants={settle}>
          {image ? <img src={image} width="1280" height="720" alt={`Home page of ${name}`} /> : <Diagram steps={steps} label={`Diagram of ${name}: ${steps.map((s) => s[1].toLowerCase()).join(', then ')}`} />}
        </motion.div>
      </motion.div>
      <h3>{name}</h3>
      <p>{description}</p>
      <motion.ul className="tags" variants={LIST}>{tags.map((tag) => <Item key={tag}>{tag}</Item>)}</motion.ul>
      {url && <><motion.a className="visit" href={url} whileHover={{ x: 8 }} transition={QUICK}>Visit {name}</motion.a><p className="note">The first load can take up to a minute.</p></>}
    </Panel>
  );
}

/** The projects stand left and right in turn. */
export default function Projects() {
  return (
    <section id="projects" className="duo" tabIndex={-1} data-ground="3">
      <div className="in">
        <Head>Projects</Head>
        {content.projects.map((project, i) => <Leaving as="article" key={project.slug} className={i % 2 ? 'proj r' : 'proj'} data-key=""><Figure /><Project {...project} /></Leaving>)}
      </div>
    </section>
  );
}
