import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AppLayout } from './components/layout/AppLayout';

// Main Dashboard - Sales and Expenses
import { SalesExpensesDashboard } from './pages/dashboard/SalesExpensesDashboard';
import { BatchTracking } from './pages/production/BatchTracking';
import { InventoryManagement } from './pages/inventory/InventoryManagement';
import { SalesTracking } from './pages/sales/SalesTracking';
import { ExpenseTracking } from './pages/expenses/ExpenseTracking';
import { ProductionSalesCorrelation } from './pages/analytics/ProductionSalesCorrelation';
import { ReportsPage } from './pages/reports/ReportsPage';
import { SettingsPage } from './pages/settings/SettingsPage';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          {/* Main Dashboard */}
          <Route path="/" element={<AppLayout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<SalesExpensesDashboard />} />
            <Route path="/production" element={<BatchTracking />} />
            <Route path="/inventory" element={<InventoryManagement />} />
            <Route path="/sales" element={<SalesTracking />} />
            <Route path="/expenses" element={<ExpenseTracking />} />
            <Route path="/analytics" element={<ProductionSalesCorrelation />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
          
          {/* Fallback Route */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
        
        {/* Toast Notifications */}
        <ToastContainer
          position="top-right"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
        />
      </div>
    </Router>
  );
}

export default App;