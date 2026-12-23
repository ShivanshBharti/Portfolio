import { motion } from 'motion/react';
import { content } from '../content/content';
import { POP, QUICK } from '../lib/motion';
import { toggleTheme, useThemeMode } from '../theme/theme';
import Icon from './Icon';

const pop = { whileHover: { y: -5, scale: 1.18 }, whileFocus: { y: -5, scale: 1.18 }, whileTap: { scale: 0.95, transition: QUICK }, transition: POP };

function SocialLink({ name, url }) {
  const address = url.startsWith('mailto:') ? url.slice(7) : null;
  return (
    <li>
      <motion.a href={url} aria-label={address ? `${name} ${address}` : name} {...pop}><Icon name={name} /></motion.a>
      <span aria-hidden="true">{address || name}</span>
    </li>
  );
}

function ThemeSwitch() {
  const next = useThemeMode() === 'dark' ? 'light' : 'dark';
  return (
    <li>
      <motion.button type="button" aria-label={`Switch to the ${next} theme`} onClick={toggleTheme} {...pop}><Icon name={next === 'dark' ? 'Moon' : 'Sun'} /></motion.button>
      <span aria-hidden="true">{next === 'dark' ? 'Dark theme' : 'Light theme'}</span>
    </li>
  );
}

export default function Header() {
  const { name, links } = content.profile;
  return (
    <header className="top">
      <a href="#top">{name}</a>
      <ul className="social">
        {links.map(([label, url]) => <SocialLink key={label} name={label} url={url} />)}
        <ThemeSwitch />
      </ul>
    </header>
  );
}
