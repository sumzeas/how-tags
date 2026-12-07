// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MarkdownView } from './MarkdownView';

describe('MarkdownView', () => {
    afterEach(() => {
        cleanup();
    });

    it('renders headings at the right level', () => {
        render(<MarkdownView markdown={'# Title\n\n## Sub'} />);
        expect(screen.getByRole('heading', { level: 1, name: 'Title' })).toBeInTheDocument();
        expect(screen.getByRole('heading', { level: 2, name: 'Sub' })).toBeInTheDocument();
    });

    it('renders bold and italic text', () => {
        const { container } = render(<MarkdownView markdown="**bold** and *em*" />);
        expect(container.querySelector('strong')).toHaveTextContent('bold');
        expect(container.querySelector('em')).toHaveTextContent('em');
    });

    it('renders unordered and ordered lists', () => {
        const { container } = render(<MarkdownView markdown={'- a\n- b\n\n1. one\n2. two'} />);
        expect(container.querySelectorAll('ul > li')).toHaveLength(2);
        expect(container.querySelectorAll('ol > li')).toHaveLength(2);
        expect(screen.getAllByRole('listitem')).toHaveLength(4);
    });

    it('renders links with their href', () => {
        render(<MarkdownView markdown="[Docs](https://example.com/docs)" />);
        expect(screen.getByRole('link', { name: 'Docs' })).toHaveAttribute('href', 'https://example.com/docs');
    });

    it('renders fenced code blocks verbatim inside pre > code', () => {
        const code = 'for i in range(3):\n    print(i)';
        const { container } = render(<MarkdownView markdown={'```python\n' + code + '\n```'} />);
        const el = container.querySelector('pre > code');
        expect(el).not.toBeNull();
        expect(el!.textContent).toBe(code + '\n');
    });

    it('does not render raw HTML from the markdown', () => {
        const { container } = render(
            <MarkdownView markdown={'<script>alert(1)</script>\n\n<img src="x" onerror="alert(1)">'} />
        );
        expect(container.querySelector('script')).toBeNull();
        expect(container.querySelector('img')).toBeNull();
    });

    it('renders empty markdown without crashing', () => {
        const { container } = render(<MarkdownView markdown="" />);
        expect(container).toBeEmptyDOMElement();
    });
});
