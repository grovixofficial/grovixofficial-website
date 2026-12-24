import React from 'react';
import { GUIDES, guidePath } from '../config/guides';
import { PROJECTS } from '../config/projects';
import { SERVICES, servicePath } from '../config/services';
import { TESTIMONIALS } from '../config/testimonials';
import Breadcrumb from '../components/common/Breadcrumb';
import CoverImage from '../components/common/CoverImage';
import FaqList from '../components/common/FaqList';
import PillLinks from '../components/common/PillLinks';
import Section from '../components/common/Section';
import SubPage, { HOME } from '../components/common/SubPage';
import TalkButton from '../components/common/TalkButton';

/** One service, on its own address (config/services.js has the words). */
const ServicePage = ({ service }) => {
  const project = PROJECTS.find((item) => item.id === service.project);
  const quote = TESTIMONIALS.find((item) => item.id === service.quote);
  const others = SERVICES.filter((item) => item.slug !== service.slug);

  const guides = GUIDES.filter((item) => item.service === service.slug);

  return (
    <SubPage>
      {(openContact) => (
        <>
        <Section surface="dark" className="pb-32 pt-24 lg:pb-52 lg:pt-28">
          <div className="container-page">
            <Breadcrumb links={[{ name: 'Home', href: HOME }]} current={service.name} />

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
            <FaqList faqs={service.faqs} />

            {guides.length > 0 && (
              <>
                <h2 className="mt-20 font-display text-2xl font-semibold tracking-[-0.025em] text-ink sm:text-3xl lg:mt-28">
                  Guides
                </h2>
                <PillLinks links={guides.map((item) => ({ name: item.name, href: guidePath(item.slug) }))} />
              </>
            )}

            <h2 className="mt-20 font-display text-2xl font-semibold tracking-[-0.025em] text-ink sm:text-3xl lg:mt-28">
              Other things we build
            </h2>
            <PillLinks links={others.map((item) => ({ name: item.name, href: servicePath(item.slug) }))} />
          </div>
        </Section>

        </>
      )}
    </SubPage>
  );
};

// "Tally integration" reads the same mid-sentence; "Custom ERP software" does not.
function lowerFirst(name) {
  return /^(Tally|SAP|WhatsApp|AI)/.test(name) ? name : name[0].toLowerCase() + name.slice(1);
}

export default ServicePage;
