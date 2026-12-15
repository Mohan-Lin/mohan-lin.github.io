'use client';

import { motion } from 'framer-motion';
import { Publication, PublicationType } from '@/types/publication';
import { PublicationPageConfig } from '@/types/page';
import FormattedBibTeXText from './FormattedBibTeXText';

interface PublicationsListProps {
    config: PublicationPageConfig;
    publications: Publication[];
    embedded?: boolean;
}

const sections: { title: string; id: string; types: PublicationType[]; prefix: string }[] = [
    { title: 'In submission', id: 'in-submission', types: ['manuscript', 'preprint'], prefix: 'S' },
    { title: 'Journal Paper', id: 'journal-paper', types: ['journal'], prefix: 'J' },
    { title: 'Conference Paper', id: 'conference-paper', types: ['conference', 'workshop'], prefix: 'C' },
    { title: 'Patent', id: 'patent', types: ['patent'], prefix: 'P' },
    { title: 'Other Publications', id: 'other-publications', types: ['book-chapter', 'book', 'thesis', 'technical-report'], prefix: 'O' },
];

export default function PublicationsList({ config, publications, embedded = false }: PublicationsListProps) {
    const visibleSections = sections
        .map(section => ({
            ...section,
            entries: publications.filter(pub => section.types.includes(pub.type)),
        }))
        .filter(section => section.entries.length > 0);

    return (
        <div className="publications-page" lang="en">
            <motion.h1
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.44, delay: 0.04, ease: [0.16, 1, 0.3, 1] }}
                className={`${embedded ? 'text-2xl' : 'text-4xl'} font-serif font-bold text-primary mb-10`}
            >
                {config.title}
            </motion.h1>

            <div className="space-y-12">
                {visibleSections.map((section, visibleIdx) => {
                    // The bibliography supplies the date order within each category.
                    const { entries } = section;

                    return (
                        <motion.section
                            key={section.id}
                            aria-labelledby={section.id}
                            initial={{ opacity: 0, y: 14 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.46, delay: 0.08 + visibleIdx * 0.06, ease: [0.16, 1, 0.3, 1] }}
                        >
                            <h2 id={section.id} className="text-2xl font-serif font-bold text-primary nature-section-heading mb-6 scroll-mt-28">
                                {section.title}
                            </h2>
                            <ol className="list-none space-y-6" role="list">
                                {entries.map((pub, index) => {
                                    const paperUrl = pub.url || (pub.doi ? `https://doi.org/${pub.doi}` : undefined);
                                    const venue = pub.journal || pub.conference;
                                    const number = `${section.prefix}${index + 1}`;

                                    return (
                                        <li key={pub.id} id={pub.id} className="grid grid-cols-[2.75rem_minmax(0,1fr)] gap-x-2 scroll-mt-28">
                                            <span className="font-mono text-sm font-semibold text-primary leading-8 tabular-nums">[{number}]</span>
                                            <div className="min-w-0">
                                                <p className="publication-citation font-academic text-[15.5px] leading-8 text-[#22344a] dark:text-slate-200">
                                                    {pub.authors.map((author, idx) => (
                                                        <span key={`${pub.id}-${idx}`} className="hyphens-none">
                                                            {idx > 0 && (idx === pub.authors.length - 1 && author.name !== 'et al.'
                                                                ? (pub.authors.length === 2 ? ' and ' : ', and ')
                                                                : ', ')}
                                                            {author.isHighlighted
                                                                ? <strong className="font-bold text-accent">{author.name}</strong>
                                                                : <span>{author.name}</span>}
                                                            {author.isCorresponding && <sup>*</sup>}
                                                        </span>
                                                    ))}
                                                    {', "'}
                                                    {paperUrl ? (
                                                        <a href={paperUrl} target="_blank" rel="noopener noreferrer" className="nature-link font-medium transition-colors">
                                                            <FormattedBibTeXText nodes={pub.titleNodes} fallback={pub.title} />
                                                        </a>
                                                    ) : <FormattedBibTeXText nodes={pub.titleNodes} fallback={pub.title} />}
                                                    {'", '}
                                                    {venue && <>{pub.type === 'patent' ? venue : <em>{venue}</em>}{pub.language === 'Chinese' && ' (in Chinese)'}{', '}</>}
                                                    {pub.volume && <>vol. {pub.volume}, </>}
                                                    {pub.issue && <>no. {pub.issue}, </>}
                                                    {pub.pages && <>{pub.pages.includes('-') ? 'pp.' : 'Art. no.'} {pub.pages.replaceAll('--', '–')}, </>}
                                                    {pub.year}.
                                                    {pub.description && <> <span>({pub.description.replace(/[.]$/, '')})</span></>}
                                                    {pub.awards?.map(award => <span key={award} className="text-red-600 dark:text-red-400"> ({award})</span>)}
                                                </p>
                                            </div>
                                        </li>
                                    );
                                })}
                            </ol>
                        </motion.section>
                    );
                })}
            </div>
        </div>
    );
}
