import ReactMarkdown from 'react-markdown';
import { CodeBlock } from './CodeBlock';

/**
 * Renders page markdown as HTML. Raw HTML in the markdown is not rendered.
 * Fenced code blocks get a copy button.
 */
export function MarkdownView({ markdown }: { markdown: string }) {
    return <ReactMarkdown components={{ pre: CodeBlock }}>{markdown}</ReactMarkdown>;
}
