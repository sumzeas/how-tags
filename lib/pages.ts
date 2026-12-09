import pool from '@/lib/db';

/**
 * Returns the markdown for the page with this pid, or undefined if no such
 * page exists. Database errors are thrown to the caller.
 */
export async function getPageMarkdown(pid: string): Promise<string | undefined> {
    // pages.pid is text, so any string can be a pid. It's always passed as a
    // query parameter, never put in the SQL text.
    const res = await pool.query<{ markdown: string }>(
        'SELECT markdown FROM pages WHERE pid = $1',
        [pid]
    );

    return res.rows[0]?.markdown;
}
