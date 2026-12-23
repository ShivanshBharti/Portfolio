const ICONS = {
  news: 'M-46-52h92v104h-92zM-28-30h56M-28-6h56M-28 14h56M-28 34h30',
  pie: 'M-6-46A50 50 0 1 0 46 8H-6zM12-56A48 48 0 0 1 58-10H12z',
  order: 'M-52 50V10M-16 50V-10M20 50V-26M56 50V-50M-56-8L10-52M10-52l-26 2M10-52l-6 25',
  video: 'M-58-36H22V36H-58zM22-10L58-32V32L22 10z',
  filter: 'M-54-46H54L12 6V52L-12 38V6z',
  grid: 'M-50-50h100v100h-100zM-50-17H50M-50 17H50M-17-50V50M17-50V50',
};

/** A project's steps as a picture, in the colours of the current theme. steps: [[icon, label], ...] */
export default function Diagram({ steps, label }) {
  const cell = 1200 / steps.length;
  return (
    <svg className="diagram" viewBox="0 0 1200 675" role="img" aria-label={label}>
      {steps.map(([icon, name], i) => {
        const x = cell * (i + 0.5), last = i === steps.length - 1;
        return (
          <g key={name}>
            <rect x={x - 125} y="185" width="250" height="250" rx="26" className={last ? 'hot' : 'box'} />
            <path className="icon" transform={`translate(${x} 310) scale(1.25)`} d={ICONS[icon]} />
            <text x={x} y="510">{name}</text>
            {!last && <path className="arrow" d={`M${x + 145} 310H${x + cell - 150}m-26-22l26 22l-26 22`} />}
          </g>
        );
      })}
    </svg>
  );
}
