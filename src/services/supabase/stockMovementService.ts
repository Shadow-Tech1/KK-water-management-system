import { supabase } from '../../config/supabase';

const TABLE_NAME = 'stockMovements';

export interface StockMovement {
  id: string;
  movementType: 'inbound' | 'outbound' | 'transfer' | 'adjustment';
  productId: string;
  productName: string;
  productType: string;
  quantity: number;
  fromLocation?: string;
  toLocation?: string;
  reference?: string;
  date: string;
  notes?: string;
  createdAt?: string;
}

const formatDate = (date: string | null | undefined): string => {
  if (!date) return new Date().toISOString().split('T')[0];
  if (typeof date === 'string' && date.match(/^\d{4}-\d{2}-\d{2}$/)) return date;
  return new Date(date).toISOString().split('T')[0];
};

const dateToISO = (dateString: string): string => dateString || new Date().toISOString().split('T')[0];

export const createStockMovement = async (movement: Omit<StockMovement, 'id'>): Promise<string> => {
  const { data, error } = await supabase.from(TABLE_NAME).insert([{ ...movement, date: dateToISO(movement.date), createdAt: new Date().toISOString() }]).select('id').single();
  if (error) throw error;
  return data.id;
};

export const getStockMovements = async (): Promise<StockMovement[]> => {
  const { data, error } = await supabase.from(TABLE_NAME).select('*').order('date', { ascending: false }).order('createdAt', { ascending: false });
  if (error) throw error;
  return (data || []).map(item => ({ ...item, date: formatDate(item.date), createdAt: formatDate(item.createdAt) })) as StockMovement[];
};

export const getStockMovementsByProduct = async (productId: string): Promise<StockMovement[]> => {
  const { data, error } = await supabase.from(TABLE_NAME).select('*').eq('productId', productId).order('date', { ascending: false });
  if (error) throw error;
  return (data || []).map(item => ({ ...item, date: formatDate(item.date), createdAt: formatDate(item.createdAt) })) as StockMovement[];
};

export const subscribeToStockMovements = (callback: (movements: StockMovement[]) => void, filters?: { movementType?: string; productId?: string; dateFrom?: string; dateTo?: string }): (() => void) => {
  const channel = supabase.channel('stockMovements').on('postgres_changes', { event: '*', schema: 'public', table: TABLE_NAME }, async () => { callback(await getStockMovements()); }).subscribe();
  getStockMovements().then(callback);
  return () => supabase.removeChannel(channel);
};
