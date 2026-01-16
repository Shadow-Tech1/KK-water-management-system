import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { AutoReorderSystem } from '../../components/automation/AutoReorderSystem';
import { 
  TrendingUp, 
  TrendingDown,
  Package,
  DollarSign,
  AlertTriangle,
  CheckCircle,
  BarChart3,
  PieChart
} from 'lucide-react';
import { format, subDays, subWeeks, subMonths } from 'date-fns';

interface ProductionData {
  date: string;
  batchId: string;
  productType: string;
  quantityProduced: number;
  status: string;
}

interface SalesData {
  date: string;
  productType: string;
  quantitySold: number;
  revenue: number;
  customer: string;
}

interface InventoryData {
  productType: string;
  currentStock: number;
  minStockLevel: number;
  maxStockLevel: number;
  location: string;
  lastMovement: string;
}

interface CorrelationMetrics {
  productType: string;
  productionQuantity: number;
  salesQuantity: number;
  inventoryTurnover: number;
  stockCoverage: number; // days of stock remaining
  reorderPoint: number;
  efficiency: number; // sales/production ratio
}

export const ProductionSalesCorrelation: React.FC = () => {
  const [productionData, setProductionData] = useState<ProductionData[]>([]);
  const [salesData, setSalesData] = useState<SalesData[]>([]);
  const [inventoryData, setInventoryData] = useState<InventoryData[]>([]);
  const [correlationMetrics, setCorrelationMetrics] = useState<CorrelationMetrics[]>([]);
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'quarter'>('month');
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'analytics' | 'automation'>('analytics');

  useEffect(() => {
    // Load data from Firebase (will be implemented)
    // For now, start with empty arrays
    setProductionData([]);
    setSalesData([]);
    setInventoryData([]);
    setCorrelationMetrics([]);
    setLoading(false);
  }, [timeRange]);

  const getEfficiencyColor = (efficiency: number) => {
    if (efficiency >= 0.8) return 'text-green-600';
    if (efficiency >= 0.6) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getStockStatus = (stockCoverage: number) => {
    if (stockCoverage >= 30) return { status: 'High', color: 'text-orange-600', icon: AlertTriangle };
    if (stockCoverage >= 7) return { status: 'Normal', color: 'text-green-600', icon: CheckCircle };
    return { status: 'Low', color: 'text-red-600', icon: AlertTriangle };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (activeTab === 'automation') {
    return <AutoReorderSystem />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Production-Sales Correlation</h1>
          <p className="text-gray-600 mt-1">Analyze relationships between production, inventory, and sales</p>
        </div>
        <div className="flex gap-2">
          {(['week', 'month', 'quarter'] as const).map((range) => (
            <Button
              key={range}
              variant={timeRange === range ? 'default' : 'outline'}
              size="sm"
              onClick={() => setTimeRange(range)}
              className="capitalize"
            >
              {range}
            </Button>
          ))}
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit">
        <Button
          variant={activeTab === 'analytics' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => setActiveTab('analytics')}
        >
          Analytics
        </Button>
        <Button
          variant={activeTab === 'automation' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => setActiveTab('automation')}
        >
          Automation
        </Button>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Production</CardTitle>
            <Package className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {productionData.reduce((sum, p) => sum + p.quantityProduced, 0).toLocaleString()}
            </div>
            <p className="text-xs text-gray-500">units produced</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Sales</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {salesData.reduce((sum, s) => sum + s.quantitySold, 0).toLocaleString()}
            </div>
            <p className="text-xs text-gray-500">units sold</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sales Efficiency</CardTitle>
            <BarChart3 className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {((salesData.reduce((sum, s) => sum + s.quantitySold, 0) / 
                 productionData.reduce((sum, p) => sum + p.quantityProduced, 0)) * 100).toFixed(1)}%
            </div>
            <p className="text-xs text-gray-500">sales/production ratio</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Inventory Value</CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ₵{inventoryData.reduce((sum, i) => sum + (i.currentStock * 0.25), 0).toLocaleString()}
            </div>
            <p className="text-xs text-gray-500">total inventory value</p>
          </CardContent>
        </Card>
      </div>

      {/* Correlation Analysis */}
      <Card>
        <CardHeader>
          <CardTitle>Product Performance Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4">Product</th>
                  <th className="text-left py-3 px-4">Production</th>
                  <th className="text-left py-3 px-4">Sales</th>
                  <th className="text-left py-3 px-4">Efficiency</th>
                  <th className="text-left py-3 px-4">Stock Coverage</th>
                  <th className="text-left py-3 px-4">Turnover</th>
                  <th className="text-left py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {correlationMetrics.map((metric) => {
                  const stockStatus = getStockStatus(metric.stockCoverage);
                  const StockIcon = stockStatus.icon;
                  return (
                    <tr key={metric.productType} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4 font-medium">{metric.productType}</td>
                      <td className="py-3 px-4">{metric.productionQuantity.toLocaleString()}</td>
                      <td className="py-3 px-4">{metric.salesQuantity.toLocaleString()}</td>
                      <td className={`py-3 px-4 font-bold ${getEfficiencyColor(metric.efficiency)}`}>
                        {(metric.efficiency * 100).toFixed(1)}%
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-bold">{metric.stockCoverage.toFixed(0)} days</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-bold">{metric.inventoryTurnover.toFixed(2)}x</span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <StockIcon className={`h-4 w-4 ${stockStatus.color}`} />
                          <span className={`text-xs ${stockStatus.color}`}>
                            {stockStatus.status}
                          </span>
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

      {/* Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle>Smart Recommendations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {correlationMetrics.map((metric) => {
              const recommendations = [];
              
              if (metric.efficiency < 0.6) {
                recommendations.push(`Reduce production for ${metric.productType} - low sales efficiency`);
              }
              
              if (metric.stockCoverage < 7) {
                recommendations.push(`Increase production for ${metric.productType} - low stock coverage`);
              }
              
              if (metric.stockCoverage > 30) {
                recommendations.push(`Reduce production for ${metric.productType} - high stock levels`);
              }
              
              if (metric.inventoryTurnover < 0.5) {
                recommendations.push(`Improve sales for ${metric.productType} - slow inventory turnover`);
              }

              return recommendations.length > 0 ? (
                <div key={metric.productType} className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <h4 className="font-medium text-blue-800 mb-2">{metric.productType} Recommendations:</h4>
                  <ul className="text-sm text-blue-600 space-y-1">
                    {recommendations.map((rec, index) => (
                      <li key={index}>• {rec}</li>
                    ))}
                  </ul>
                </div>
              ) : null;
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
