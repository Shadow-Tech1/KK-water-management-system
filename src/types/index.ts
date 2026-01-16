export type Role = 
  | 'admin' 
  | 'production_operator' 
  | 'production_supervisor'
  | 'qc_officer' 
  | 'warehouse_clerk'
  | 'dispatch_officer' 
  | 'driver'
  | 'finance_officer' 
  | 'executive';

export type Permission = 
  // System permissions
  | 'system.admin'
  | 'system.settings'
  | 'system.users'
  | 'system.audit'
  
  // Production permissions
  | 'production.create_batch'
  | 'production.start_batch'
  | 'production.complete_batch'
  | 'production.approve_batch'
  | 'production.view_production'
  
  // QC permissions
  | 'qc.create_test'
  | 'qc.approve_test'
  | 'qc.fail_test'
  | 'qc.view_qc'
  
  // Inventory permissions
  | 'inventory.view_inventory'
  | 'inventory.adjust_inventory'
  | 'inventory.create_movement'
  | 'inventory.cycle_count'
  | 'inventory.reconcile'
  
  // Dispatch permissions
  | 'dispatch.create_shipment'
  | 'dispatch.assign_driver'
  | 'dispatch.track_shipment'
  | 'dispatch.view_dispatch'
  
  // Driver permissions
  | 'driver.accept_shipment'
  | 'driver.update_location'
  | 'driver.complete_delivery'
  | 'driver.view_assignments'
  
  // Finance permissions
  | 'finance.view_reports'
  | 'finance.export_data'
  | 'finance.approve_transactions'
  
  // Executive permissions
  | 'executive.view_dashboard'
  | 'executive.view_kpis'
  | 'executive.approve_exceptions';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  lastLogin: Date;
  permissions: Permission[];
  isActive: boolean;
  department?: string;
  phone?: string;
  employeeId?: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  volumeMl: number;
  sellPrice: number;
}

export interface Material {
  id: string;
  name: string;
  unit: string;
  costPerUnit: number;
}

export interface InventoryItem {
  id: string;
  productId?: string;
  materialId?: string;
  locationId: string;
  locationName: string;
  qtyOnHand: number;
  reservedQty: number;
  availableQty: number;
  product?: Product;
  material?: Material;
}

export interface Batch {
  id: string;
  productId: string;
  batchNo: string;
  plannedQty: number;
  producedQty: number;
  goodQty: number;
  wasteQty: number;
  status: 'planned' | 'in_progress' | 'qc_testing' | 'completed' | 'released' | 'quarantined';
  createdAt: Date;
  startedAt?: Date;
  completedAt?: Date;
  releasedAt?: Date;
  createdBy: string;
  startedBy?: string;
  completedBy?: string;
  releasedBy?: string;
  product?: Product;
  bomSnapshot?: BOMItem[];
  costPerUnit?: number;
  totalCost?: number;
}

export interface BatchEvent {
  id: string;
  batchId: string;
  eventType: 'created' | 'started' | 'completed' | 'qc_passed' | 'qc_failed' | 'released' | 'quarantined';
  details: string;
  timestamp: Date;
  userId: string;
  userName: string;
  metadata?: Record<string, any>;
}

export interface CreateBatchPayload {
  productId: string;
  plannedQty: number;
  bomSnapshot: BOMItem[];
}

export interface QCTest {
  id: string;
  batchId: string;
  testType: string;
  resultValue: number;
  passFail: 'pass' | 'fail';
  testedBy: string;
  timestamp: Date;
}

export interface Shipment {
  id: string;
  orderId: string;
  orderNo: string;
  driverId: string;
  driverName: string;
  status: 'pending' | 'in_transit' | 'delivered' | 'returned';
  manifestItems: number;
  podUrl?: string;
  estimatedDelivery: Date;
}

