import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { GUIDES, GUIDES_INDEX, guidePath } from '../config/guides';
import Breadcrumb from '../components/common/Breadcrumb';
import Section from '../components/common/Section';
import SubPage, { HOME } from '../components/common/SubPage';

/** The list of all guides, at /guides. */
const GuidesPage = () => (
  <SubPage>
    {() => (
      <>
        <Section surface="dark" className="pb-28 pt-24 lg:pb-44 lg:pt-28">
          <div className="container-page">
            <Breadcrumb links={[{ name: 'Home', href: HOME }]} current={GUIDES_INDEX.name} />
            <h1 className="mt-8 max-w-[19ch] font-display text-[2.1rem] font-semibold leading-[1.05] tracking-[-0.035em] text-ink sm:text-5xl lg:mt-12 xl:text-[3.5rem]">
              {GUIDES_INDEX.h1}
            </h1>
            <p className="lede mt-6 lg:mt-8">{GUIDES_INDEX.answer}</p>
          </div>
        </Section>

        <Section curve="dome" className="pb-36 pt-8 lg:pb-56 lg:pt-16">
          <ul className="container-page">
            {GUIDES.map((guide) => (
              <li key={guide.slug} className="border-b border-line last:border-b-0">
                <a href={guidePath(guide.slug)} className="group grid grid-cols-[1fr_auto] gap-x-6 gap-y-3 py-8 lg:grid-cols-12 lg:gap-x-12 lg:py-11">
                  <h2 className="font-display text-2xl font-semibold leading-[1.15] tracking-[-0.025em] text-ink group-hover:text-accent-ink sm:text-3xl lg:col-span-5">
                    {guide.name}
                  </h2>
                  <ArrowUpRight className="mt-1 h-6 w-6 text-accent-ink lg:order-last lg:col-span-1 lg:justify-self-end" strokeWidth={2} aria-hidden="true" />
                  <p className="col-span-2 max-w-[60ch] text-base leading-relaxed text-muted lg:col-span-6">{guide.description}</p>
                </a>
              </li>
            ))}
          </ul>
        </Section>
      </>
    )}
  </SubPage>
);

export default GuidesPage;
