import { supabase } from '../../config/supabase';
import { SalesRecord } from '../../types/sales';

const TABLE_NAME = 'salesRecords';

const formatDate = (date: string | null | undefined): string => {
  if (!date) return new Date().toISOString().split('T')[0];
  if (typeof date === 'string' && date.match(/^\d{4}-\d{2}-\d{2}$/)) return date;
  return new Date(date).toISOString().split('T')[0];
};

const dateToISO = (dateString: string): string => dateString || new Date().toISOString().split('T')[0];

export const getSalesRecords = async (): Promise<SalesRecord[]> => {
  const { data, error } = await supabase.from(TABLE_NAME).select('*').order('date', { ascending: false });
  if (error) throw error;
  return (data || []).map(item => ({ ...item, date: formatDate(item.date) })) as SalesRecord[];
};

export const getSalesRecord = async (id: string): Promise<SalesRecord | null> => {
  const { data, error } = await supabase.from(TABLE_NAME).select('*').eq('id', id).single();
  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }
  return data ? { ...data, date: formatDate(data.date) } as SalesRecord : null;
};

export const createSalesRecord = async (record: Omit<SalesRecord, 'id'>): Promise<string> => {
  const { data, error } = await supabase.from(TABLE_NAME).insert([{ ...record, date: dateToISO(record.date), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }]).select('id').single();
  if (error) throw error;
  return data.id;
};

export const updateSalesRecord = async (id: string, updates: Partial<SalesRecord>): Promise<void> => {
  const updateData: any = { ...updates, updatedAt: new Date().toISOString() };
  if (updates.date) updateData.date = dateToISO(updates.date);
  const { error } = await supabase.from(TABLE_NAME).update(updateData).eq('id', id);
  if (error) throw error;
};

export const deleteSalesRecord = async (id: string): Promise<void> => {
  const { error } = await supabase.from(TABLE_NAME).delete().eq('id', id);
  if (error) throw error;
};

export const getSalesRecordsByDateRange = async (startDate: string, endDate: string): Promise<SalesRecord[]> => {
  const { data, error } = await supabase.from(TABLE_NAME).select('*').gte('date', startDate).lte('date', endDate).order('date', { ascending: false });
  if (error) throw error;
  return (data || []).map(item => ({ ...item, date: formatDate(item.date) })) as SalesRecord[];
};

export const subscribeToSalesRecords = (callback: (records: SalesRecord[]) => void, filters?: { status?: string; product?: string; dateFrom?: string; dateTo?: string }): (() => void) => {
  const channel = supabase.channel('salesRecords').on('postgres_changes', { event: '*', schema: 'public', table: TABLE_NAME }, async () => { callback(await getSalesRecords()); }).subscribe();
  getSalesRecords().then(callback);
  return () => supabase.removeChannel(channel);
};