export interface KPI {
  revenue: {
    current: number;
    target: number;
    growth: number;
  };
  wasteRate: {
    current: number;
    target: number;
    trend: 'up' | 'down' | 'stable';
  };
  stockLevels: {
    healthy: number;
    low: number;
    critical: number;
  };
  productionEfficiency: {
    current: number;
    target: number;
    trend: 'up' | 'down' | 'stable';
  };
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  targetTable: string;
  targetId: string;
  timestamp: Date;
  details: string;
  beforeJson?: any;
  afterJson?: any;
}

export interface Location {
  id: string;
  name: string;
  type: 'warehouse' | 'production' | 'raw_materials' | 'finished_goods';
  capacity?: number;
  currentUtilization?: number;
}

export interface BOMItem {
  id: string;
  productId: string;
  materialId: string;
  qtyRequired: number;
  material?: Material;
}

export interface Order {
  id: string;
  orderNo: string;
  customerId: string;
  customerName: string;
  totalValue: number;
  status: 'pending' | 'confirmed' | 'in_production' | 'ready' | 'shipped' | 'delivered';
  orderDate: Date;
  deliveryDate?: Date;
  items: OrderItem[];
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  quantity: number;
  unitPrice: number;
  product?: Product;
}

export interface FinancialTransaction {
  id: string;
  type: 'revenue' | 'expense' | 'cogs';
  amount: number;
  account: string;
  reference: string;
  description: string;
  timestamp: Date;
}

export interface Driver {
  id: string;
  name: string;
  phone: string;
  licenseNo: string;
  status: 'available' | 'on_route' | 'off_duty';
}

export interface Customer {
  id: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  creditLimit: number;
  outstandingBalance: number;
}

// Additional types for comprehensive system
export interface InventoryMovement {
  id: string;
  itemId: string;
  fromLocationId: string;
  toLocationId: string;
  quantity: number;
  reasonCode: string;
  referenceId?: string;
  userId: string;
  timestamp: Date;
  scannedBarcodes?: string[];
  approvalRequired: boolean;
  approvedBy?: string;
  approvedAt?: Date;
}

export interface ApprovalRequest {
  id: string;
  type: 'inventory_movement' | 'batch_release' | 'waste_disposal' | 'variance_adjustment';
  title: string;
  description: string;
  requestedBy: string;
  requestedAt: Date;
  status: 'pending' | 'approved' | 'rejected';
  approvers: string[];
  approvals: Approval[];
  metadata: Record<string, any>;
}

export interface Approval {
  id: string;
  requestId: string;
  approverId: string;
  approverName: string;
  status: 'pending' | 'approved' | 'rejected';
  comment?: string;
  timestamp: Date;
  digitalSignature?: string;
}

export interface SystemAlert {
  id: string;
  type: 'negative_inventory' | 'high_waste' | 'qc_failure' | 'vehicle_deviation' | 'unauthorized_movement';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  message: string;
  timestamp: Date;
  isRead: boolean;
  isResolved: boolean;
  resolvedBy?: string;
  resolvedAt?: Date;
  metadata: Record<string, any>;
}

export interface KPIMetric {
  id: string;
  name: string;
  value: number;
  target: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
  period: 'daily' | 'weekly' | 'monthly' | 'yearly';
  timestamp: Date;
}

export interface WasteLog {
  id: string;
  batchId?: string;
  materialId?: string;
  quantity: number;
  reason: string;
  category: 'production_waste' | 'qc_failure' | 'spillage' | 'packaging_defect';
  loggedBy: string;
  timestamp: Date;
  photoUrl?: string;
  estimatedRecoverable?: number;
  disposalMethod?: string;
}

export interface VarianceTicket {
  id: string;
  type: 'cycle_count' | 'blind_count' | 'reconciliation';
  itemId: string;
  expectedQty: number;
  actualQty: number;
  variance: number;
  reason?: string;
  createdBy: string;
  createdAt: Date;
  status: 'open' | 'investigating' | 'resolved';
  resolvedBy?: string;
  resolvedAt?: Date;
  adjustment?: number;
}