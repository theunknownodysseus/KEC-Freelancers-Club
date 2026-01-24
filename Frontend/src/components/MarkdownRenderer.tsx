import React from 'react';

interface MarkdownRendererProps {
    content: string;
    className?: string;
}

const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content, className = '' }) => {
    const parseMarkdown = (markdown: string): React.ReactNode[] => {
        const lines = markdown.split('\n');
        const elements: React.ReactNode[] = [];
        let currentList: { type: 'ul' | 'ol'; items: string[] } | null = null;
        let codeBlockContent = '';
        let inCodeBlock = false;
        let codeLanguage = '';

        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];

            // Code blocks
            if (line.startsWith('```')) {
                if (!inCodeBlock) {
                    inCodeBlock = true;
                    codeLanguage = line.slice(3).trim();
                    codeBlockContent = '';
                } else {
                    inCodeBlock = false;
                    elements.push(
                        <pre key={`code-${i}`} className="bg-zinc-900 text-zinc-100 p-4 rounded-lg overflow-x-auto my-4 font-mono text-sm">
                            <code>{codeBlockContent}</code>
                        </pre>
                    );
                }
                continue;
            }

            if (inCodeBlock) {
                codeBlockContent += line + '\n';
                continue;
            }

            // Flush list if current line is not a list item
            if (currentList && !line.match(/^\s*[-*+]\s/) && !line.match(/^\s*\d+\.\s/)) {
                const ListComponent = currentList.type === 'ul' ? 'ul' : 'ol';
                elements.push(
                    <ListComponent key={`list-${i}`} className={currentList.type === 'ul' ? 'list-disc list-inside my-3 ml-4' : 'list-decimal list-inside my-3 ml-4'}>
                        {currentList.items.map((item, idx) => (
                            <li key={`item-${idx}`} className="text-zinc-700 dark:text-zinc-300">
                                {parseInlineMarkdown(item)}
                            </li>
                        ))}
                    </ListComponent>
                );
                currentList = null;
            }

            // Headings
            if (line.startsWith('# ')) {
                elements.push(
                    <h1 key={`h1-${i}`} className="text-4xl font-bold text-zinc-900 dark:text-white mt-6 mb-3 font-display">
                        {parseInlineMarkdown(line.slice(2).trim())}
                    </h1>
                );
                continue;
            }
            if (line.startsWith('## ')) {
                elements.push(
                    <h2 key={`h2-${i}`} className="text-3xl font-bold text-zinc-900 dark:text-white mt-5 mb-3 font-display">
                        {parseInlineMarkdown(line.slice(3).trim())}
                    </h2>
                );
                continue;
            }
            if (line.startsWith('### ')) {
                elements.push(
                    <h3 key={`h3-${i}`} className="text-2xl font-bold text-zinc-900 dark:text-white mt-4 mb-2 font-display">
                        {parseInlineMarkdown(line.slice(4).trim())}
                    </h3>
                );
                continue;
            }
            if (line.startsWith('#### ')) {
                elements.push(
                    <h4 key={`h4-${i}`} className="text-xl font-bold text-zinc-900 dark:text-white mt-3 mb-2 font-display">
                        {parseInlineMarkdown(line.slice(5).trim())}
                    </h4>
                );
                continue;
            }

            // Lists
            const ulMatch = line.match(/^\s*[-*+]\s+(.+)$/);
            const olMatch = line.match(/^\s*\d+\.\s+(.+)$/);

            if (ulMatch) {
                if (!currentList || currentList.type !== 'ul') {
                    if (currentList) {
                        const ListComponent = currentList.type === 'ul' ? 'ul' : 'ol';
                        elements.push(
                            <ListComponent key={`list-${i}`} className={currentList.type === 'ul' ? 'list-disc list-inside my-3 ml-4' : 'list-decimal list-inside my-3 ml-4'}>
                                {currentList.items.map((item, idx) => (
                                    <li key={`item-${idx}`} className="text-zinc-700 dark:text-zinc-300">
                                        {parseInlineMarkdown(item)}
                                    </li>
                                ))}
                            </ListComponent>
                        );
                    }
                    currentList = { type: 'ul', items: [] };
                }
                currentList.items.push(ulMatch[1]);
                continue;
            }

            if (olMatch) {
                if (!currentList || currentList.type !== 'ol') {
                    if (currentList) {
                        const ListComponent = currentList.type === 'ul' ? 'ul' : 'ol';
                        elements.push(
                            <ListComponent key={`list-${i}`} className={currentList.type === 'ul' ? 'list-disc list-inside my-3 ml-4' : 'list-decimal list-inside my-3 ml-4'}>
                                {currentList.items.map((item, idx) => (
                                    <li key={`item-${idx}`} className="text-zinc-700 dark:text-zinc-300">
                                        {parseInlineMarkdown(item)}
                                    </li>
                                ))}
                            </ListComponent>
                        );
                    }
                    currentList = { type: 'ol', items: [] };
                }
                currentList.items.push(olMatch[1]);
                continue;
            }

            // Blockquotes
            if (line.startsWith('> ')) {
                elements.push(
                    <blockquote key={`quote-${i}`} className="border-l-4 border-emerald-500 pl-4 italic text-zinc-600 dark:text-zinc-400 my-3">
                        {parseInlineMarkdown(line.slice(2).trim())}
                    </blockquote>
                );
                continue;
            }

            // Horizontal rule
            if (line.match(/^\s*[-*_]{3,}\s*$/)) {
                elements.push(<hr key={`hr-${i}`} className="my-6 border-zinc-200 dark:border-zinc-700" />);
                continue;
            }

            // Paragraphs
            if (line.trim() === '') {
                continue;
            }

            elements.push(
                <p key={`p-${i}`} className="text-zinc-700 dark:text-zinc-300 my-3 leading-relaxed">
                    {parseInlineMarkdown(line)}
                </p>
            );
        }

        // Flush remaining list
        if (currentList) {
            const ListComponent = currentList.type === 'ul' ? 'ul' : 'ol';
            elements.push(
                <ListComponent key={`list-final`} className={currentList.type === 'ul' ? 'list-disc list-inside my-3 ml-4' : 'list-decimal list-inside my-3 ml-4'}>
                    {currentList.items.map((item, idx) => (
                        <li key={`item-${idx}`} className="text-zinc-700 dark:text-zinc-300">
                            {parseInlineMarkdown(item)}
                        </li>
                    ))}
                </ListComponent>
            );
        }

        return elements;
    };

    const parseInlineMarkdown = (text: string): React.ReactNode => {
        const parts: React.ReactNode[] = [];
        let lastIndex = 0;

        // Bold and italic
        const boldItalicRegex = /\*\*\*(.+?)\*\*\*|__(.+?)__|(?:\*\*|__)(.+?)(?:\*\*|__)|\/\/(.+?)\/\/|\*\*(.+?)\*\*|__(.+?)__|_(.+?)_|\*(.+?)\*/g;
        let match;

        while ((match = boldItalicRegex.exec(text)) !== null) {
            if (match.index > lastIndex) {
                parts.push(text.substring(lastIndex, match.index));
            }

            const content = match[1] || match[2] || match[3] || match[4] || match[5] || match[6] || match[7] || match[8];

            if (match[1] || match[2] || match[3]) {
                // Bold and italic
                parts.push(
                    <strong key={parts.length} className="font-bold italic text-emerald-600 dark:text-emerald-400">
                        {content}
                    </strong>
                );
            } else if (match[5] || match[6]) {
                // Bold
                parts.push(
                    <strong key={parts.length} className="font-bold text-zinc-900 dark:text-white">
                        {content}
                    </strong>
                );
            } else if (match[7] || match[8]) {
                // Italic
                parts.push(
                    <em key={parts.length} className="italic text-zinc-600 dark:text-zinc-400">
                        {content}
                    </em>
                );
            }

            lastIndex = boldItalicRegex.lastIndex;
        }

        // Links
        const linkRegex = /\[(.+?)\]\((.+?)\)/g;
        if (lastIndex === 0) {
            while ((match = linkRegex.exec(text)) !== null) {
                if (match.index > lastIndex) {
                    const before = text.substring(lastIndex, match.index);
                    parts.push(before);
                }
                parts.push(
                    <a key={parts.length} href={match[2]} target="_blank" rel="noopener noreferrer" className="text-emerald-600 dark:text-emerald-400 hover:underline">
                        {match[1]}
                    </a>
                );
                lastIndex = linkRegex.lastIndex;
            }
        }

        // Code
        const codeRegex = /`(.+?)`/g;
        if (lastIndex === 0) {
            while ((match = codeRegex.exec(text)) !== null) {
                if (match.index > lastIndex) {
                    parts.push(text.substring(lastIndex, match.index));
                }
                parts.push(
                    <code key={parts.length} className="bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded font-mono text-sm text-zinc-900 dark:text-zinc-100">
                        {match[1]}
                    </code>
                );
                lastIndex = codeRegex.lastIndex;
            }
        }

        if (lastIndex < text.length) {
            parts.push(text.substring(lastIndex));
        }

        return parts.length > 0 ? parts : text;
    };

    return <div className={`prose prose-invert max-w-none ${className}`}>{parseMarkdown(content)}</div>;
};

export default MarkdownRenderer;
