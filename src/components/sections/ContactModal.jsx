import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, CircleAlert, LoaderCircle, X } from 'lucide-react';
import { submitToGoogleSheet } from '../../utils/submitToGoogleSheet';
import { GOOGLE_SHEETS_URL } from '../../config/sheetConfig';
import { CONTACT } from '../../config/site';
import useEscapeKey from '../../hooks/useEscapeKey';
import useScrollLock from '../../hooks/useScrollLock';

// `value` is what gets saved with the enquiry; `chip` is the short name on
// the button; `ask` is the question the message box puts once it is chosen.
const TOPICS = [
  {
    value: 'Business Automation',
    chip: 'Business automation',
    ask: 'Which task does your team repeat by hand every day?',
  },
  {
    value: 'WhatsApp Automation',
    chip: 'WhatsApp automation',
    ask: 'Which messages does your team send by hand: order updates, payment reminders, something else?',
  },
  {
    value: 'AI Automation & OCR',
    chip: 'AI and OCR',
    ask: 'Which documents does your team type in by hand, and roughly how many a day?',
  },
  {
    value: 'ERP & CRM Software',
    chip: 'ERP or CRM',
    ask: 'What runs on spreadsheets today that should live in one system?',
  },
  {
    value: 'SAP Business One (SAP B1) & API Integrations',
    chip: 'SAP Business One (SAP B1)',
    ask: 'Which two systems should talk to each other, and what gets copied by hand now?',
  },
  {
    value: 'Custom Web / Mobile Application',
    chip: 'Web or mobile app',
    ask: 'Who will use the app, and what is the one thing it must do well?',
  },
];

const DEFAULT_ASK = 'What takes the most manual effort in your day-to-day operations?';
const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// A text field with its label, a tick that appears once the entry is good,
// and the error underneath when it is not.
const Field = ({ id, label, error, ok, step, tall, children }) => (
  <div className="contact-rise flex flex-col gap-2" style={{ '--i': step }}>
    <label htmlFor={id} className="text-sm font-medium text-ink">
      {label}
    </label>
    <div className="relative">
      {children}
      {ok && (
        <Check
          aria-hidden="true"
          strokeWidth={3}
          className={`field-ok pointer-events-none absolute right-3.5 h-4 w-4 text-accent-ink ${
            tall ? 'top-4' : 'top-1/2 -mt-2'
          }`}
        />
      )}
    </div>
    {error && (
      <p id={`${id}-error`} className="text-sm text-danger">
        {error}
      </p>
    )}
  </div>
);

const ContactModal = ({ isOpen, onClose }) => {
  const [topic, setTopic] = useState('');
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

  // While open: freeze the page, close on Escape, move focus into the dialog
  // and hand it back to whatever opened it.
  useScrollLock(isOpen);
  useEscapeKey(isOpen, () => closeRef.current());
  useEffect(() => {
    if (!isOpen) return undefined;
    const opener = document.activeElement;
    dialogRef.current?.focus();
    return () => {
      if (opener instanceof HTMLElement) opener.focus();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  // Which of the four details are good as they stand. Drives the ticks in
  // the fields and the four bars under the headline.
  const filled = {
    topic: Boolean(topic),
    name: name.trim().length >= 2,
    email: EMAIL_SHAPE.test(email.trim()),
    message: message.trim().length >= 5,
  };
  const filledCount = Object.values(filled).filter(Boolean).length;
  const ready = filledCount === 4;
  const chosen = TOPICS.find((t) => t.value === topic);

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
    } else if (!EMAIL_SHAPE.test(trimmedEmail)) {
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
    const mailtoUrl = `${CONTACT.emailHref}?subject=${encodeURIComponent(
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
    setTopic('');
    setErrors({});
    setSubmitStatus('idle');
    setStatusMessage('');
  }

  const handleModalClose = () => closeRef.current();

  const invalidField = (key) => (errors[key] ? 'border-danger' : '');

  return (
    <div
      onClick={handleModalClose}
      className="contact-backdrop fixed inset-0 z-[60] flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-6"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-title"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        data-lenis-prevent
        className="contact-panel relative max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-2xl border border-line bg-page p-6 focus:outline-none sm:rounded-2xl sm:p-8"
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

            {/* One bar per detail; each fills in as that detail is completed. */}
            <div role="img" aria-label={`${filledCount} of 4 details filled in`} className="form-steps mt-5">
              {Object.entries(filled).map(([key, done]) => (
                <span key={key} className={done ? 'is-on' : ''} />
              ))}
            </div>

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
              <fieldset
                disabled={isSubmitting}
                aria-describedby={errors.topic ? 'contact-topic-error' : undefined}
                className="contact-rise"
                style={{ '--i': 0 }}
              >
                <legend className="mb-2.5 text-sm font-medium text-ink">Primary interest</legend>
                <div className="flex flex-wrap gap-2">
                  {TOPICS.map((t) => (
                    <label key={t.value} className="topic-chip">
                      <input
                        type="radio"
                        name="contact-topic"
                        value={t.value}
                        checked={topic === t.value}
                        onChange={() => {
                          setTopic(t.value);
                          clearError('topic');
                        }}
                        className="sr-only"
                      />
                      <span>{t.chip}</span>
                    </label>
                  ))}
                </div>
                {errors.topic && (
                  <p id="contact-topic-error" className="mt-2 text-sm text-danger">
                    {errors.topic}
                  </p>
                )}
              </fieldset>

              <Field id="contact-name" label="Your name / company" error={errors.name} ok={filled.name} step={1}>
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
                  className={`field pr-10 ${invalidField('name')}`}
                />
              </Field>

              <Field id="contact-email" label="Work email" error={errors.email} ok={filled.email} step={2}>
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
                  className={`field pr-10 ${invalidField('email')}`}
                />
              </Field>

              <Field
                id="contact-message"
                label="Describe your current bottleneck"
                error={errors.message}
                ok={filled.message}
                step={3}
                tall
              >
                <textarea
                  id="contact-message"
                  rows="4"
                  placeholder={chosen ? chosen.ask : DEFAULT_ASK}
                  value={message}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? 'contact-message-error' : undefined}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    clearError('message');
                  }}
                  className={`field resize-none pr-10 ${invalidField('message')}`}
                />
              </Field>

              <button
                type="submit"
                disabled={isSubmitting}
                data-ready={ready}
                className="contact-rise form-send btn btn-primary w-full disabled:opacity-80"
                style={{ '--i': 4 }}
              >
                {isSubmitting ? (
                  <>
                    <LoaderCircle className="h-4 w-4 animate-spin" strokeWidth={2} aria-hidden="true" />
                    Sending
                  </>
                ) : (
                  <>
                    Send message
                    <ArrowUpRight className="form-send-arrow h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </>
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
            <span aria-hidden="true" className="form-done">
              <Check className="h-6 w-6" strokeWidth={2.6} />
            </span>
            <h2
              id="contact-title"
              className="contact-rise mt-5 font-display text-2xl font-semibold tracking-[-0.02em] text-ink"
              style={{ '--i': 1 }}
            >
              Thanks, we have your message.
            </h2>
            <p className="contact-rise mt-2 text-[15px] leading-relaxed text-muted" style={{ '--i': 2 }}>
              {lastSubmission?.name ? `${lastSubmission.name}, we` : 'We'} will reply to{' '}
              <span className="font-medium text-ink">{lastSubmission?.email}</span> within one business day about{' '}
              {lastSubmission?.topic}.
            </p>
            <div className="contact-rise mt-7 flex flex-col gap-3 sm:flex-row" style={{ '--i': 3 }}>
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
