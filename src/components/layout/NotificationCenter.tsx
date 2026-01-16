import React, { useState } from 'react';
import { 
  Bell, 
  X, 
  Check, 
  AlertTriangle, 
  Info, 
  CheckCircle, 
  XCircle,
} from 'lucide-react';
import { format } from 'date-fns';
import { clsx } from 'clsx';

interface Alert {
  id: string;
  title: string;
  message: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  timestamp: Date;
  isRead: boolean;
  isResolved: boolean;
}

interface NotificationCenterProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({ isOpen, onClose }) => {
  // Simple local state for notifications (can be replaced with Firebase later)
  const [alerts, setAlerts] = useState<Alert[]>([]);
  
  const markAlertAsRead = (id: string) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === id ? { ...alert, isRead: true } : alert
    ));
  };
  
  const resolveAlert = (id: string) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === id ? { ...alert, isResolved: true } : alert
    ));
  };

  if (!isOpen) return null;

  const getNotificationIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
        return <XCircle className="h-5 w-5 text-red-500" />;
      case 'high':
        return <AlertTriangle className="h-5 w-5 text-amber-500" />;
      case 'medium':
        return <Info className="h-5 w-5 text-blue-500" />;
      default:
        return <CheckCircle className="h-5 w-5 text-green-500" />;
    }
  };

  const getNotificationBg = (severity: string, read: boolean) => {
    const baseClasses = read ? 'bg-gray-50' : 'bg-white';
    switch (severity) {
      case 'critical':
        return `${baseClasses} border-l-4 border-red-500`;
      case 'high':
        return `${baseClasses} border-l-4 border-amber-500`;
      case 'medium':
        return `${baseClasses} border-l-4 border-blue-500`;
      default:
        return `${baseClasses} border-l-4 border-green-500`;
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-black bg-opacity-50" onClick={onClose} />
      <div className="absolute right-0 top-0 h-full w-96 bg-white shadow-xl">
        <div className="flex flex-col h-full">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center">
            <Bell className="mr-2 h-5 w-5" />
            Alerts ({alerts.length})
          </h2>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
              title="Close notifications"
              aria-label="Close notifications"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

          <div className="flex-1 overflow-y-auto">
            {alerts.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-500">
                <Bell className="h-12 w-12 mb-4 text-gray-300" />
                <p>No alerts</p>
              </div>
            ) : (
              <div className="space-y-0">
                {alerts.map((alert) => (
                  <div
                    key={alert.id}
                    className={clsx(
                      'p-4 border-b border-gray-100 transition-colors hover:bg-gray-50',
                      getNotificationBg(alert.severity, alert.isRead)
                    )}
                  >
                    <div className="flex items-start space-x-3">
                      {getNotificationIcon(alert.severity)}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <p className={clsx(
                              'text-sm font-medium',
                              alert.isRead ? 'text-gray-600' : 'text-gray-900'
                            )}>
                              {alert.title}
                            </p>
                            <p className={clsx(
                              'text-sm mt-1',
                              alert.isRead ? 'text-gray-500' : 'text-gray-700'
                            )}>
                              {alert.message}
                            </p>
                            <p className="text-xs text-gray-400 mt-2">
                              {format(alert.timestamp, 'MMM dd, HH:mm')}
                            </p>
                          </div>
                          <div className="flex gap-1 ml-2">
                            {!alert.isRead && (
                              <button
                                onClick={() => markAlertAsRead(alert.id)}
                                className="p-1 text-gray-400 hover:text-gray-600"
                                title="Mark as read"
                              >
                                <Check className="h-3 w-3" />
                              </button>
                            )}
                            {!alert.isResolved && (
                              <button
                                onClick={() => resolveAlert(alert.id)}
                                className="p-1 text-gray-400 hover:text-green-600"
                                title="Resolve"
                              >
                                <CheckCircle className="h-3 w-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};