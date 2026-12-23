const STOPS = [['top', 'Top'], ['about', 'About'], ['work', 'Work'], ['technologies', 'Technologies'], ['projects', 'Projects'], ['education', 'Education'], ['contact', 'Contact']];

/** The dots at the side, one per section. On phones it is a progress line. The 3D world moves its marker (see scene/world.js). */
export default function Gauge() {
  return (
    <nav className="gauge" aria-label="Sections">
      {STOPS.map(([id, name]) => <a key={id} href={`#${id}`} aria-label={name}><span>{name}</span></a>)}
      <i />
    </nav>
  );
}
