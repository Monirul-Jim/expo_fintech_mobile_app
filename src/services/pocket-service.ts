import { supabase } from '@/lib/supabase';
import type { Pocket } from '@/types/pocket';

type PocketRow = {
  id: string;
  name: string;
  icon: string;
  color: Pocket['color'];
  saved_cents: number;
  target_cents: number | null;
};

function toPocket(row: PocketRow): Pocket {
  return {
    id: row.id,
    name: row.name,
    icon: row.icon,
    color: row.color,
    savedCents: row.saved_cents,
    targetCents: row.target_cents ?? undefined,
  };
}

export async function listPockets(userId: string): Promise<Pocket[]> {
  const { data, error } = await supabase
    .from('pockets')
    .select('id, name, icon, color, saved_cents, target_cents')
    .eq('user_id', userId)
    .order('created_at', { ascending: true });
  if (error) throw error;

  return data.map(toPocket);
}

export async function createPocket(
  userId: string,
  input: { name: string; icon: string; color: Pocket['color']; targetCents?: number },
): Promise<Pocket> {
  const { data, error } = await supabase
    .from('pockets')
    .insert({
      user_id: userId,
      name: input.name,
      icon: input.icon,
      color: input.color,
      target_cents: input.targetCents ?? null,
    })
    .select('id, name, icon, color, saved_cents, target_cents')
    .single();
  if (error) throw error;

  return toPocket(data);
}

/** Atomic server-side increment (see the `increment_pocket_saved` migration) — safe under concurrent writes. */
export async function contributeToPocket(pocketId: string, amountCents: number): Promise<Pocket> {
  const { data, error } = await supabase
    .rpc('increment_pocket_saved', { p_pocket_id: pocketId, p_amount: amountCents })
    .single();
  if (error) throw error;

  return toPocket(data as PocketRow);
}

export async function deletePocket(pocketId: string): Promise<void> {
  const { error } = await supabase.from('pockets').delete().eq('id', pocketId);
  if (error) throw error;
}
