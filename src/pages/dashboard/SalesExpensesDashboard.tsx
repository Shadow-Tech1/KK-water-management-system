import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  Calendar,
  BarChart3,
  PieChart,
  Plus,
  Filter
} from 'lucide-react';
import { format, subDays, subWeeks, subMonths, subYears } from 'date-fns';

interface SalesData {
  date: string;
  amount: number;
  quantity: number;
  product: string;
}

interface ExpenseData {
  date: string;
  amount: number;
  category: string;
  description: string;
}

export const SalesExpensesDashboard: React.FC = () => {
  const [timeRange, setTimeRange] = useState<'day' | 'week' | 'month' | 'year'>('month');
  const [salesData, setSalesData] = useState<SalesData[]>([]);
  const [expenseData, setExpenseData] = useState<ExpenseData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load data from Firebase (will be implemented)
    // For now, start with empty arrays
    setSalesData([]);
    setExpenseData([]);
    setLoading(false);
  }, []);

  const calculateTotals = () => {
    const totalSales = salesData.reduce((sum, sale) => sum + sale.amount, 0);
    const totalExpenses = expenseData.reduce((sum, expense) => sum + expense.amount, 0);
    const netProfit = totalSales - totalExpenses;
    const profitMargin = totalSales > 0 ? (netProfit / totalSales) * 100 : 0;

    return { totalSales, totalExpenses, netProfit, profitMargin };
  };

  const { totalSales, totalExpenses, netProfit, profitMargin } = calculateTotals();

  const getTimeRangeLabel = () => {
    const now = new Date();
    switch (timeRange) {
      case 'day':
        return `Today (${format(now, 'MMM dd, yyyy')})`;
      case 'week':
        return `This Week (${format(subWeeks(now, 1), 'MMM dd')} - ${format(now, 'MMM dd, yyyy')})`;
      case 'month':
        return `This Month (${format(now, 'MMMM yyyy')})`;
      case 'year':
        return `This Year (${format(now, 'yyyy')})`;
      default:
        return 'Current Period';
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
          <p className="text-gray-600 mt-1">Sales & Expenses Dashboard - {getTimeRangeLabel()}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Filter className="w-4 h-4 mr-2" />
            Filter
          </Button>
          <Button size="sm">
            <Plus className="w-4 h-4 mr-2" />
            Add Transaction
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

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Sales</CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              ₵{totalSales.toLocaleString()}
            </div>
            <p className="text-xs text-gray-500">
              <TrendingUp className="inline w-3 h-3 mr-1" />
              +12% from last period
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
              <TrendingUp className="inline w-3 h-3 mr-1" />
              +8% from last period
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Profit</CardTitle>
            <BarChart3 className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              ₵{netProfit.toLocaleString()}
            </div>
            <p className="text-xs text-gray-500">
              {netProfit >= 0 ? 'Profitable' : 'Loss'} this period
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Profit Margin</CardTitle>
            <PieChart className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${profitMargin >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {profitMargin.toFixed(1)}%
            </div>
            <p className="text-xs text-gray-500">
              {profitMargin >= 0 ? 'Healthy' : 'Needs improvement'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent Sales</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {salesData.slice(0, 5).map((sale, index) => (
                <div key={index} className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                  <div>
                    <p className="font-medium">{sale.product}</p>
                    <p className="text-sm text-gray-500">{format(new Date(sale.date), 'MMM dd, yyyy')}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-green-600">₵{sale.amount}</p>
                    <p className="text-sm text-gray-500">{sale.quantity} units</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Expenses</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {expenseData.slice(0, 5).map((expense, index) => (
                <div key={index} className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
                  <div>
                    <p className="font-medium">{expense.description}</p>
                    <p className="text-sm text-gray-500">{expense.category}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-red-600">₵{expense.amount}</p>
                    <p className="text-sm text-gray-500">{format(new Date(expense.date), 'MMM dd')}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
