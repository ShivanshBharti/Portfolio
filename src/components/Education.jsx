import { content } from '../content/content';
import { Figure, Head, Item, Panel } from './Reveal';

export default function Education() {
  const { school, degree, dates, grade } = content.education;
  return (
    <section id="education" className="flip" tabIndex={-1} data-ground="3">
      <div className="in edu" data-key="">
        <Head>Education</Head>
        <Figure />
        <Panel><h3>{school}</h3><p>{degree}<br />{dates}<br />{grade}</p></Panel>
        <Panel>
          <h3>Certifications</h3>
          <ul className="certs">{content.certificates.map(([name, by]) => <Item key={name}><b>{name}</b><br />{by}</Item>)}</ul>
        </Panel>
      </div>
    </section>
  );
}
