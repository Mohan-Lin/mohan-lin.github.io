'use client';

import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import { TextPageConfig } from '@/types/page';

interface TextPageProps {
    config: TextPageConfig;
    content: string;
    embedded?: boolean;
}

export default function TextPage({ config, content, embedded = false }: TextPageProps) {
    return (
        <div className={embedded ? "" : "max-w-3xl mx-auto"}>
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.44, delay: 0.04, ease: [0.16, 1, 0.3, 1] }}
            >
                <h1 className={`${embedded ? "text-2xl" : "text-4xl"} font-serif font-bold text-primary mb-4`}>{config.title}</h1>
                {config.description && (
                    <p className={`${embedded ? "text-base" : "text-lg"} text-neutral-600 dark:text-neutral-500 mb-8 max-w-2xl`}>
                        {config.description}
                    </p>
                )}
            </motion.div>
            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.50, delay: 0.10, ease: [0.16, 1, 0.3, 1] }}
                className="font-academic text-[15.5px] leading-[1.78] text-[#22344a] dark:text-slate-200"
            >
                {config.education?.length ? (
                    <section aria-labelledby="cv-education">
                        <h2 id="cv-education" className="text-2xl font-serif font-bold text-primary mt-8 mb-4 nature-section-heading">
                            Education &amp; Visiting Appointment
                        </h2>
                        <ul className="space-y-5">
                            {config.education.map((entry) => (
                                <li key={entry.role} className="grid gap-1 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-6">
                                    <div>
                                        <h3 className="text-lg font-semibold text-primary">{entry.institution}</h3>
                                        <p>{entry.role}</p>
                                        <p className="text-sm">
                                            Supervisor:{' '}
                                            {entry.supervisor.includes('Bendong Tan') ? (
                                                <strong className="font-bold text-primary">{entry.supervisor}</strong>
                                            ) : (
                                                entry.supervisor
                                            )}
                                        </p>
                                    </div>
                                    <div className="text-right text-sm text-neutral-600 dark:text-neutral-500">
                                        <p className="font-medium tabular-nums">{entry.dates}</p>
                                        <p>{entry.location}</p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </section>
                ) : null}
                <ReactMarkdown
                    components={{
                        h1: ({ children }) => <h1 className="text-3xl font-serif font-bold text-primary mt-8 mb-4">{children}</h1>,
                        h2: ({ children }) => <h2 className="text-2xl font-serif font-bold text-primary mt-8 mb-4 nature-section-heading">{children}</h2>,
                        h3: ({ children }) => <h3 className="text-xl font-semibold text-primary mt-6 mb-3">{children}</h3>,
                        p: ({ children }) => <p className="mb-4 last:mb-0">{children}</p>,
                        ul: ({ children }) => <ul className="list-disc list-inside mb-4 space-y-1 ml-4">{children}</ul>,
                        ol: ({ children }) => <ol className="list-decimal list-inside mb-4 space-y-1 ml-4">{children}</ol>,
                        li: ({ children }) => <li className="mb-1">{children}</li>,
                        a: ({ ...props }) => (
                            <a
                                {...props}
                                target={props.href?.startsWith("/") ? undefined : "_blank"}
                                rel="noopener noreferrer"
                                className="nature-link font-medium transition-colors duration-200"
                            />
                        ),
                        blockquote: ({ children }) => (
                            <blockquote className="border-l-4 border-accent/50 pl-4 italic my-4 text-neutral-600 dark:text-neutral-500">
                                {children}
                            </blockquote>
                        ),
                        strong: ({ children }) => <strong className="font-bold text-[#10253e] dark:text-white">{children}</strong>,
                        em: ({ children }) => <em className="italic text-neutral-600 dark:text-neutral-500">{children}</em>,
                    }}
                >
                    {content}
                </ReactMarkdown>
            </motion.div>
        </div>
    );
}
