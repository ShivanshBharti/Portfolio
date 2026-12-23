import { content } from '../content/content';
import { QUICK } from '../lib/motion';
import { Figure, Head, Item, Leaving, Panel } from './Reveal';

const TIERS = ['Interface', 'API', 'Data, AI and delivery'];

/** Pointing at a skill, or a row of the full list, lights its part of the 3D object. */
export default function Technologies({ tell }) {
  const point = (i) => ({ onPointerEnter: () => tell('pointAtSkill', i), onFocus: () => tell('pointAtSkill', i), onClick: () => tell('pointAtSkill', i), onPointerLeave: () => tell('pointAtSkill', -1), onBlur: () => tell('pointAtSkill', -1) });
  return (
    <section id="technologies" tabIndex={-1} data-ground="2">
      <div className="in">
        <Head>Technologies</Head>
        {TIERS.map((tier, t) => (
          <Leaving key={tier} className="tier" data-key="">
            <Figure />
            <Panel>
              <h3>{tier}</h3>
              <div className="words">
                {content.skills.slice(t * 4, t * 4 + 4).map((skill, i) => <Item as="button" key={skill} type="button" whileHover={{ x: 8, transition: QUICK }} {...point(t * 4 + i)}>{skill}</Item>)}
              </div>
            </Panel>
          </Leaving>
        ))}
        <Leaving className="tier" data-key="">
          <Figure />
          <Panel>
            <h3>Full skill list</h3>
            <dl>
              {content.skillGroups.map(({ name, skills }, i) => (
                <Item as="div" key={name} onPointerEnter={() => tell('pointAtGroup', i)} onPointerLeave={() => tell('pointAtGroup', -1)}><dt>{name}</dt><dd>{skills}</dd></Item>
              ))}
            </dl>
          </Panel>
        </Leaving>
      </div>
    </section>
  );
}
