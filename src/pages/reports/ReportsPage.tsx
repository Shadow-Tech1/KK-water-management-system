import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { 
  Download, 
  Calendar,
  BarChart3,
  PieChart,
  TrendingUp,
  TrendingDown,
  DollarSign
} from 'lucide-react';
import { format, subDays, subWeeks, subMonths, subYears } from 'date-fns';

interface ReportData {
  period: string;
  sales: number;
  expenses: number;
  profit: number;
  profitMargin: number;
}

export const ReportsPage: React.FC = () => {
  const [timeRange, setTimeRange] = useState<'day' | 'week' | 'month' | 'year'>('month');
  const [reportData, setReportData] = useState<ReportData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load report data from Firebase (will be implemented)
    // For now, start with empty array
    setReportData([]);
    setLoading(false);
  }, [timeRange]);

  const totalSales = reportData.reduce((sum, item) => sum + item.sales, 0);
  const totalExpenses = reportData.reduce((sum, item) => sum + item.expenses, 0);
  const totalProfit = totalSales - totalExpenses;
  const averageProfitMargin = reportData.length > 0 
    ? reportData.reduce((sum, item) => sum + item.profitMargin, 0) / reportData.length 
    : 0;

  const getTimeRangeLabel = () => {
    switch (timeRange) {
      case 'day':
        return 'Daily Reports';
      case 'week':
        return 'Weekly Reports';
      case 'month':
        return 'Monthly Reports';
      case 'year':
        return 'Yearly Reports';
      default:
        return 'Reports';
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
          <h1 className="text-3xl font-bold text-gray-900">KayKay Natural Mineral Water</h1>
          <p className="text-gray-600 mt-1">Financial Reports - {getTimeRangeLabel()}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export PDF
          </Button>
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export Excel
          </Button>
        </div>
      </div>

      {/* Time Range Selector */}
      <div className="flex gap-2">
        {(['day', 'week', 'month', 'year'] as const).map((range) => (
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

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Sales</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              ₵{totalSales.toLocaleString()}
            </div>
            <p className="text-xs text-gray-500">
              {reportData.length} {timeRange === 'day' ? 'days' : timeRange === 'week' ? 'weeks' : timeRange === 'month' ? 'months' : 'years'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              ₵{totalExpenses.toLocaleString()}
            </div>
            <p className="text-xs text-gray-500">
              Average: ₵{Math.round(totalExpenses / reportData.length).toLocaleString()}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Profit</CardTitle>
            <DollarSign className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${totalProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              ₵{totalProfit.toLocaleString()}
            </div>
            <p className="text-xs text-gray-500">
              {totalProfit >= 0 ? 'Profitable' : 'Loss'} period
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Profit Margin</CardTitle>
            <PieChart className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${averageProfitMargin >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {averageProfitMargin.toFixed(1)}%
            </div>
            <p className="text-xs text-gray-500">
              {averageProfitMargin >= 0 ? 'Healthy' : 'Needs improvement'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Report Table */}
      <Card>
        <CardHeader>
          <CardTitle>Detailed {getTimeRangeLabel()}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4">Period</th>
                  <th className="text-left py-3 px-4">Sales</th>
                  <th className="text-left py-3 px-4">Expenses</th>
                  <th className="text-left py-3 px-4">Profit</th>
                  <th className="text-left py-3 px-4">Profit Margin</th>
                  <th className="text-left py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {reportData.map((item, index) => (
                  <tr key={index} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium">{item.period}</td>
                    <td className="py-3 px-4 text-green-600 font-bold">
                      ₵{item.sales.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-red-600 font-bold">
                      ₵{item.expenses.toLocaleString()}
                    </td>
                    <td className={`py-3 px-4 font-bold ${item.profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      ₵{item.profit.toLocaleString()}
                    </td>
                    <td className={`py-3 px-4 font-bold ${item.profitMargin >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {item.profitMargin.toFixed(1)}%
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        item.profit >= 0 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {item.profit >= 0 ? 'Profitable' : 'Loss'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Sales Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center text-gray-500">
              <div className="text-center">
                <BarChart3 className="h-12 w-12 mx-auto mb-2" />
                <p>Sales trend chart would go here</p>
                <p className="text-sm">Integration with charting library needed</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Expense Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center text-gray-500">
              <div className="text-center">
                <PieChart className="h-12 w-12 mx-auto mb-2" />
                <p>Expense breakdown chart would go here</p>
                <p className="text-sm">Integration with charting library needed</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};