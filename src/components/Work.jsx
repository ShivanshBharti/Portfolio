import { content } from '../content/content';
import { Count, Figure, Head, Leaving, Panel, Reveal } from './Reveal';

/** The companies stand left and right in turn. */
export default function Work() {
  return (
    <section id="work" className="duo" tabIndex={-1} data-ground="1">
      <div className="in">
        <Head>Work</Head>
        {content.experience.map(({ company, role, start, end, place, points }, i) => (
          <article key={company} className={i % 2 ? 'job r' : 'job'}>
            <Figure />
            <Reveal as="h3">{company}</Reveal>
            <Reveal as="p" className="when">{role}<br />{start} – {end || 'Present'}, {place}</Reveal>
            {points.map(({ title, stat, text }) => (
              <Leaving key={title} className="pt" data-key="">
                <Panel>{stat && <Count>{stat}</Count>}<h4>{title}</h4><p>{text}</p></Panel>
              </Leaving>
            ))}
          </article>
        ))}
      </div>
    </section>
  );
}
