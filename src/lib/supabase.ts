import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

let client: SupabaseClient | null = null;
if (url && key) {
  try {
    client = createClient(url, key);
  } catch {
    client = null;
  }
}

export const supabase = client;
export const dbEnabled = client !== null;

export async function dbSelect<T>(table: string, order = 'created_at'): Promise<T[] | null> {
  if (!client) return null;
  const { data, error } = await client.from(table).select('*').order(order);
  if (error) {
    console.error('db select failed', table, error.message);
    return null;
  }
  return (data ?? []) as T[];
}

export async function dbInsert<T>(table: string, row: Record<string, unknown>): Promise<T | null> {
  if (!client) return null;
  const { data, error } = await client.from(table).insert(row).select().maybeSingle();
  if (error) {
    console.error('db insert failed', table, error.message);
    return null;
  }
  return data as T;
}
