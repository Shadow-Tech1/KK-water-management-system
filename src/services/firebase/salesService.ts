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
  onSnapshot,
  Timestamp,
  DocumentData,
  Query,
  QueryConstraint
} from 'firebase/firestore';
import { db } from '../../config/firebase';
import { SalesRecord } from '../../types/sales';

const COLLECTION_NAME = 'salesRecords';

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

// Get all sales records
export const getSalesRecords = async (): Promise<SalesRecord[]> => {
  try {
    const q = query(collection(db, COLLECTION_NAME), orderBy('date', 'desc'));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      date: timestampToDate(doc.data().date)
    })) as SalesRecord[];
  } catch (error) {
    console.error('Error fetching sales records:', error);
    throw error;
  }
};

// Get sales record by ID
export const getSalesRecord = async (id: string): Promise<SalesRecord | null> => {
  try {
    const docRef = doc(db, COLLECTION_NAME, id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return {
        id: docSnap.id,
        ...docSnap.data(),
        date: timestampToDate(docSnap.data().date)
      } as SalesRecord;
    }
    return null;
  } catch (error) {
    console.error('Error fetching sales record:', error);
    throw error;
  }
};

// Create a new sales record
export const createSalesRecord = async (record: Omit<SalesRecord, 'id'>): Promise<string> => {
  try {
    const recordData = {
      ...record,
      date: dateToTimestamp(record.date),
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    };
    const docRef = await addDoc(collection(db, COLLECTION_NAME), recordData);
    return docRef.id;
  } catch (error) {
    console.error('Error creating sales record:', error);
    throw error;
  }
};

// Update a sales record
export const updateSalesRecord = async (
  id: string, 
  updates: Partial<SalesRecord>
): Promise<void> => {
  try {
    const docRef = doc(db, COLLECTION_NAME, id);
    const updateData: any = {
      ...updates,
      updatedAt: Timestamp.now()
    };
    
    // Convert date string to timestamp
    if (updates.date) {
      updateData.date = dateToTimestamp(updates.date);
    }
    
    await updateDoc(docRef, updateData);
  } catch (error) {
    console.error('Error updating sales record:', error);
    throw error;
  }
};

// Delete a sales record
export const deleteSalesRecord = async (id: string): Promise<void> => {
  try {
    const docRef = doc(db, COLLECTION_NAME, id);
    await deleteDoc(docRef);
  } catch (error) {
    console.error('Error deleting sales record:', error);
    throw error;
  }
};

// Get sales records by date range
export const getSalesRecordsByDateRange = async (
  startDate: string, 
  endDate: string
): Promise<SalesRecord[]> => {
  try {
    const start = dateToTimestamp(startDate);
    const end = dateToTimestamp(endDate);
    
    const q = query(
      collection(db, COLLECTION_NAME),
      where('date', '>=', start),
      where('date', '<=', end),
      orderBy('date', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      date: timestampToDate(doc.data().date)
    })) as SalesRecord[];
  } catch (error) {
    console.error('Error fetching sales records by date range:', error);
    throw error;
  }
};

// Subscribe to sales records (real-time updates)
export const subscribeToSalesRecords = (
  callback: (records: SalesRecord[]) => void,
  filters?: { status?: string; product?: string; dateFrom?: string; dateTo?: string }
): (() => void) => {
  let q: Query<DocumentData> = collection(db, COLLECTION_NAME);
  
  const constraints: QueryConstraint[] = [orderBy('date', 'desc')];
  
  if (filters?.status) {
    constraints.push(where('status', '==', filters.status));
  }
  
  if (filters?.product) {
    constraints.push(where('product', '==', filters.product));
  }
  
  if (filters?.dateFrom) {
    constraints.push(where('date', '>=', Timestamp.fromDate(new Date(filters.dateFrom))));
  }
  
  if (filters?.dateTo) {
    constraints.push(where('date', '<=', Timestamp.fromDate(new Date(filters.dateTo))));
  }
  
  q = query(q, ...constraints);
  
  return onSnapshot(q, (querySnapshot) => {
    const records = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      date: timestampToDate(doc.data().date)
    })) as SalesRecord[];
    callback(records);
  });
};
