import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  limit,
  onSnapshot,
  Timestamp,
  DocumentData,
  Query,
  QueryConstraint
} from 'firebase/firestore';
import { db } from '../../config/firebase';
import { ProductionBatch } from '../../types/production';

const COLLECTION_NAME = 'productionBatches';

// Convert Firestore timestamp to date string
const timestampToDate = (timestamp: Timestamp | string | undefined): string => {
  if (!timestamp) return new Date().toISOString().split('T')[0];
  if (typeof timestamp === 'string') return timestamp;
  return timestamp.toDate().toISOString().split('T')[0];
};

// Convert date string to Firestore timestamp
const dateToTimestamp = (dateString: string): Timestamp => {
  return Timestamp.fromDate(new Date(dateString));
};

// Get all production batches
export const getProductionBatches = async (): Promise<ProductionBatch[]> => {
  try {
    const q = query(collection(db, COLLECTION_NAME), orderBy('productionDate', 'desc'));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      productionDate: timestampToDate(doc.data().productionDate),
      approvalDate: timestampToDate(doc.data().approvalDate)
    })) as ProductionBatch[];
  } catch (error) {
    console.error('Error fetching production batches:', error);
    throw error;
  }
};

// Get production batch by ID
export const getProductionBatch = async (id: string): Promise<ProductionBatch | null> => {
  try {
    const docRef = doc(db, COLLECTION_NAME, id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return {
        id: docSnap.id,
        ...docSnap.data(),
        productionDate: timestampToDate(docSnap.data().productionDate),
        approvalDate: timestampToDate(docSnap.data().approvalDate)
      } as ProductionBatch;
    }
    return null;
  } catch (error) {
    console.error('Error fetching production batch:', error);
    throw error;
  }
};

// Create a new production batch
export const createProductionBatch = async (batch: Omit<ProductionBatch, 'id'>): Promise<string> => {
  try {
    const batchData = {
      ...batch,
      productionDate: dateToTimestamp(batch.productionDate),
      approvalDate: batch.approvalDate ? dateToTimestamp(batch.approvalDate) : null,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    };
    const docRef = await addDoc(collection(db, COLLECTION_NAME), batchData);
    return docRef.id;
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
    const docRef = doc(db, COLLECTION_NAME, id);
    const updateData: any = {
      ...updates,
      updatedAt: Timestamp.now()
    };
    
    // Convert date strings to timestamps
    if (updates.productionDate) {
      updateData.productionDate = dateToTimestamp(updates.productionDate);
    }
    if (updates.approvalDate) {
      updateData.approvalDate = dateToTimestamp(updates.approvalDate);
    }
    
    await updateDoc(docRef, updateData);
  } catch (error) {
    console.error('Error updating production batch:', error);
    throw error;
  }
};

// Delete a production batch
export const deleteProductionBatch = async (id: string): Promise<void> => {
  try {
    const docRef = doc(db, COLLECTION_NAME, id);
    await deleteDoc(docRef);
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
  let q: Query<DocumentData> = collection(db, COLLECTION_NAME);
  
  const constraints: QueryConstraint[] = [orderBy('productionDate', 'desc')];
  
  if (filters?.status) {
    constraints.push(where('status', '==', filters.status));
  }
  
  if (filters?.productType) {
    constraints.push(where('productType', '==', filters.productType));
  }
  
  q = query(q, ...constraints);
  
  return onSnapshot(q, (querySnapshot) => {
    const batches = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      productionDate: timestampToDate(doc.data().productionDate),
      approvalDate: timestampToDate(doc.data().approvalDate)
    })) as ProductionBatch[];
    callback(batches);
  });
};
