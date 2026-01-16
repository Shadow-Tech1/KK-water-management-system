import { 
  collection, 
  doc, 
  addDoc, 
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

const COLLECTION_NAME = 'stockMovements';

export interface StockMovement {
  id: string;
  movementType: 'inbound' | 'outbound' | 'transfer' | 'adjustment';
  productId: string;
  productName: string;
  productType: string;
  quantity: number;
  fromLocation?: string;
  toLocation?: string;
  reference?: string; // PO number, sales order, etc.
  date: string;
  notes?: string;
  createdAt?: string;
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

// Create a new stock movement
export const createStockMovement = async (movement: Omit<StockMovement, 'id'>): Promise<string> => {
  try {
    const movementData = {
      ...movement,
      date: dateToTimestamp(movement.date),
      createdAt: Timestamp.now()
    };
    const docRef = await addDoc(collection(db, COLLECTION_NAME), movementData);
    return docRef.id;
  } catch (error) {
    console.error('Error creating stock movement:', error);
    throw error;
  }
};

// Get all stock movements
export const getStockMovements = async (): Promise<StockMovement[]> => {
  try {
    const q = query(collection(db, COLLECTION_NAME), orderBy('date', 'desc'), orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      date: timestampToDate(doc.data().date),
      createdAt: timestampToDate(doc.data().createdAt)
    })) as StockMovement[];
  } catch (error) {
    console.error('Error fetching stock movements:', error);
    throw error;
  }
};

// Get stock movements by product
export const getStockMovementsByProduct = async (productId: string): Promise<StockMovement[]> => {
  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      where('productId', '==', productId),
      orderBy('date', 'desc')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      date: timestampToDate(doc.data().date),
      createdAt: timestampToDate(doc.data().createdAt)
    })) as StockMovement[];
  } catch (error) {
    console.error('Error fetching stock movements by product:', error);
    throw error;
  }
};

// Subscribe to stock movements (real-time updates)
export const subscribeToStockMovements = (
  callback: (movements: StockMovement[]) => void,
  filters?: { movementType?: string; productId?: string; dateFrom?: string; dateTo?: string }
): (() => void) => {
  let q: Query<DocumentData> = collection(db, COLLECTION_NAME);
  
  const constraints: QueryConstraint[] = [orderBy('date', 'desc')];
  
  if (filters?.movementType) {
    constraints.push(where('movementType', '==', filters.movementType));
  }
  
  if (filters?.productId) {
    constraints.push(where('productId', '==', filters.productId));
  }
  
  if (filters?.dateFrom) {
    constraints.push(where('date', '>=', Timestamp.fromDate(new Date(filters.dateFrom))));
  }
  
  if (filters?.dateTo) {
    constraints.push(where('date', '<=', Timestamp.fromDate(new Date(filters.dateTo))));
  }
  
  q = query(q, ...constraints);
  
  return onSnapshot(q, (querySnapshot) => {
    const movements = querySnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        date: timestampToDate(data.date),
        createdAt: timestampToDate(data.createdAt)
      };
    }) as StockMovement[];
    callback(movements);
  });
};
