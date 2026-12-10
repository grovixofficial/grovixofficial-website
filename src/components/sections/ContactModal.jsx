import React, { useEffect, useRef, useState } from 'react';
import { CircleAlert, CircleCheck, LoaderCircle, X } from 'lucide-react';
import { submitToGoogleSheet } from '../../utils/submitToGoogleSheet';
import { GOOGLE_SHEETS_URL } from '../../config/sheetConfig';

const TOPICS = [
  { value: 'Business Automation', label: 'Business Automation' },
  { value: 'WhatsApp Automation', label: 'WhatsApp Automation' },
  { value: 'AI Automation & OCR', label: 'AI Automation & Document OCR' },
  { value: 'ERP & CRM Software', label: 'Custom ERP & CRM Software' },
  { value: 'SAP Business One (SAP B1) & API Integrations', label: 'SAP Business One (SAP B1) & API Integrations' },
  { value: 'Custom Web / Mobile Application', label: 'Custom Web or Mobile Application' },
];

const DEFAULT_TOPIC = TOPICS[0].value;

const Field = ({ id, label, error, children }) => (
  <div className="flex flex-col gap-2">
    <label htmlFor={id} className="text-sm font-medium text-ink">
      {label}
    </label>
    {children}
    {error && (
      <p id={`${id}-error`} className="text-sm text-danger">
        {error}
      </p>
    )}
  </div>
);

