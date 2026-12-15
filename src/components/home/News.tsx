'use client';

import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import { useMessages } from '@/lib/i18n/useMessages';

export interface NewsItem {
    date: string;
    content: string;
}

interface NewsProps {
    items: NewsItem[];
    title?: string;
}

export default function News({ items, title }: NewsProps) {
    const messages = useMessages();
    const resolvedTitle = title || messages.home.news;
    const sortedItems = [...items].sort((a, b) => b.date.localeCompare(a.date));

    return (
        <motion.section
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.30, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
        >
            <h2 className="text-[1.65rem] font-serif font-bold text-primary mb-4 nature-section-heading">{resolvedTitle}</h2>
            <div className="space-y-3.5">
                {sortedItems.map((item, index) => (
                    <div key={index} className="flex items-start space-x-4">
                        <span className="font-mono text-xs font-medium tabular-nums text-[#3d5a7c] dark:text-sky-300/80 mt-1.5 w-22 flex-shrink-0 whitespace-nowrap">{item.date}</span>
                        <div className="min-w-0 font-academic text-[15px] leading-[1.72] text-[#22344a] dark:text-slate-200">
                            <ReactMarkdown components={{
                                a: ({ href, children }) => (
                                    <a href={href} target="_blank" rel="noopener noreferrer" className="nature-link font-medium transition-colors duration-200">
                                        {children}
                                    </a>
                                ),
                                strong: ({ children }) => (
                                    <strong className="font-bold text-[#10253e] dark:text-white">{children}</strong>
                                ),
                            }}>
                                {item.content}
                            </ReactMarkdown>
                        </div>
                    </div>
                ))}
            </div>
        </motion.section>
    );
}
