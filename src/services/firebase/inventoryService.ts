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
import { InventoryItem } from '../../types/inventory';

const COLLECTION_NAME = 'inventoryItems';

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

// Get all inventory items
export const getInventoryItems = async (): Promise<InventoryItem[]> => {
  try {
    const q = query(collection(db, COLLECTION_NAME), orderBy('lastUpdated', 'desc'));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      expiryDate: timestampToDate(doc.data().expiryDate),
      productionDate: timestampToDate(doc.data().productionDate),
      lastUpdated: timestampToDate(doc.data().lastUpdated)
    })) as InventoryItem[];
  } catch (error) {
    console.error('Error fetching inventory items:', error);
    throw error;
  }
};

// Get inventory item by ID
export const getInventoryItem = async (id: string): Promise<InventoryItem | null> => {
  try {
    const docRef = doc(db, COLLECTION_NAME, id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        ...data,
        expiryDate: timestampToDate(data.expiryDate),
        productionDate: timestampToDate(data.productionDate),
        lastUpdated: timestampToDate(data.lastUpdated)
      } as InventoryItem;
    }
    return null;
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
      expiryDate: dateToTimestamp(item.expiryDate),
      productionDate: dateToTimestamp(item.productionDate),
      lastUpdated: dateToTimestamp(item.lastUpdated),
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    };
    const docRef = await addDoc(collection(db, COLLECTION_NAME), itemData);
    return docRef.id;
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
    const docRef = doc(db, COLLECTION_NAME, id);
    const updateData: any = {
      ...updates,
      lastUpdated: new Date().toISOString().split('T')[0],
      updatedAt: Timestamp.now()
    };
    
    // Convert date strings to timestamps
    if (updates.expiryDate) {
      updateData.expiryDate = dateToTimestamp(updates.expiryDate);
    }
    if (updates.productionDate) {
      updateData.productionDate = dateToTimestamp(updates.productionDate);
    }
    if (updates.lastUpdated) {
      updateData.lastUpdated = dateToTimestamp(updates.lastUpdated);
    }
    
    await updateDoc(docRef, updateData);
  } catch (error) {
    console.error('Error updating inventory item:', error);
    throw error;
  }
};

// Delete an inventory item
export const deleteInventoryItem = async (id: string): Promise<void> => {
  try {
    const docRef = doc(db, COLLECTION_NAME, id);
    await deleteDoc(docRef);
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
  let q: Query<DocumentData> = collection(db, COLLECTION_NAME);
  
  const constraints: QueryConstraint[] = [orderBy('lastUpdated', 'desc')];
  
  if (filters?.location) {
    constraints.push(where('location', '==', filters.location));
  }
  
  if (filters?.productType) {
    constraints.push(where('productType', '==', filters.productType));
  }
  
  if (filters?.status) {
    constraints.push(where('status', '==', filters.status));
  }
  
  q = query(q, ...constraints);
  
  return onSnapshot(q, (querySnapshot) => {
    const items = querySnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        expiryDate: timestampToDate(data.expiryDate),
        productionDate: timestampToDate(data.productionDate),
        lastUpdated: timestampToDate(data.lastUpdated)
      };
    }) as InventoryItem[];
    callback(items);
  });
};
