import { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { LIMITS } from '../contact/sendMessage';
import { useContactForm } from '../contact/useContactForm';
import { content } from '../content/content';
import { QUICK } from '../lib/motion';
import { Head, Panel } from './Reveal';

const FIELDS = [
  { name: 'name', label: 'Your name', autoComplete: 'name' },
  { name: 'email', label: 'Your email', type: 'email', autoComplete: 'email' },
  { name: 'message', label: 'Your message', as: 'textarea', rows: 5 },
];
const address = content.profile.links.find(([name]) => name === 'Email')[1].slice(7);

function Form({ onSent }) {
  const form = useRef(null), { values, errors, status, onChange, onSubmit } = useContactForm();
  useEffect(() => { if (status === 'sent') onSent(); }, [status, onSent]);
  // The first field that needs fixing gets the focus.
  const submit = (event) => { onSubmit(event); requestAnimationFrame(() => form.current?.querySelector('[aria-invalid=true]')?.focus()); };
  return (
    <form ref={form} className="contact-form" noValidate onSubmit={submit}>
      {FIELDS.map(({ name, label, as: Field = 'input', ...more }) => (
        <div key={name} className="field">
          <label htmlFor={`contact-${name}`}>{label}</label>
          <Field id={`contact-${name}`} name={name} value={values[name]} onChange={onChange} maxLength={LIMITS[name]} required aria-invalid={!!errors[name]} aria-describedby={errors[name] ? `contact-${name}-error` : undefined} {...more} />
          {errors[name] && <p className="form-error" id={`contact-${name}-error`}>{errors[name]}</p>}
        </div>
      ))}
      <motion.button type="submit" disabled={status === 'sending'} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.96 }} transition={QUICK}>{status === 'sending' ? 'Sending' : 'Send message'}</motion.button>
      <input className="trap" name="company" value={values.company} onChange={onChange} tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <p className="form-note" role="status">
        {status === 'sent' && 'Thank you. Your message is on its way.'}
        {status === 'error' && <>Your message could not be sent. Please try again, or write to <a href={`mailto:${address}`}>{address}</a>.</>}
      </p>
    </form>
  );
}

export default function Contact({ onSent }) {
  const { name, place } = content.profile;
  return (
    <section id="contact" tabIndex={-1} data-ground="0" data-key="">
      <div className="in">
        <Head>Contact</Head>
        <Panel><Form onSent={onSent} /></Panel>
      </div>
      <footer>{name}, {place}</footer>
    </section>
  );
}
