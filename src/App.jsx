import { useCallback, useRef } from 'react';
import About from './components/About';
import Contact from './components/Contact';
import Education from './components/Education';
import Gauge from './components/Gauge';
import Header from './components/Header';
import Hero from './components/Hero';
import Projects from './components/Projects';
import Scene from './components/Scene';
import Technologies from './components/Technologies';
import Work from './components/Work';
import { useTravel } from './lib/useTravel';

export default function App() {
  const root = useRef(null), world = useRef(null);
  useTravel();
  // The sections talk to the 3D world through this. Until it has loaded, nobody listens, and that is fine.
  const tell = useCallback((method, value) => world.current?.[method](value), []);
  const onSent = useCallback(() => tell('messageSent'), [tell]);
  return (
    <div ref={root}>
      <Scene root={root} world={world} />
      <Header />
      <main>
        <Hero />
        <About tell={tell} />
        <Work />
        <Technologies tell={tell} />
        <Projects />
        <Education />
        <Contact onSent={onSent} />
      </main>
      <Gauge />
      <svg className="leads" aria-hidden="true" />
    </div>
  );
}
