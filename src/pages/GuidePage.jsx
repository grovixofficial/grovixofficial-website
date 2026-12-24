import React from 'react';
import { GUIDES, GUIDES_INDEX, GUIDES_PATH, guidePath } from '../config/guides';
import { findService, servicePath } from '../config/services';
import Breadcrumb from '../components/common/Breadcrumb';
import FaqList from '../components/common/FaqList';
import GuideBlocks from '../components/common/GuideBlocks';
import PillLinks from '../components/common/PillLinks';
import Section from '../components/common/Section';
import SubPage, { HOME } from '../components/common/SubPage';

const sectionId = (heading) => heading.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Written out here so the server and every browser give the same words.
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const longDate = (iso) => {
  const [year, month, day] = iso.split('-').map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
};

/** One guide (config/guides.js and config/guideBodies.js have the words). */
const GuidePage = ({ guide, body }) => {
  const service = findService(guide.service);
  const others = GUIDES.filter((item) => item.slug !== guide.slug);
  const contents = (
    <ol className="guide-contents">
      {body.sections.map(({ h }) => (
        <li key={h}>
          <a href={`#${sectionId(h)}`}>{h}</a>
        </li>
      ))}
    </ol>
  );

  return (
    <SubPage>
      {() => (
        <>
          <Section surface="dark" className="pb-28 pt-24 lg:pb-44 lg:pt-28">
            <div className="container-page">
              <Breadcrumb
                links={[
                  { name: 'Home', href: HOME },
                  { name: GUIDES_INDEX.name, href: GUIDES_PATH },
                ]}
                current={guide.name}
              />
              <h1 className="mt-8 max-w-[19ch] font-display text-[2.1rem] font-semibold leading-[1.05] tracking-[-0.035em] text-ink sm:text-5xl lg:mt-12 xl:text-[3.5rem]">
                {guide.h1}
              </h1>
              <p className="lede mt-6 lg:mt-8">{guide.answer}</p>
              <p className="mt-6 text-sm text-muted">
                By Grovix. Updated <time dateTime={guide.updated}>{longDate(guide.updated)}</time>
              </p>
            </div>
          </Section>

          <Section curve="dome" className="pb-24 pt-12 lg:pb-36 lg:pt-24">
            <div className="container-page grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
              <nav aria-label="In this guide" className="lg:col-span-4">
                <details className="guide-contents-phone lg:hidden">
                  <summary>In this guide</summary>
                  {contents}
                </details>
                <div className="sticky top-24 hidden lg:block">
                  <p className="text-sm font-semibold text-ink">In this guide</p>
                  {contents}
                </div>
              </nav>

              <article className="guide-body lg:col-span-8">
                {body.sections.map(({ h, body: blocks }) => (
                  <section key={h} id={sectionId(h)}>
                    <h2>{h}</h2>
                    <GuideBlocks blocks={blocks} />
                  </section>
                ))}
                {(body.sources || body.note) && (
                  <footer className="guide-foot">
                    {body.note && <p>{body.note}</p>}
                    {body.sources && (
                      <>
                        <h2>Where to check the rules</h2>
                        <ul>
                          {body.sources.map((source) => (
                            <li key={source.url}>
                              <a href={source.url} target="_blank" rel="noopener" className="guide-link">
                                {source.name}
                              </a>
                            </li>
                          ))}
                        </ul>
                      </>
                    )}
                  </footer>
                )}
              </article>
            </div>
          </Section>

          <Section curve="right" className="pb-36 pt-4 lg:pb-56 lg:pt-8">
            <div className="container-page">
              <h2 className="h-section max-w-[18ch]">Common questions.</h2>
              <FaqList faqs={body.faqs} />

              <h2 className="mt-20 font-display text-2xl font-semibold tracking-[-0.025em] text-ink sm:text-3xl lg:mt-28">
                Read next
              </h2>
              <PillLinks
                links={[
                  { name: `How we do ${service.name}`, href: servicePath(service.slug) },
                  ...others.map((item) => ({ name: item.name, href: guidePath(item.slug) })),
                ]}
              />
            </div>
          </Section>
        </>
      )}
    </SubPage>
  );
};

export default GuidePage;
