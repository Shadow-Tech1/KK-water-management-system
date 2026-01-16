import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { AddStockForm } from '../../components/inventory/AddStockForm';
import { StockMovementForm } from '../../components/inventory/StockMovementForm';
import { IntegrationNotification } from '../../components/integration/IntegrationNotification';
import { integrationService } from '../../services/integrationService';
import { InventoryItem } from '../../types/inventory';
import { 
  Plus, 
  Search, 
  Filter, 
  Download,
  Package,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Eye,
  Edit,
  Trash2,
  Warehouse,
  Truck,
  Clock,
  CheckCircle
} from 'lucide-react';
import { format } from 'date-fns';


interface StockMovement {
  id: string;
  movementType: 'inbound' | 'outbound' | 'transfer' | 'adjustment';
  productId: string;
  productName: string;
  quantity: number;
  fromLocation?: string;
  toLocation?: string;
  reason: string;
  reference: string; // PO number, sales order, etc.
  date: string;
  performedBy: string;
  notes?: string;
}

export const InventoryManagement: React.FC = () => {
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<InventoryItem[]>([]);
  const [stockMovements, setStockMovements] = useState<StockMovement[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [locationFilter, setLocationFilter] = useState<string>('all');
  const [productFilter, setProductFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [showMovementForm, setShowMovementForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState<{
    isVisible: boolean;
    message: string;
    type: 'success' | 'info' | 'warning' | 'error';
  }>({
    isVisible: false,
    message: '',
    type: 'info'
  });

  const handleAddStock = (stockData: any) => {
    setInventoryItems(prev => [stockData, ...prev]);
    setNotification({
      isVisible: true,
      message: `✅ Added new stock: ${stockData.productName} (${stockData.currentStock} units)`,
      type: 'success'
    });
  };

  const handleStockMovement = (movementData: any) => {
    setStockMovements(prev => [movementData, ...prev]);
    
    // Automatically update inventory based on movement
    if (movementData.movementType === 'outbound') {
      updateInventoryStock(movementData.productId, -movementData.quantity, 'Sales transaction');
    } else if (movementData.movementType === 'inbound') {
      updateInventoryStock(movementData.productId, movementData.quantity, 'Stock received');
    }
    
    setNotification({
      isVisible: true,
      message: `📦 Stock movement recorded: ${movementData.quantity} units ${movementData.movementType}`,
      type: 'info'
    });
  };

  const updateInventoryStock = (productId: string, quantityChange: number, reason: string) => {
    setInventoryItems(prev => prev.map(item => {
      if (item.id === productId) {
        const updatedItem = {
          ...item,
          currentStock: Math.max(0, item.currentStock + quantityChange),
          availableStock: Math.max(0, item.availableStock + quantityChange),
          lastUpdated: new Date().toISOString().split('T')[0]
        };
        
        // Check for low stock alerts
        if (updatedItem.currentStock <= updatedItem.minStockLevel) {
          setNotification({
            isVisible: true,
            message: `⚠️ Low stock alert: ${updatedItem.productName} (${updatedItem.currentStock} units remaining)`,
            type: 'warning'
          });
        }
        
        return updatedItem;
      }
      return item;
    }));
  };

  // Listen for sales events from integration service
  useEffect(() => {
    const handleSalesEvent = (event: any) => {
      if (event.type === 'sales_recorded') {
        const { productType, quantitySold } = event.data;
        const product = inventoryItems.find(item => item.productType === productType);
        if (product) {
          updateInventoryStock(product.id, -quantitySold, 'Sales transaction');
        }
      }
    };

    integrationService.subscribe(handleSalesEvent);
    return () => integrationService.unsubscribe(handleSalesEvent);
  }, [inventoryItems]);

  // Load inventory items from Firebase
  useEffect(() => {
    const loadInventory = async () => {
      try {
        setLoading(true);
        // TODO: Load from Firebase using inventoryService
        // const items = await getInventoryItems();
        // const movements = await getStockMovements();
        // setInventoryItems(items);
        // setFilteredItems(items);
        // setStockMovements(movements);
        setInventoryItems([]);
        setFilteredItems([]);
        setStockMovements([]);
      } catch (error) {
        console.error('Error loading inventory:', error);
      } finally {
        setLoading(false);
      }
    };

    loadInventory();
  }, []);

  // Filter inventory items
  useEffect(() => {
    let filtered = inventoryItems;

    if (searchTerm) {
      filtered = filtered.filter(item =>
        item.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.productCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.batchNumber.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (locationFilter !== 'all') {
      filtered = filtered.filter(item => item.location === locationFilter);
    }

    if (productFilter !== 'all') {
      filtered = filtered.filter(item => item.productType === productFilter);
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(item => item.status === statusFilter);
    }

    setFilteredItems(filtered);
  }, [inventoryItems, searchTerm, locationFilter, productFilter, statusFilter]);

  const getStatusBadge = (status: string) => {
    const styles = {
      active: 'bg-green-100 text-green-800',
      expired: 'bg-red-100 text-red-800',
      damaged: 'bg-orange-100 text-orange-800',
      reserved: 'bg-blue-100 text-blue-800'
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status as keyof typeof styles]}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const getLocationIcon = (location: string) => {
    switch (location) {
      case 'factory':
        return <Package className="h-4 w-4 text-blue-600" />;
      case 'warehouse':
        return <Warehouse className="h-4 w-4 text-green-600" />;
      case 'vehicle':
        return <Truck className="h-4 w-4 text-orange-600" />;
      case 'retail':
        return <TrendingUp className="h-4 w-4 text-purple-600" />;
      default:
        return <Package className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStockStatus = (item: InventoryItem) => {
    if (item.currentStock <= item.minStockLevel) {
      return { status: 'low', color: 'text-red-600', icon: AlertTriangle };
    } else if (item.currentStock >= item.maxStockLevel) {
      return { status: 'high', color: 'text-orange-600', icon: TrendingUp };
    } else {
      return { status: 'normal', color: 'text-green-600', icon: CheckCircle };
    }
  };

  const totalItems = filteredItems.length;
  const lowStockItems = filteredItems.filter(item => item.currentStock <= item.minStockLevel).length;
  const expiredItems = filteredItems.filter(item => item.status === 'expired').length;
  const totalValue = filteredItems.reduce((sum, item) => sum + (item.currentStock * item.unitCost), 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Inventory Management</h1>
          <p className="text-gray-600 mt-1">Track KayKay Natural Mineral Water inventory across all locations</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </Button>
          <Button variant="outline" size="sm" onClick={() => setShowMovementForm(true)}>
            <TrendingUp className="w-4 h-4 mr-2" />
            Stock Movement
          </Button>
          <Button size="sm" onClick={() => setShowAddForm(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add Stock
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Items</CardTitle>
            <Package className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalItems}</div>
            <p className="text-xs text-gray-500">inventory items</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{lowStockItems}</div>
            <p className="text-xs text-gray-500">items need restocking</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Expired</CardTitle>
            <Clock className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{expiredItems}</div>
            <p className="text-xs text-gray-500">expired items</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Value</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">₵{totalValue.toLocaleString()}</div>
            <p className="text-xs text-gray-500">inventory value</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
          <Card>
            <CardHeader>
          <CardTitle>Filters</CardTitle>
            </CardHeader>
            <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search inventory..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
              <select
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Locations</option>
                <option value="factory">Factory</option>
                <option value="warehouse">Warehouse</option>
                <option value="vehicle">Vehicle</option>
                <option value="retail">Retail</option>
              </select>
        </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Product Type</label>
              <select
                value={productFilter}
                onChange={(e) => setProductFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Products</option>
                <option value="500ml">500ml</option>
                <option value="1L">1L</option>
                <option value="5L">5L</option>
                <option value="10L">10L</option>
              </select>
          </div>
                  <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="expired">Expired</option>
                <option value="damaged">Damaged</option>
                <option value="reserved">Reserved</option>
              </select>
                  </div>
                </div>
              </CardContent>
            </Card>
            
      {/* Inventory Table */}
          <Card>
            <CardHeader>
          <CardTitle>Inventory Items</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4">Product</th>
                  <th className="text-left py-3 px-4">Batch</th>
                  <th className="text-left py-3 px-4">Location</th>
                  <th className="text-left py-3 px-4">Stock</th>
                  <th className="text-left py-3 px-4">Status</th>
                  <th className="text-left py-3 px-4">Expiry</th>
                  <th className="text-left py-3 px-4">Value</th>
                  <th className="text-left py-3 px-4">Actions</th>
                      </tr>
                    </thead>
              <tbody>
                {filteredItems.map((item) => {
                  const stockStatus = getStockStatus(item);
                  const StockIcon = stockStatus.icon;
                  return (
                    <tr key={item.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div>
                          <p className="font-medium">{item.productName}</p>
                          <p className="text-sm text-gray-500">{item.productCode}</p>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-medium">{item.batchNumber}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          {getLocationIcon(item.location)}
                          <span className="capitalize">{item.location}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div>
                          <div className="font-bold">{item.currentStock.toLocaleString()}</div>
                          <div className="text-xs text-gray-500">
                            Available: {item.availableStock.toLocaleString()}
                          </div>
                        </div>
                          </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <StockIcon className={`h-4 w-4 ${stockStatus.color}`} />
                          <span className={`text-xs ${stockStatus.color}`}>
                            {stockStatus.status.toUpperCase()}
                          </span>
                        </div>
                          </td>
                      <td className="py-3 px-4">
                        <div>
                          <div className="text-sm">{format(new Date(item.expiryDate), 'MMM dd, yyyy')}</div>
                          <div className="text-xs text-gray-500">
                            {getStatusBadge(item.status)}
                          </div>
                        </div>
                          </td>
                      <td className="py-3 px-4">
                        <div>
                          <div className="font-bold">₵{(item.currentStock * item.unitCost).toLocaleString()}</div>
                          <div className="text-xs text-gray-500">
                            ₵{item.unitCost} per unit
                          </div>
                        </div>
                          </td>
                      <td className="py-3 px-4">
                        <div className="flex gap-1">
                          <Button variant="outline" size="sm">
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button variant="outline" size="sm">
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button variant="outline" size="sm" className="text-red-600">
                            <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                          </td>
                        </tr>
                  );
                })}
                    </tbody>
                  </table>
                </div>
            </CardContent>
          </Card>

      {/* Stock Movements */}
            <Card>
              <CardHeader>
          <CardTitle>Recent Stock Movements</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
            {stockMovements.slice(0, 5).map((movement) => (
              <div key={movement.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-full ${
                    movement.movementType === 'inbound' ? 'bg-green-100 text-green-600' :
                    movement.movementType === 'outbound' ? 'bg-red-100 text-red-600' :
                    movement.movementType === 'transfer' ? 'bg-blue-100 text-blue-600' :
                    'bg-orange-100 text-orange-600'
                  }`}>
                    {movement.movementType === 'inbound' ? <TrendingUp className="h-4 w-4" /> :
                     movement.movementType === 'outbound' ? <TrendingDown className="h-4 w-4" /> :
                     <Truck className="h-4 w-4" />}
                  </div>
                  <div>
                    <p className="font-medium">{movement.productName}</p>
                    <p className="text-sm text-gray-500">{movement.reason} - {movement.reference}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold">{movement.quantity.toLocaleString()} units</p>
                  <p className="text-sm text-gray-500">{format(new Date(movement.date), 'MMM dd, yyyy')}</p>
          </div>
        </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Add Stock Form */}
      <AddStockForm
        isOpen={showAddForm}
        onClose={() => setShowAddForm(false)}
        onSubmit={handleAddStock}
      />

      {/* Stock Movement Form */}
      <StockMovementForm
        isOpen={showMovementForm}
        onClose={() => setShowMovementForm(false)}
        onSubmit={handleStockMovement}
      />

      {/* Integration Notification */}
      <IntegrationNotification
        isVisible={notification.isVisible}
        message={notification.message}
        type={notification.type}
        onClose={() => setNotification(prev => ({ ...prev, isVisible: false }))}
      />
    </div>
  );
};