import ReactMarkdown from 'react-markdown';

/** Renders page markdown as HTML. Raw HTML in the markdown is not rendered. */
export function MarkdownView({ markdown }: { markdown: string }) {
    return <ReactMarkdown>{markdown}</ReactMarkdown>;
}
