export interface InventoryItem {
  id: string;
  productCode: string;
  productName: string;
  productType: '500ml' | '1L' | '5L' | '10L';
  batchNumber: string;
  location: 'factory' | 'warehouse' | 'vehicle' | 'retail';
  currentStock: number;
  reservedStock: number;
  availableStock: number;
  minStockLevel: number;
  maxStockLevel: number;
  unitCost: number;
  sellingPrice: number;
  expiryDate: string;
  productionDate: string;
  supplier: string;
  status: 'active' | 'expired' | 'damaged' | 'reserved';
  lastUpdated: string;
  notes?: string;
}
