import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { IntegrationNotification } from '../../components/integration/IntegrationNotification';
import { integrationService } from '../../services/integrationService';
import { getSalesRecords, createSalesRecord, subscribeToSalesRecords } from '../../services/supabase/salesService';
import { 
  Plus, 
  Search, 
  Filter, 
  Download,
  Calendar,
  DollarSign,
  Package,
  TrendingUp
} from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'react-toastify';

interface SalesRecord {
  id: string;
  date: string;
  customer: string;
  product: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  paymentMethod: 'cash' | 'card' | 'bank_transfer';
  status: 'completed' | 'pending' | 'cancelled';
}

export const SalesTracking: React.FC = () => {
  const [salesRecords, setSalesRecords] = useState<SalesRecord[]>([]);
  const [filteredRecords, setFilteredRecords] = useState<SalesRecord[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showAddForm, setShowAddForm] = useState(false);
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

  // Load sales records from Firebase
  useEffect(() => {
    const loadSalesRecords = async () => {
      try {
        setLoading(true);
        // TODO: Load from Firebase using salesService
        // const records = await getSalesRecords();
        // setSalesRecords(records);
        // setFilteredRecords(records);
        setSalesRecords([]);
        setFilteredRecords([]);
      } catch (error) {
        console.error('Error loading sales records:', error);
      } finally {
        setLoading(false);
      }
    };

    loadSalesRecords();
  }, []);

  // Filter records
  useEffect(() => {
    let filtered = salesRecords;

    if (searchTerm) {
      filtered = filtered.filter(record =>
        record.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.product.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.id.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (dateFilter) {
      filtered = filtered.filter(record => record.date === dateFilter);
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(record => record.status === statusFilter);
    }

    setFilteredRecords(filtered);
  }, [salesRecords, searchTerm, dateFilter, statusFilter]);

  const totalSales = filteredRecords.reduce((sum, record) => sum + record.totalAmount, 0);
  const totalQuantity = filteredRecords.reduce((sum, record) => sum + record.quantity, 0);
  const completedSales = filteredRecords.filter(record => record.status === 'completed');
  const pendingSales = filteredRecords.filter(record => record.status === 'pending');

  const handleAddSale = (saleData: any) => {
    const newSale = {
      ...saleData,
      id: `S${Date.now()}`,
      status: 'completed'
    };
    setSalesRecords(prev => [newSale, ...prev]);
    
    // Automatically trigger inventory update
    integrationService.handleSalesRecorded(newSale);
    
    setNotification({
      isVisible: true,
      message: `💰 Sale recorded: ${newSale.product} (${newSale.quantity} units) - ₵${newSale.totalAmount}`,
      type: 'success'
    });
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      completed: 'bg-green-100 text-green-800',
      pending: 'bg-yellow-100 text-yellow-800',
      cancelled: 'bg-red-100 text-red-800'
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status as keyof typeof styles]}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case 'cash':
        return '💵';
      case 'card':
        return '💳';
      case 'bank_transfer':
        return '🏦';
      default:
        return '💰';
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
          <h1 className="text-3xl font-bold text-gray-900">Sales Tracking</h1>
          <p className="text-gray-600 mt-1">Track and manage your KayKay Natural Mineral Water sales</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button size="sm" onClick={() => setShowAddForm(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add Sale
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Sales</CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₵{totalSales.toLocaleString()}</div>
            <p className="text-xs text-gray-500">{filteredRecords.length} transactions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Quantity</CardTitle>
            <Package className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalQuantity.toLocaleString()}</div>
            <p className="text-xs text-gray-500">units sold</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedSales.length}</div>
            <p className="text-xs text-gray-500">successful sales</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Calendar className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingSales.length}</div>
            <p className="text-xs text-gray-500">awaiting payment</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search by customer, product, or ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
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
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Status</option>
                <option value="completed">Completed</option>
                <option value="pending">Pending</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Sales Records Table */}
      <Card>
        <CardHeader>
          <CardTitle>Sales Records</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4">ID</th>
                  <th className="text-left py-3 px-4">Date</th>
                  <th className="text-left py-3 px-4">Customer</th>
                  <th className="text-left py-3 px-4">Product</th>
                  <th className="text-left py-3 px-4">Quantity</th>
                  <th className="text-left py-3 px-4">Unit Price</th>
                  <th className="text-left py-3 px-4">Total</th>
                  <th className="text-left py-3 px-4">Payment</th>
                  <th className="text-left py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.map((record) => (
                  <tr key={record.id} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium">{record.id}</td>
                    <td className="py-3 px-4">{format(new Date(record.date), 'MMM dd, yyyy')}</td>
                    <td className="py-3 px-4">{record.customer}</td>
                    <td className="py-3 px-4">{record.product}</td>
                    <td className="py-3 px-4">{record.quantity}</td>
                    <td className="py-3 px-4">₵{record.unitPrice}</td>
                    <td className="py-3 px-4 font-bold">₵{record.totalAmount.toLocaleString()}</td>
                    <td className="py-3 px-4">
                      <span className="flex items-center gap-1">
                        {getPaymentMethodIcon(record.paymentMethod)}
                        {record.paymentMethod.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-4">{getStatusBadge(record.status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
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
