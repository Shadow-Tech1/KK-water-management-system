import { supabase } from '../../config/supabase';
import { InventoryItem } from '../../types/inventory';

const TABLE_NAME = 'inventoryItems';

// Helper functions for date formatting
const formatDate = (date: string | null | undefined): string => {
  if (!date) return new Date().toISOString().split('T')[0];
  if (typeof date === 'string' && date.match(/^\d{4}-\d{2}-\d{2}$/)) return date;
  return new Date(date).toISOString().split('T')[0];
};

const dateToISO = (dateString: string): string => {
  if (!dateString) return new Date().toISOString().split('T')[0];
  return dateString;
};

// Get all inventory items
export const getInventoryItems = async (): Promise<InventoryItem[]> => {
  try {
    const { data, error } = await supabase
      .from(TABLE_NAME)
      .select('*')
      .order('lastUpdated', { ascending: false });

    if (error) throw error;

    return (data || []).map(item => ({
      ...item,
      expiryDate: formatDate(item.expiryDate),
      productionDate: formatDate(item.productionDate),
      lastUpdated: formatDate(item.lastUpdated)
    })) as InventoryItem[];
  } catch (error) {
    console.error('Error fetching inventory items:', error);
    throw error;
  }
};

// Get inventory item by ID
export const getInventoryItem = async (id: string): Promise<InventoryItem | null> => {
  try {
    const { data, error } = await supabase
      .from(TABLE_NAME)
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw error;
    }

    if (!data) return null;

    return {
      ...data,
      expiryDate: formatDate(data.expiryDate),
      productionDate: formatDate(data.productionDate),
      lastUpdated: formatDate(data.lastUpdated)
    } as InventoryItem;
  } catch (error) {
    console.error('Error fetching inventory item:', error);
    throw error;
  }
};

// Create a new inventory item
export const createInventoryItem = async (item: Omit<InventoryItem, 'id'>): Promise<string> => {
  try {
    const itemData = {
      ...item,
      expiryDate: dateToISO(item.expiryDate),
      productionDate: dateToISO(item.productionDate),
      lastUpdated: dateToISO(item.lastUpdated),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from(TABLE_NAME)
      .insert([itemData])
      .select('id')
      .single();

    if (error) throw error;
    return data.id;
  } catch (error) {
    console.error('Error creating inventory item:', error);
    throw error;
  }
};

// Update an inventory item
export const updateInventoryItem = async (
  id: string,
  updates: Partial<InventoryItem>
): Promise<void> => {
  try {
    const updateData: any = {
      ...updates,
      lastUpdated: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString()
    };

    if (updates.expiryDate) updateData.expiryDate = dateToISO(updates.expiryDate);
    if (updates.productionDate) updateData.productionDate = dateToISO(updates.productionDate);
    if (updates.lastUpdated) updateData.lastUpdated = dateToISO(updates.lastUpdated);

    const { error } = await supabase
      .from(TABLE_NAME)
      .update(updateData)
      .eq('id', id);

    if (error) throw error;
  } catch (error) {
    console.error('Error updating inventory item:', error);
    throw error;
  }
};

// Delete an inventory item
export const deleteInventoryItem = async (id: string): Promise<void> => {
  try {
    const { error } = await supabase
      .from(TABLE_NAME)
      .delete()
      .eq('id', id);

    if (error) throw error;
  } catch (error) {
    console.error('Error deleting inventory item:', error);
    throw error;
  }
};

// Update stock quantity
export const updateStockQuantity = async (
  id: string,
  quantityChange: number
): Promise<void> => {
  try {
    const item = await getInventoryItem(id);
    if (!item) throw new Error('Inventory item not found');

    const newStock = Math.max(0, item.currentStock + quantityChange);
    const newAvailableStock = Math.max(0, item.availableStock + quantityChange);

    await updateInventoryItem(id, {
      currentStock: newStock,
      availableStock: newAvailableStock
    });
  } catch (error) {
    console.error('Error updating stock quantity:', error);
    throw error;
  }
};

// Subscribe to inventory items (real-time updates)
export const subscribeToInventoryItems = (
  callback: (items: InventoryItem[]) => void,
  filters?: { location?: string; productType?: string; status?: string }
): (() => void) => {
  let filter = '*';
  if (filters) {
    const parts: string[] = [];
    if (filters.location) parts.push(`location=eq.${filters.location}`);
    if (filters.productType) parts.push(`productType=eq.${filters.productType}`);
    if (filters.status) parts.push(`status=eq.${filters.status}`);
    if (parts.length > 0) filter = parts.join('&');
  }

  const channel = supabase
    .channel('inventoryItems')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: TABLE_NAME,
        filter: filter === '*' ? undefined : filter
      },
      async () => {
        const items = await getInventoryItems();
        callback(items);
      }
    )
    .subscribe();

  getInventoryItems().then(callback);

  return () => {
    supabase.removeChannel(channel);
  };
};
