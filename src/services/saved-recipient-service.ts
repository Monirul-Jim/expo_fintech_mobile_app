import { supabase } from '@/lib/supabase';
import type { AccountLookupResult } from '@/services/account-directory-service';

type SavedRecipientRow = {
  recipient_id: string;
  full_name: string;
  account_number: string;
  bank_name: string | null;
};

export async function listSavedRecipients(): Promise<AccountLookupResult[]> {
  const { data, error } = await supabase.rpc('list_saved_recipients');
  if (error) throw error;

  return (data as SavedRecipientRow[]).map((row) => ({
    userId: row.recipient_id,
    fullName: row.full_name,
    accountNumber: row.account_number,
    bankName: row.bank_name,
  }));
}

export async function saveRecipient(ownerId: string, recipientId: string): Promise<void> {
  const { error } = await supabase
    .from('saved_recipients')
    .upsert({ owner_id: ownerId, recipient_id: recipientId }, { onConflict: 'owner_id,recipient_id' });
  if (error) throw error;
}

export async function unsaveRecipient(ownerId: string, recipientId: string): Promise<void> {
  const { error } = await supabase
    .from('saved_recipients')
    .delete()
    .eq('owner_id', ownerId)
    .eq('recipient_id', recipientId);
  if (error) throw error;
}