const ContactModal = ({ isOpen, onClose }) => {
  const [topic, setTopic] = useState(DEFAULT_TOPIC);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Status: 'idle' | 'success' | 'unconfigured' | 'error'
  const [submitStatus, setSubmitStatus] = useState('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const [lastSubmission, setLastSubmission] = useState(null);

  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  closeRef.current = () => {
    if (submitStatus === 'success') handleReset();
    onClose();
  };

  // While open: freeze the page, move focus into the dialog, close on Escape,
  // and hand focus back to whatever opened it.
  useEffect(() => {
    if (!isOpen) return undefined;

    const opener = document.activeElement;
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = 'hidden';
    window.__lenis?.stop();
    dialogRef.current?.focus();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeRef.current();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      html.style.overflow = prevOverflow;
      window.__lenis?.start();
      window.removeEventListener('keydown', onKeyDown);
      if (opener instanceof HTMLElement) opener.focus();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const validate = () => {
    const errs = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName) {
      errs.name = 'Please enter your name or company.';
    } else if (trimmedName.length < 2) {
      errs.name = 'Name must be at least 2 characters.';
    }

    if (!trimmedEmail) {
      errs.email = 'Please enter your work email.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errs.email = 'Please enter a valid email, for example name@company.com.';
    }

    if (!topic || !topic.trim()) {
      errs.topic = 'Please choose what you are interested in.';
    }

    if (!trimmedMessage) {
      errs.message = 'Please describe your current bottleneck or requirements.';
    } else if (trimmedMessage.length < 5) {
      errs.message = 'Please add a little more detail.';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const clearError = (key) => {
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: null }));
  };

  const handleEmailFallback = () => {
    const mailtoUrl = `mailto:grovixoffical@gmail.com?subject=${encodeURIComponent(
      `Grovix Inquiry: ${topic}`
    )}&body=${encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\nTopic: ${topic}\n\nProject Details:\n${message}`
    )}`;
    window.location.href = mailtoUrl;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const isConfigured = Boolean(GOOGLE_SHEETS_URL && GOOGLE_SHEETS_URL.trim() !== '');
    if (!isConfigured) {
      setSubmitStatus('unconfigured');
      return;
    }

    setIsSubmitting(true);
    setStatusMessage('');

    try {
      const response = await submitToGoogleSheet({ name, email, topic, message });
      setIsSubmitting(false);

      if (response.success) {
        setLastSubmission({ name, email, topic, message });
        setSubmitStatus('success');
      } else {
        setSubmitStatus('error');
        setStatusMessage(response.message || 'We could not send your message.');
      }
    } catch (err) {
      setIsSubmitting(false);
      setSubmitStatus('error');
      setStatusMessage('Something went wrong while sending your message.');
    }
  };

  function handleReset() {
    setName('');
    setEmail('');
    setMessage('');
    setTopic(DEFAULT_TOPIC);
    setErrors({});
    setSubmitStatus('idle');
    setStatusMessage('');
  }

  const handleModalClose = () => closeRef.current();

  const invalidField = (key) => (errors[key] ? 'border-danger' : '');

  return (
    <div
      onClick={handleModalClose}
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-6"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-title"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        data-lenis-prevent
        className="relative max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-2xl border border-line bg-page p-6 focus:outline-none sm:rounded-2xl sm:p-8"
      >
        <button
          type="button"
          onClick={handleModalClose}
          className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full text-muted transition-colors hover:text-ink"
          aria-label="Close"
        >
          <X className="h-5 w-5" strokeWidth={2} />
        </button>

        {submitStatus === 'idle' || submitStatus === 'error' ? (
          <div>
            <h2 id="contact-title" className="pr-10 font-display text-2xl font-semibold tracking-[-0.02em] text-ink">
              Tell us what you want to automate.
            </h2>
            <p className="mt-2 text-[15px] leading-relaxed text-muted">
              Share a few details and we will reply within one business day.
            </p>

            {submitStatus === 'error' && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-3 rounded-lg border border-danger/40 bg-danger/5 p-3.5 text-sm text-ink"
              >
                <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-danger" strokeWidth={2} aria-hidden="true" />
                <p>
                  {statusMessage || 'We could not send your message.'} Please try again, or{' '}
                  <button type="button" onClick={handleEmailFallback} className="font-semibold underline">
                    send it by email
                  </button>
                  .
                </p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
              <Field id="contact-topic" label="Primary interest" error={errors.topic}>
                <select
                  id="contact-topic"
                  value={topic}
                  onChange={(e) => {
                    setTopic(e.target.value);
                    clearError('topic');
                  }}
                  disabled={isSubmitting}
                  className={`field ${invalidField('topic')}`}
                >
                  {TOPICS.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </Field>

              <Field id="contact-name" label="Your name / company" error={errors.name}>
                <input
                  id="contact-name"
                  type="text"
                  autoComplete="name"
                  placeholder="Rahul Sharma, Apex Engineering"
                  value={name}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'contact-name-error' : undefined}
                  onChange={(e) => {
                    setName(e.target.value);
                    clearError('name');
                  }}
                  className={`field ${invalidField('name')}`}
                />
              </Field>

              <Field id="contact-email" label="Work email" error={errors.email}>
                <input
                  id="contact-email"
                  type="email"
                  autoComplete="email"
                  placeholder="name@company.com"
                  value={email}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'contact-email-error' : undefined}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearError('email');
                  }}
                  className={`field ${invalidField('email')}`}
                />
              </Field>

              <Field id="contact-message" label="Describe your current bottleneck" error={errors.message}>
                <textarea
                  id="contact-message"
                  rows="4"
                  placeholder="What takes the most manual effort in your day-to-day operations?"
                  value={message}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? 'contact-message-error' : undefined}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    clearError('message');
                  }}
                  className={`field resize-none ${invalidField('message')}`}
                />
              </Field>

              <button type="submit" disabled={isSubmitting} className="btn btn-primary w-full disabled:opacity-80">
                {isSubmitting ? (
                  <>
                    <LoaderCircle className="h-4 w-4 animate-spin" strokeWidth={2} aria-hidden="true" />
                    Sending
                  </>
                ) : (
                  'Send message'
                )}
              </button>
            </form>
          </div>
        ) : submitStatus === 'unconfigured' ? (
          <div className="py-4">
            <CircleAlert className="h-9 w-9 text-accent-ink" strokeWidth={1.75} aria-hidden="true" />
            <h2 id="contact-title" className="mt-5 font-display text-2xl font-semibold tracking-[-0.02em] text-ink">
              The form is not available right now.
            </h2>
            <p className="mt-2 text-[15px] leading-relaxed text-muted">
              Your details are still here. You can send them to us by email instead.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button type="button" onClick={handleEmailFallback} className="btn btn-primary">
                Send by email
              </button>
              <button type="button" onClick={() => setSubmitStatus('idle')} className="btn btn-secondary">
                Back to the form
              </button>
            </div>
          </div>
        ) : (
          <div className="py-4">
            <CircleCheck className="h-9 w-9 text-accent-ink" strokeWidth={1.75} aria-hidden="true" />
            <h2 id="contact-title" className="mt-5 font-display text-2xl font-semibold tracking-[-0.02em] text-ink">
              Thanks, we have your message.
            </h2>
            <p className="mt-2 text-[15px] leading-relaxed text-muted">
              {lastSubmission?.name ? `${lastSubmission.name}, we` : 'We'} will reply to{' '}
              <span className="font-medium text-ink">{lastSubmission?.email}</span> within one business day about{' '}
              {lastSubmission?.topic}.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button type="button" onClick={handleModalClose} className="btn btn-primary">
                Done
              </button>
              <button type="button" onClick={handleReset} className="btn btn-secondary">
                Send another
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ContactModal;
