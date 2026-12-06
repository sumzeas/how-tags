import pool from '@/lib/db';

/**
 * Returns the markdown for the page with this pid, or undefined if no such
 * page exists. Database errors are thrown to the caller.
 */
export async function getPageMarkdown(pid: string): Promise<string | undefined> {
    // pages.pid is a bigint: anything that isn't a whole number can't be a page.
    if (!/^\d+$/.test(pid)) {
        return undefined;
    }

    const res = await pool.query<{ markdown: string }>(
        'SELECT markdown FROM pages WHERE pid = $1',
        [pid]
    );

    return res.rows[0]?.markdown;
}
