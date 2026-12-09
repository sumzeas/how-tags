// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MarkdownView } from './MarkdownView';

const code = 'for i in range(3):\n    print(i)';
const page = '# Loops\n\n```python\n' + code + '\n```\n\nUse `print` to output.';

describe('code copy button', () => {
    afterEach(() => {
        cleanup();
        vi.useRealTimers();
        vi.restoreAllMocks();
    });

    it('shows a copy button on fenced code blocks only', () => {
        render(<MarkdownView markdown={page} />);
        // One button for the fenced block, none for the inline `print`.
        expect(screen.getAllByRole('button', { name: 'Copy code' })).toHaveLength(1);
    });

    it('copies the code to the clipboard when clicked', async () => {
        // userEvent.setup() installs a working clipboard stub on navigator.
        const user = userEvent.setup();
        render(<MarkdownView markdown={page} />);

        await user.click(screen.getByRole('button', { name: 'Copy code' }));

        await expect(navigator.clipboard.readText()).resolves.toBe(code + '\n');
        expect(screen.getByRole('button', { name: 'Copy code' })).toHaveTextContent('Copied!');
    });

    it('copies the right block when a page has several', async () => {
        const user = userEvent.setup();
        render(<MarkdownView markdown={'```\nfirst\n```\n\n```\nsecond\n```'} />);

        await user.click(screen.getAllByRole('button', { name: 'Copy code' })[1]);

        await expect(navigator.clipboard.readText()).resolves.toBe('second\n');
    });

    it('says so when copying fails', async () => {
        const user = userEvent.setup();
        vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('denied'));
        render(<MarkdownView markdown={page} />);

        await user.click(screen.getByRole('button', { name: 'Copy code' }));

        expect(screen.getByRole('button', { name: 'Copy code' })).toHaveTextContent('Copy failed');
    });

    it('goes back to "Copy" after two seconds', async () => {
        // user-event stalls under fake timers, so click with fireEvent and
        // stub the clipboard directly.
        Object.defineProperty(navigator, 'clipboard', {
            configurable: true,
            value: { writeText: vi.fn().mockResolvedValue(undefined) },
        });
        vi.useFakeTimers();
        render(<MarkdownView markdown={page} />);
        const button = screen.getByRole('button', { name: 'Copy code' });

        await act(async () => {
            fireEvent.click(button);
        });
        expect(button).toHaveTextContent('Copied!');

        act(() => {
            vi.advanceTimersByTime(2000);
        });
        expect(button).toHaveTextContent('Copy');
        expect(button).not.toHaveTextContent('Copied!');
    });
});
