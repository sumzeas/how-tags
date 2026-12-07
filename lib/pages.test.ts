import { beforeEach, describe, expect, it, vi } from 'vitest';

const query = vi.fn();
vi.mock('@/lib/db', () => ({ default: { query } }));

const { getPageMarkdown } = await import('./pages');

beforeEach(() => {
    query.mockReset();
});

describe('getPageMarkdown', () => {
    it('returns the markdown when the page exists', async () => {
        query.mockResolvedValue({ rows: [{ markdown: '# Hello' }] });
        await expect(getPageMarkdown('1')).resolves.toBe('# Hello');
    });

    it('returns undefined when the page does not exist', async () => {
        query.mockResolvedValue({ rows: [] });
        await expect(getPageMarkdown('999')).resolves.toBeUndefined();
    });

    it('passes the pid as a query parameter, not in the SQL text', async () => {
        query.mockResolvedValue({ rows: [] });
        await getPageMarkdown('42');
        const [sql, params] = query.mock.calls[0];
        expect(sql).toContain('$1');
        expect(sql).not.toContain('42');
        expect(params).toEqual(['42']);
    });

    it.each(['abc', '', '-1', '1.5', "1'; DROP TABLE pages; --"])(
        'returns undefined without querying for a non-numeric pid %j',
        async (pid) => {
            await expect(getPageMarkdown(pid)).resolves.toBeUndefined();
            expect(query).not.toHaveBeenCalled();
        }
    );

    it('lets database errors propagate', async () => {
        query.mockRejectedValue(new Error('connection refused'));
        await expect(getPageMarkdown('1')).rejects.toThrow('connection refused');
    });
});
