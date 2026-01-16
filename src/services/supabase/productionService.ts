import { supabase } from '../../config/supabase';
import { ProductionBatch } from '../../types/production';

const TABLE_NAME = 'productionBatches';

// Helper: Convert date string to ISO format
const dateToISO = (dateString: string | undefined): string => {
  if (!dateString) return new Date().toISOString().split('T')[0];
  return dateString;
};

// Helper: Format date from database
const formatDate = (date: string | null | undefined): string => {
  if (!date) return new Date().toISOString().split('T')[0];
  if (typeof date === 'string') {
    // If it's already in YYYY-MM-DD format, return as is
    if (date.match(/^\d{4}-\d{2}-\d{2}$/)) return date;
    // Otherwise parse and format
    return new Date(date).toISOString().split('T')[0];
  }
  return new Date().toISOString().split('T')[0];
};

// Get all production batches
export const getProductionBatches = async (): Promise<ProductionBatch[]> => {
  try {
    const { data, error } = await supabase
      .from(TABLE_NAME)
      .select('*')
      .order('productionDate', { ascending: false });

    if (error) throw error;

    return (data || []).map(item => ({
      ...item,
      productionDate: formatDate(item.productionDate),
      approvalDate: formatDate(item.approvalDate)
    })) as ProductionBatch[];
  } catch (error) {
    console.error('Error fetching production batches:', error);
    throw error;
  }
};

// Get production batch by ID
export const getProductionBatch = async (id: string): Promise<ProductionBatch | null> => {
  try {
    const { data, error } = await supabase
      .from(TABLE_NAME)
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null; // Not found
      throw error;
    }

    if (!data) return null;

    return {
      ...data,
      productionDate: formatDate(data.productionDate),
      approvalDate: formatDate(data.approvalDate)
    } as ProductionBatch;
  } catch (error) {
    console.error('Error fetching production batch:', error);
    throw error;
  }
};

// Create a new production batch
export const createProductionBatch = async (batch: Omit<ProductionBatch, 'id'>): Promise<string> => {
  try {
    // Generate batch number if not provided
    const batchNumber = batch.batchNumber || `BATCH-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
    
    // Set defaults for required fields
    const batchData = {
      batchNumber,
      productionDate: dateToISO(batch.productionDate),
      productType: batch.productType,
      targetQuantity: batch.targetQuantity || 0,
      actualQuantity: batch.actualQuantity ?? batch.targetQuantity ?? 0, // Default to targetQuantity if not provided
      productionLine: batch.productionLine || 'Line A',
      shift: batch.shift || 'morning',
      status: batch.status || 'planning',
      rawMaterials: batch.rawMaterials || {
        sachetBags: 0,
        caps: 0,
        labels: 0,
        waterUsed: 0
      },
      waste: batch.waste || {
        damagedSachets: 0,
        rejectedQuantity: 0,
        wastePercentage: 0
      },
      notes: batch.notes || '',
      createdBy: batch.createdBy || 'System',
      approvalDate: batch.approvalDate ? dateToISO(batch.approvalDate) : null,
      approvedBy: batch.approvedBy || null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from(TABLE_NAME)
      .insert([batchData])
      .select('id')
      .single();

    if (error) {
      console.error('Supabase error details:', error);
      console.error('Data being inserted:', batchData);
      console.error('Error message:', error.message);
      console.error('Error code:', error.code);
      console.error('Error details:', error.details);
      throw error;
    }

    return data.id;
  } catch (error) {
    console.error('Error creating production batch:', error);
    throw error;
  }
};

// Update a production batch
export const updateProductionBatch = async (
  id: string,
  updates: Partial<ProductionBatch>
): Promise<void> => {
  try {
    const updateData: any = {
      ...updates,
      updatedAt: new Date().toISOString()
    };

    // Convert date strings
    if (updates.productionDate) {
      updateData.productionDate = dateToISO(updates.productionDate);
    }
    if (updates.approvalDate !== undefined) {
      updateData.approvalDate = updates.approvalDate ? dateToISO(updates.approvalDate) : null;
    }

    const { error } = await supabase
      .from(TABLE_NAME)
      .update(updateData)
      .eq('id', id);

    if (error) throw error;
  } catch (error) {
    console.error('Error updating production batch:', error);
    throw error;
  }
};

// Delete a production batch
export const deleteProductionBatch = async (id: string): Promise<void> => {
  try {
    const { error } = await supabase
      .from(TABLE_NAME)
      .delete()
      .eq('id', id);

    if (error) throw error;
  } catch (error) {
    console.error('Error deleting production batch:', error);
    throw error;
  }
};

// Subscribe to production batches (real-time updates)
export const subscribeToProductionBatches = (
  callback: (batches: ProductionBatch[]) => void,
  filters?: { status?: string; productType?: string }
): (() => void) => {
  // Build the filter string for Supabase realtime
  let filter = '*';
  if (filters?.status) {
    filter = `status=eq.${filters.status}`;
  }
  if (filters?.productType) {
    filter = filter === '*' 
      ? `productType=eq.${filters.productType}` 
      : `${filter}&productType=eq.${filters.productType}`;
  }

  // Subscribe to changes
  const channel = supabase
    .channel('productionBatches')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: TABLE_NAME,
        filter: filter === '*' ? undefined : filter
      },
      async () => {
        // Fetch latest data when changes occur
        const batches = await getProductionBatches();
        callback(batches);
      }
    )
    .subscribe();

  // Initial fetch
  getProductionBatches().then(callback);

  // Return unsubscribe function
  return () => {
    supabase.removeChannel(channel);
  };
};
