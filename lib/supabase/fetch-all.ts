/**
 * Supabase returns at most 1000 rows per request (`max_rows`), silently. These helpers read everything.
 * Queries must have a stable order, or pages can overlap.
 */
export const PAGE_SIZE = 1000;
const ID_CHUNK = 100; // `in (...)` lists travel in the URL

type Page<T> = PromiseLike<{ data: T[] | null; error: { message: string } | null }>;

export async function fetchAll<T>(query: (from: number, to: number) => Page<T>, max = 100_000): Promise<T[]> {
  const rows: T[] = [];
  while (rows.length < max) {
    const { data, error } = await query(rows.length, Math.min(rows.length + PAGE_SIZE, max) - 1);
    if (error) throw new Error(error.message);
    if (!data?.length) break;
    rows.push(...data);
    if (data.length < PAGE_SIZE) break;
  }
  return rows;
}

export async function fetchAllByIds<T>(ids: string[], query: (chunk: string[], from: number, to: number) => Page<T>): Promise<T[]> {
  const rows: T[] = [];
  for (let i = 0; i < ids.length; i += ID_CHUNK) {
    const chunk = ids.slice(i, i + ID_CHUNK);
    rows.push(...(await fetchAll<T>((from, to) => query(chunk, from, to))));
  }
  return rows;
}
