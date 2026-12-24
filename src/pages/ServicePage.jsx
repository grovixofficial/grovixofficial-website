import React, { useEffect } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PROJECTS } from '../config/projects';
import { SERVICES, servicePath } from '../config/services';
import { TESTIMONIALS } from '../config/testimonials';
import useContactDialog, { loadContactModal } from '../hooks/useContactDialog';
import CoverImage from '../components/common/CoverImage';
import Section from '../components/common/Section';
import TalkButton from '../components/common/TalkButton';
import CTASection from '../components/sections/CTASection';
import Footer from '../components/sections/Footer';
import Header from '../components/sections/Header';
import MobileMenu from '../components/sections/MobileMenu';

const HOME = '/';

/**
 * One service, on its own address (config/services.js has the words).
 *
 * These pages are mostly reached from a search result, so the text is in the
 * HTML and shows at once: no opening sequence, no smooth-scroll library and
 * nothing hidden until a script runs.
 */
const ServicePage = ({ service }) => {
  const { openContact, contactDialog } = useContactDialog();
  const project = PROJECTS.find((item) => item.id === service.project);
  const quote = TESTIMONIALS.find((item) => item.id === service.quote);
  const others = SERVICES.filter((item) => item.slug !== service.slug);

  // Have the form ready by the time someone reaches for it.
  useEffect(() => {
    const timer = setTimeout(loadContactModal, 2500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="surface-light relative min-h-[100dvh] overflow-x-clip">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Header onOpenContact={openContact} home={HOME} />
      <MobileMenu onOpenContact={openContact} home={HOME} />

      <div aria-hidden="true" className="guide-line left-[calc((100vw-1240px)/2)]" />
      <div aria-hidden="true" className="guide-line right-[calc((100vw-1240px)/2)]" />

      <main id="main-content">
        <Section surface="dark" className="pb-32 pt-24 lg:pb-52 lg:pt-28">
          <div className="container-page">
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-2 text-sm text-muted">
                <li>
                  <a href={HOME} className="link-line hover:text-ink">
                    Home
                  </a>
                </li>
                <li aria-hidden="true">/</li>
                <li aria-current="page" className="text-ink">
                  {service.name}
                </li>
              </ol>
            </nav>

            <div className="mt-8 grid grid-cols-1 gap-14 lg:mt-12 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-7">
                <h1 className="max-w-[19ch] font-display text-[2.1rem] font-semibold leading-[1.05] tracking-[-0.035em] text-ink sm:text-5xl xl:text-[3.5rem]">
                  {service.h1}
                </h1>
                <p className="lede mt-6 lg:mt-8">{service.answer}</p>
                <TalkButton onClick={openContact} className="btn btn-primary mt-8 lg:mt-10" />
              </div>

              <div className="lg:col-span-4 lg:col-start-9 lg:pt-2">
                <h2 className="font-display text-xl font-semibold tracking-[-0.015em] text-ink">{service.flowTitle}</h2>
                <ol className="service-flow mt-6">
                  {service.flow.map((step) => (
                    <li key={step.title}>
                      <p className="font-display text-lg font-semibold leading-snug tracking-[-0.01em] text-ink">
                        {step.title}
                      </p>
                      <p className="mt-1 text-[15px] leading-relaxed text-muted">{step.desc}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </Section>

        <Section curve="dome" className="pb-20 pt-16 lg:pb-28 lg:pt-24">
          <div className="container-page">
            <h2 className="h-section max-w-[18ch]">{service.usesTitle}</h2>
            <ul className="mt-10 grid grid-cols-1 gap-x-16 gap-y-9 md:grid-cols-2 lg:mt-14 lg:gap-y-12">
              {service.uses.map((use) => (
                <li key={use.title}>
                  <h3 className="font-display text-xl font-semibold tracking-[-0.015em] text-ink">{use.title}</h3>
                  <p className="mt-2 max-w-[52ch] text-base leading-relaxed text-muted">{use.desc}</p>
                </li>
              ))}
            </ul>
          </div>
        </Section>

        <Section className="pb-36 lg:pb-56">
          <div className="container-page">
            <div className="space-y-14 border-t border-line pt-16 lg:space-y-20 lg:pt-24">
              {service.guide.map((part) => (
                <article key={part.q} className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-12">
                  <h2 className="max-w-[20ch] font-display text-2xl font-semibold leading-[1.15] tracking-[-0.025em] text-ink sm:text-3xl lg:col-span-5">
                    {part.q}
                  </h2>
                  <div className="max-w-[65ch] space-y-4 text-base leading-relaxed text-muted lg:col-span-7 lg:text-lg lg:leading-relaxed">
                    {part.a.map((text) => (
                      <p key={text}>{text}</p>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </Section>

        <Section surface="accent" curve="left" className="pb-36 pt-16 lg:pb-56 lg:pt-24">
          <div className="container-page grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <CoverImage
              project={project}
              sizes="(min-width: 1240px) 700px, (min-width: 1024px) 56vw, 92vw"
              loading="lazy"
              className="aspect-[4/3] w-full rounded-2xl object-cover lg:col-span-7"
            />
            <div className="lg:col-span-5">
              <h2 className="h-section">{project.title}</h2>
              <p className="lede mt-5">{service.projectNote}</p>
              <p className="mt-5 text-[15px] text-muted">Built with {project.tech.join(', ')}.</p>
              <a href={`${HOME}#work`} className="btn btn-secondary mt-8">
                See our work
              </a>
            </div>
          </div>
          {quote && (
            <figure className="container-page mt-16 lg:mt-24">
              <blockquote className="max-w-[34ch] font-statement text-2xl font-light leading-[1.25] tracking-[-0.015em] text-ink sm:text-4xl">
                &ldquo;{quote.quote}&rdquo;
              </blockquote>
              <figcaption className="mt-6 text-[15px] text-muted">
                {quote.role}, {quote.industry.toLowerCase()}
              </figcaption>
            </figure>
          )}
        </Section>

        <Section curve="right" className="pb-36 pt-16 lg:pb-56 lg:pt-24">
          <div className="container-page">
            <h2 className="h-section max-w-[18ch]">Questions about {lowerFirst(service.name)}.</h2>
            <dl className="mt-10 max-w-[760px] lg:mt-14">
              {service.faqs.map((faq) => (
                <div key={faq.q} className="border-t border-line py-7 last:pb-0">
                  <dt>
                    <h3 className="font-display text-xl font-semibold leading-snug tracking-[-0.015em] text-ink">{faq.q}</h3>
                  </dt>
                  <dd className="mt-3 max-w-[65ch] text-base leading-relaxed text-muted">{faq.a}</dd>
                </div>
              ))}
            </dl>

            <h2 className="mt-20 font-display text-2xl font-semibold tracking-[-0.025em] text-ink sm:text-3xl lg:mt-28">
              Other things we build
            </h2>
            <ul className="mt-6 flex flex-wrap gap-2.5">
              {others.map((item) => (
                <li key={item.slug}>
                  <a
                    href={servicePath(item.slug)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-4 py-2.5 text-[15px] font-medium text-ink transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-ink/40"
                  >
                    {item.name}
                    <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </Section>

        <CTASection onOpenContact={openContact} />
      </main>

      <Footer onOpenContact={openContact} home={HOME} />
      {contactDialog}
    </div>
  );
};

// "Tally integration" reads the same mid-sentence; "Custom ERP software" does not.
function lowerFirst(name) {
  return /^(Tally|SAP|WhatsApp|AI)/.test(name) ? name : name[0].toLowerCase() + name.slice(1);
}

export default ServicePage;
