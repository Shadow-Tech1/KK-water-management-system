import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { BatchCreationForm } from '../../components/production/BatchCreationForm';
import { IntegrationNotification } from '../../components/integration/IntegrationNotification';
import { integrationService } from '../../services/integrationService';
import { ProductionBatch } from '../../types/production';
import { 
  getProductionBatches, 
  createProductionBatch, 
  updateProductionBatch,
  subscribeToProductionBatches 
} from '../../services/supabase/productionService';
import { 
  Plus, 
  Search, 
  Filter, 
  Download,
  Calendar,
  Package,
  CheckCircle,
  AlertTriangle,
  Clock,
  Eye,
  Edit,
  Trash2,
  Droplets
} from 'lucide-react';
import { format } from 'date-fns';


export const BatchTracking: React.FC = () => {
  const [batches, setBatches] = useState<ProductionBatch[]>([]);
  const [filteredBatches, setFilteredBatches] = useState<ProductionBatch[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [productFilter, setProductFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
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

  // Load production batches from Firebase
  useEffect(() => {
    const loadBatches = async () => {
      try {
        setLoading(true);
        const batches = await getProductionBatches();
        setBatches(batches);
        setFilteredBatches(batches);
      } catch (error) {
        console.error('Error loading production batches:', error);
        setNotification({
          isVisible: true,
          message: 'Error loading production batches. Please check Firebase configuration.',
          type: 'error'
        });
      } finally {
        setLoading(false);
      }
    };

    // Set up real-time subscription
    const unsubscribe = subscribeToProductionBatches((batches) => {
      setBatches(batches);
      setFilteredBatches(batches);
      setLoading(false);
    });

    loadBatches();

    return () => unsubscribe();
  }, []);

  // Filter batches
  useEffect(() => {
    let filtered = batches;

    if (searchTerm) {
      filtered = filtered.filter(batch =>
        batch.batchNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        batch.productType.toLowerCase().includes(searchTerm.toLowerCase()) ||
        batch.productionLine.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(batch => batch.status === statusFilter);
    }

    if (productFilter !== 'all') {
      filtered = filtered.filter(batch => batch.productType === productFilter);
    }

    if (dateFilter) {
      filtered = filtered.filter(batch => batch.productionDate === dateFilter);
    }

    setFilteredBatches(filtered);
  }, [batches, searchTerm, statusFilter, productFilter, dateFilter]);

  const getStatusBadge = (status: string) => {
    const styles = {
      planning: 'bg-gray-100 text-gray-800',
      in_progress: 'bg-blue-100 text-blue-800',
      completed: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800'
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status as keyof typeof styles]}`}>
        {status.replace('_', ' ').toUpperCase()}
      </span>
    );
  };


  const totalBatches = filteredBatches.length;
  const approvedBatches = filteredBatches.filter(batch => batch.status === 'approved').length;
  const rejectedBatches = filteredBatches.filter(batch => batch.status === 'rejected').length;
  const totalProduction = filteredBatches.reduce((sum, batch) => sum + batch.actualQuantity, 0);
  const averageWaste = filteredBatches.length > 0 
    ? filteredBatches.reduce((sum, batch) => sum + batch.waste.wastePercentage, 0) / filteredBatches.length 
    : 0;

  const handleCreateBatch = async (batchData: any) => {
    try {
      const newBatch: Omit<ProductionBatch, 'id'> = {
        ...batchData,
        productionDate: batchData.productionDate || new Date().toISOString().split('T')[0],
        status: batchData.status || 'planning'
      };
      
      console.log('Creating batch with data:', newBatch);
      const batchId = await createProductionBatch(newBatch);
      setNotification({
        isVisible: true,
        message: `✅ Production batch created successfully: ${batchData.batchNumber || batchId}`,
        type: 'success'
      });
      setShowCreateForm(false);
    } catch (error: any) {
      console.error('Error creating batch:', error);
      const errorMessage = error?.message || error?.details || 'Unknown error';
      setNotification({
        isVisible: true,
        message: `Error creating production batch: ${errorMessage}`,
        type: 'error'
      });
    }
  };

  const handleBatchStatusChange = async (batchId: string, newStatus: string) => {
    try {
      await updateProductionBatch(batchId, { status: newStatus as any });
      
      // Get updated batch to check if we need to create inventory
      const batches = await getProductionBatches();
      const updatedBatch = batches.find(b => b.id === batchId);
      
      if (updatedBatch && (newStatus === 'completed' || newStatus === 'approved')) {
        const inventoryItem = await integrationService.handleProductionCompleted(updatedBatch);
        if (inventoryItem) {
          setNotification({
            isVisible: true,
            message: `✅ Auto-created inventory item: ${inventoryItem.productName} (${inventoryItem.currentStock} units)`,
            type: 'success'
          });
        }
      } else {
        setNotification({
          isVisible: true,
          message: `✅ Batch status updated to ${newStatus}`,
          type: 'success'
        });
      }
    } catch (error) {
      console.error('Error updating batch status:', error);
      setNotification({
        isVisible: true,
        message: 'Error updating batch status. Please try again.',
        type: 'error'
      });
    }
  };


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
          <h1 className="text-3xl font-bold text-gray-900">Production Batch Tracking</h1>
          <p className="text-gray-600 mt-1">Track KayKay Natural Mineral Water production batches</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </Button>
          <Button size="sm" onClick={() => setShowCreateForm(true)}>
            <Plus className="w-4 h-4 mr-2" />
            New Batch
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Batches</CardTitle>
            <Package className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalBatches}</div>
            <p className="text-xs text-gray-500">production batches</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{approvedBatches}</div>
            <p className="text-xs text-gray-500">quality approved</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rejected</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{rejectedBatches}</div>
            <p className="text-xs text-gray-500">quality issues</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Production</CardTitle>
            <Droplets className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalProduction.toLocaleString()}</div>
            <p className="text-xs text-gray-500">sachets produced</p>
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
                  placeholder="Search batches..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Status</option>
                <option value="planning">Planning</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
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
              <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Batches Table */}
      <Card>
        <CardHeader>
          <CardTitle>Production Batches</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4">Batch Number</th>
                  <th className="text-left py-3 px-4">Date</th>
                  <th className="text-left py-3 px-4">Product</th>
                  <th className="text-left py-3 px-4">Quantity</th>
                  <th className="text-left py-3 px-4">Line</th>
                  <th className="text-left py-3 px-4">Status</th>
                  <th className="text-left py-3 px-4">Waste %</th>
                  <th className="text-left py-3 px-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredBatches.map((batch) => (
                  <tr key={batch.id} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium">{batch.batchNumber}</td>
                    <td className="py-3 px-4">{format(new Date(batch.productionDate), 'MMM dd, yyyy')}</td>
                    <td className="py-3 px-4">{batch.productType}</td>
                    <td className="py-3 px-4">
                      <div>
                        <div className="font-bold">{batch.actualQuantity.toLocaleString()}</div>
                        <div className="text-xs text-gray-500">Target: {batch.targetQuantity.toLocaleString()}</div>
                      </div>
                    </td>
                    <td className="py-3 px-4">{batch.productionLine}</td>
                    <td className="py-3 px-4">{getStatusBadge(batch.status)}</td>
                    <td className="py-3 px-4">
                      <span className={`font-bold ${batch.waste.wastePercentage > 3 ? 'text-red-600' : 'text-green-600'}`}>
                        {batch.waste.wastePercentage.toFixed(1)}%
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex gap-1">
                        <Button variant="outline" size="sm">
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => {
                            const newStatus = batch.status === 'planning' ? 'in_progress' :
                                            batch.status === 'in_progress' ? 'completed' :
                                            batch.status === 'completed' ? 'approved' : 'planning';
                            handleBatchStatusChange(batch.id, newStatus);
                          }}
                          disabled={batch.status === 'approved' || batch.status === 'rejected'}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button variant="outline" size="sm" className="text-red-600">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Batch Creation Form */}
      <BatchCreationForm
        isOpen={showCreateForm}
        onClose={() => setShowCreateForm(false)}
        onSubmit={handleCreateBatch}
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
