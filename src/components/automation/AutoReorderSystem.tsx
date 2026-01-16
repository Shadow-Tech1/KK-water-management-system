import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { 
  AlertTriangle, 
  Package, 
  TrendingUp, 
  CheckCircle,
  Clock,
  Zap
} from 'lucide-react';
import { integrationService } from '../../services/integrationService';
import { InventoryItem } from '../../types/inventory';
import { ProductionBatch } from '../../types/production';

interface ReorderRecommendation {
  productType: string;
  currentStock: number;
  minStockLevel: number;
  recommendedQuantity: number;
  urgency: 'high' | 'medium' | 'low';
  reason: string;
}

export const AutoReorderSystem: React.FC = () => {
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([]);
  const [reorderRecommendations, setReorderRecommendations] = useState<ReorderRecommendation[]>([]);
  const [autoReorderEnabled, setAutoReorderEnabled] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load inventory data from Firebase (will be implemented)
    // For now, start with empty array
    setInventoryItems([]);
    setReorderRecommendations([]);
    setLoading(false);
  }, []);

  const generateReorderRecommendations = (inventory: InventoryItem[]) => {
    const recommendations: ReorderRecommendation[] = [];

    inventory.forEach(item => {
      if (item.currentStock <= item.minStockLevel) {
        const stockCoverage = item.currentStock / (item.minStockLevel * 0.1); // Days of stock
        const recommendedQuantity = Math.ceil(item.minStockLevel * 2); // 2x minimum stock
        
        let urgency: 'high' | 'medium' | 'low' = 'low';
        let reason = '';

        if (item.currentStock <= item.minStockLevel * 0.5) {
          urgency = 'high';
          reason = 'Critical stock level - immediate production needed';
        } else if (item.currentStock <= item.minStockLevel * 0.8) {
          urgency = 'medium';
          reason = 'Low stock level - production recommended';
        } else {
          urgency = 'low';
          reason = 'Approaching minimum stock level';
        }

        recommendations.push({
          productType: item.productType,
          currentStock: item.currentStock,
          minStockLevel: item.minStockLevel,
          recommendedQuantity,
          urgency,
          reason
        });
      }
    });

    setReorderRecommendations(recommendations);
  };

  const handleAutoReorder = (recommendation: ReorderRecommendation) => {
    // Create production batch automatically
    const newBatch: ProductionBatch = {
      id: `BATCH-${Date.now()}`,
      batchNumber: `KK-${new Date().getFullYear()}-${String(Date.now()).slice(-3)}`,
      productionDate: new Date().toISOString().split('T')[0],
      productType: recommendation.productType as any,
      targetQuantity: recommendation.recommendedQuantity,
      actualQuantity: 0,
      productionLine: 'Line 1',
      shift: 'morning',
      status: 'planning',
      rawMaterials: {
        sachetBags: recommendation.recommendedQuantity,
        caps: recommendation.recommendedQuantity,
        labels: recommendation.recommendedQuantity,
        waterUsed: recommendation.recommendedQuantity * 0.5 // 0.5L per sachet
      },
      waste: {
        damagedSachets: 0,
        rejectedQuantity: 0,
        wastePercentage: 0
      },
      notes: `Auto-generated reorder for ${recommendation.productType} - ${recommendation.reason}`,
      createdBy: 'Auto-Reorder System'
    };

    // Trigger production creation
    integrationService.handleProductionCompleted(newBatch);
    
    // Remove from recommendations
    setReorderRecommendations(prev => 
      prev.filter(rec => rec.productType !== recommendation.productType)
    );

    console.log('🚀 Auto-reorder triggered:', newBatch);
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'low': return 'text-blue-600 bg-blue-50 border-blue-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getUrgencyIcon = (urgency: string) => {
    switch (urgency) {
      case 'high': return <AlertTriangle className="h-5 w-5 text-red-600" />;
      case 'medium': return <Clock className="h-5 w-5 text-yellow-600" />;
      case 'low': return <CheckCircle className="h-5 w-5 text-blue-600" />;
      default: return <Package className="h-5 w-5 text-gray-600" />;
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
          <h2 className="text-2xl font-bold text-gray-900">Auto-Reorder System</h2>
          <p className="text-gray-600 mt-1">Automated production triggers based on inventory levels</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-blue-600" />
            <span className="text-sm font-medium">Auto-Reorder</span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={autoReorderEnabled}
                onChange={(e) => setAutoReorderEnabled(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>
        </div>
      </div>

      {/* Reorder Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-orange-600" />
            Reorder Recommendations
            <span className="bg-orange-100 text-orange-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
              {reorderRecommendations.length}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {reorderRecommendations.length === 0 ? (
            <div className="text-center py-8">
              <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">All Stock Levels Optimal</h3>
              <p className="text-gray-600">No reorder recommendations at this time.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {reorderRecommendations.map((rec, index) => (
                <div
                  key={index}
                  className={`p-4 border rounded-lg ${getUrgencyColor(rec.urgency)}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {getUrgencyIcon(rec.urgency)}
                      <div>
                        <h4 className="font-medium">{rec.productType} Sachet</h4>
                        <p className="text-sm opacity-75">{rec.reason}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm">
                        <span className="font-medium">{rec.currentStock}</span> / {rec.minStockLevel} units
                      </div>
                      <div className="text-xs opacity-75">
                        Recommend: {rec.recommendedQuantity} units
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleAutoReorder(rec)}
                        disabled={!autoReorderEnabled}
                      >
                        <Package className="h-4 w-4 mr-2" />
                        Auto-Produce
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Automation Status */}
      <Card>
        <CardHeader>
          <CardTitle>Automation Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <TrendingUp className="h-8 w-8 text-blue-600 mx-auto mb-2" />
              <h3 className="font-medium text-blue-900">Production Triggers</h3>
              <p className="text-sm text-blue-700">
                {autoReorderEnabled ? 'Active' : 'Disabled'}
              </p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" />
              <h3 className="font-medium text-green-900">Inventory Sync</h3>
              <p className="text-sm text-green-700">Real-time</p>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <Zap className="h-8 w-8 text-purple-600 mx-auto mb-2" />
              <h3 className="font-medium text-purple-900">Smart Alerts</h3>
              <p className="text-sm text-purple-700">Enabled</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
