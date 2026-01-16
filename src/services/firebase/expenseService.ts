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

const COLLECTION_NAME = 'expenses';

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

// Get all expense records
export const getExpenseRecords = async (): Promise<ExpenseRecord[]> => {
  try {
    const q = query(collection(db, COLLECTION_NAME), orderBy('date', 'desc'));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      date: timestampToDate(doc.data().date),
      createdAt: timestampToDate(doc.data().createdAt),
      updatedAt: timestampToDate(doc.data().updatedAt)
    })) as ExpenseRecord[];
  } catch (error) {
    console.error('Error fetching expense records:', error);
    throw error;
  }
};

// Get expense record by ID
export const getExpenseRecord = async (id: string): Promise<ExpenseRecord | null> => {
  try {
    const docRef = doc(db, COLLECTION_NAME, id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        ...data,
        date: timestampToDate(data.date),
        createdAt: timestampToDate(data.createdAt),
        updatedAt: timestampToDate(data.updatedAt)
      } as ExpenseRecord;
    }
    return null;
  } catch (error) {
    console.error('Error fetching expense record:', error);
    throw error;
  }
};

// Create a new expense record
export const createExpenseRecord = async (record: Omit<ExpenseRecord, 'id'>): Promise<string> => {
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
    console.error('Error creating expense record:', error);
    throw error;
  }
};

// Update an expense record
export const updateExpenseRecord = async (
  id: string, 
  updates: Partial<ExpenseRecord>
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
    console.error('Error updating expense record:', error);
    throw error;
  }
};

// Delete an expense record
export const deleteExpenseRecord = async (id: string): Promise<void> => {
  try {
    const docRef = doc(db, COLLECTION_NAME, id);
    await deleteDoc(docRef);
  } catch (error) {
    console.error('Error deleting expense record:', error);
    throw error;
  }
};

// Get expenses by date range
export const getExpensesByDateRange = async (
  startDate: string, 
  endDate: string
): Promise<ExpenseRecord[]> => {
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
      date: timestampToDate(doc.data().date),
      createdAt: timestampToDate(doc.data().createdAt),
      updatedAt: timestampToDate(doc.data().updatedAt)
    })) as ExpenseRecord[];
  } catch (error) {
    console.error('Error fetching expenses by date range:', error);
    throw error;
  }
};

// Subscribe to expense records (real-time updates)
export const subscribeToExpenseRecords = (
  callback: (records: ExpenseRecord[]) => void,
  filters?: { status?: string; category?: string; dateFrom?: string; dateTo?: string }
): (() => void) => {
  let q: Query<DocumentData> = collection(db, COLLECTION_NAME);
  
  const constraints: QueryConstraint[] = [orderBy('date', 'desc')];
  
  if (filters?.status) {
    constraints.push(where('status', '==', filters.status));
  }
  
  if (filters?.category) {
    constraints.push(where('category', '==', filters.category));
  }
  
  if (filters?.dateFrom) {
    constraints.push(where('date', '>=', Timestamp.fromDate(new Date(filters.dateFrom))));
  }
  
  if (filters?.dateTo) {
    constraints.push(where('date', '<=', Timestamp.fromDate(new Date(filters.dateTo))));
  }
  
  q = query(q, ...constraints);
  
  return onSnapshot(q, (querySnapshot) => {
    const records = querySnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        date: timestampToDate(data.date),
        createdAt: timestampToDate(data.createdAt),
        updatedAt: timestampToDate(data.updatedAt)
      };
    }) as ExpenseRecord[];
    callback(records);
  });
};
