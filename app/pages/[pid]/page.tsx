import { notFound } from 'next/navigation';
import { getPageMarkdown } from '@/lib/pages';
import { MarkdownView } from './MarkdownView';

export const instant = false;

async function MarkdownContent({ pid }: { pid: string }) {
    let pageMd: string | undefined;

    try {
        pageMd = await getPageMarkdown(pid);
    } catch (err) {
        console.error('Database query error:', err);
        return <p>Error loading this page content.</p>
    }

    if (pageMd === undefined) {
        notFound();
    }

    return <MarkdownView markdown={pageMd} />
}

interface MarkdownPageProps {
    params: Promise<{ pid: string }>;
};

export default async function MarkdownPage({ params }: MarkdownPageProps) {
    const { pid } = await params;

    return (
        <main>
            <h1>Page ID: {pid}</h1>
            <MarkdownContent pid={pid} />
        </main>
    );
}
