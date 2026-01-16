import { supabase } from '../../config/supabase';

const TABLE_NAME = 'expenses';

export interface ExpenseRecord {
  id: string;
  date: string;
  category: string;
  description: string;
  amount: number;
  paymentMethod: 'cash' | 'card' | 'bank_transfer';
  vendor?: string;
  invoiceNumber?: string;
  status: 'completed' | 'pending' | 'cancelled';
  createdAt?: string;
  updatedAt?: string;
}

const formatDate = (date: string | null | undefined): string => {
  if (!date) return new Date().toISOString().split('T')[0];
  if (typeof date === 'string' && date.match(/^\d{4}-\d{2}-\d{2}$/)) return date;
  return new Date(date).toISOString().split('T')[0];
};

const dateToISO = (dateString: string): string => dateString || new Date().toISOString().split('T')[0];

export const getExpenseRecords = async (): Promise<ExpenseRecord[]> => {
  const { data, error } = await supabase.from(TABLE_NAME).select('*').order('date', { ascending: false });
  if (error) throw error;
  return (data || []).map(item => ({ ...item, date: formatDate(item.date), createdAt: formatDate(item.createdAt), updatedAt: formatDate(item.updatedAt) })) as ExpenseRecord[];
};

export const getExpenseRecord = async (id: string): Promise<ExpenseRecord | null> => {
  const { data, error } = await supabase.from(TABLE_NAME).select('*').eq('id', id).single();
  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }
  return data ? { ...data, date: formatDate(data.date), createdAt: formatDate(data.createdAt), updatedAt: formatDate(data.updatedAt) } as ExpenseRecord : null;
};

export const createExpenseRecord = async (record: Omit<ExpenseRecord, 'id'>): Promise<string> => {
  const { data, error } = await supabase.from(TABLE_NAME).insert([{ ...record, date: dateToISO(record.date), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }]).select('id').single();
  if (error) throw error;
  return data.id;
};

export const updateExpenseRecord = async (id: string, updates: Partial<ExpenseRecord>): Promise<void> => {
  const updateData: any = { ...updates, updatedAt: new Date().toISOString() };
  if (updates.date) updateData.date = dateToISO(updates.date);
  const { error } = await supabase.from(TABLE_NAME).update(updateData).eq('id', id);
  if (error) throw error;
};

export const deleteExpenseRecord = async (id: string): Promise<void> => {
  const { error } = await supabase.from(TABLE_NAME).delete().eq('id', id);
  if (error) throw error;
};

export const getExpensesByDateRange = async (startDate: string, endDate: string): Promise<ExpenseRecord[]> => {
  const { data, error } = await supabase.from(TABLE_NAME).select('*').gte('date', startDate).lte('date', endDate).order('date', { ascending: false });
  if (error) throw error;
  return (data || []).map(item => ({ ...item, date: formatDate(item.date), createdAt: formatDate(item.createdAt), updatedAt: formatDate(item.updatedAt) })) as ExpenseRecord[];
};

export const subscribeToExpenseRecords = (callback: (records: ExpenseRecord[]) => void, filters?: { status?: string; category?: string; dateFrom?: string; dateTo?: string }): (() => void) => {
  const channel = supabase.channel('expenses').on('postgres_changes', { event: '*', schema: 'public', table: TABLE_NAME }, async () => { callback(await getExpenseRecords()); }).subscribe();
  getExpenseRecords().then(callback);
  return () => supabase.removeChannel(channel);
};
