export interface ProductionBatch {
  id: string;
  batchNumber: string;
  productionDate: string;
  productType: '500ml' | '1L' | '5L' | '10L';
  targetQuantity: number;
  actualQuantity: number;
  productionLine: string;
  shift: 'morning' | 'afternoon' | 'night';
  status: 'planning' | 'in_progress' | 'completed' | 'approved' | 'rejected';
  rawMaterials: {
    sachetBags: number;
    caps: number;
    labels: number;
    waterUsed: number; // in liters
  };
  waste: {
    damagedSachets: number;
    rejectedQuantity: number;
    wastePercentage: number;
  };
  notes: string;
  createdBy: string;
  approvedBy?: string;
  approvalDate?: string;
}
