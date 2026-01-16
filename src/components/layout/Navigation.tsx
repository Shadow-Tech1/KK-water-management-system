import React from 'react';
import { clsx } from 'clsx';
import { useState } from 'react';
import { 
  BarChart3, 
  DollarSign, 
  TrendingUp, 
  TrendingDown,
  FileText,
  Settings,
  Bell,
  Package,
  Warehouse,
  PieChart
} from 'lucide-react';
import { NotificationCenter } from './NotificationCenter';
import { NavLink } from 'react-router-dom';

export const Navigation: React.FC = () => {
  const [showNotifications, setShowNotifications] = useState(false);

  const navigationItems = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'production', label: 'Production', icon: Package },
    { id: 'inventory', label: 'Inventory', icon: Warehouse },
    { id: 'sales', label: 'Sales', icon: TrendingUp },
    { id: 'expenses', label: 'Expenses', icon: TrendingDown },
    { id: 'analytics', label: 'Analytics', icon: PieChart },
    { id: 'reports', label: 'Reports', icon: FileText },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  return (
    <nav className="bg-white border-r border-gray-200 w-64 min-h-screen flex flex-col">
      <div className="p-6">
        <div className="flex items-center space-x-3">
          <div className="bg-blue-600 text-white p-2 rounded-lg">
            <DollarSign className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">KayKay Natural</h1>
            <p className="text-xs text-gray-500">Mineral Water</p>
          </div>
        </div>
        
        <button
          onClick={() => setShowNotifications(true)}
          className="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <Bell className="h-5 w-5" />
        </button>
      </div>

      <div className="flex-1 px-4">
        <ul className="space-y-2">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.id}>
                <NavLink
                  to={`/${item.id}`}
                  className={({ isActive }) => clsx(
                    'w-full flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors',
                    isActive ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700' : 'text-gray-700 hover:bg-gray-50'
                  )}
                >
                  <Icon className="mr-3 h-5 w-5" />
                  {item.label}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="p-4 border-t border-gray-200">
        <div className="text-center">
          <p className="text-sm text-gray-500">KayKay Natural Mineral Water</p>
          <p className="text-xs text-gray-400">Financial Management</p>
        </div>
      </div>
      
      <NotificationCenter 
        isOpen={showNotifications} 
        onClose={() => setShowNotifications(false)} 
      />
    </nav>
  );
};