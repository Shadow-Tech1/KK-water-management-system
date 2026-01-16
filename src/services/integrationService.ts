// Integration service to connect Production, Inventory, and Sales
import { ProductionBatch } from '../types/production';
import { InventoryItem } from '../types/inventory';
import { SalesRecord } from '../types/sales';
import { createInventoryItem, updateStockQuantity } from './supabase/inventoryService';
import { createStockMovement } from './supabase/stockMovementService';

export interface IntegrationEvent {
  type: 'production_completed' | 'inventory_updated' | 'sales_recorded';
  data: any;
  timestamp: string;
}

class IntegrationService {
  private listeners: ((event: IntegrationEvent) => void)[] = [];

  // Subscribe to integration events
  subscribe(listener: (event: IntegrationEvent) => void) {
    this.listeners.push(listener);
  }

  // Unsubscribe from integration events
  unsubscribe(listener: (event: IntegrationEvent) => void) {
    this.listeners = this.listeners.filter(l => l !== listener);
  }

  // Emit integration events
  private emit(event: IntegrationEvent) {
    this.listeners.forEach(listener => listener(event));
  }

  // Production to Inventory Integration
  async handleProductionCompleted(batch: ProductionBatch) {
    if (batch.status === 'completed' || batch.status === 'approved') {
      const inventoryItem: Omit<InventoryItem, 'id'> = {
        productCode: `KK-${batch.productType}-${batch.batchNumber.split('-').pop()}`,
        productName: `KayKay Natural ${batch.productType} Sachet`,
        productType: batch.productType,
        batchNumber: batch.batchNumber,
        location: 'factory',
        currentStock: batch.actualQuantity,
        reservedStock: 0,
        availableStock: batch.actualQuantity,
        minStockLevel: this.getMinStockLevel(batch.productType),
        maxStockLevel: this.getMaxStockLevel(batch.productType),
        unitCost: this.getUnitCost(batch.productType),
        sellingPrice: this.getSellingPrice(batch.productType),
        expiryDate: this.calculateExpiryDate(batch.productionDate),
        productionDate: batch.productionDate,
        supplier: 'KayKay Production',
        status: 'active',
        lastUpdated: new Date().toISOString().split('T')[0],
        notes: `Auto-generated from production batch ${batch.batchNumber}`
      };

      try {
        // Create inventory item in Firebase
        const inventoryId = await createInventoryItem(inventoryItem);
        
        // Create stock movement record
        await createStockMovement({
          movementType: 'inbound',
          productId: inventoryId,
          productName: inventoryItem.productName,
          productType: inventoryItem.productType,
          quantity: batch.actualQuantity,
          fromLocation: 'production',
          toLocation: 'factory',
          reference: batch.batchNumber,
          date: batch.productionDate,
          notes: `Auto-generated from production batch ${batch.batchNumber}`
        });

        this.emit({
          type: 'production_completed',
          data: { ...inventoryItem, id: inventoryId },
          timestamp: new Date().toISOString()
        });

        return { ...inventoryItem, id: inventoryId };
      } catch (error) {
        console.error('Error creating inventory item from production:', error);
        throw error;
      }
    }
    return null;
  }

  // Inventory to Sales Integration
  async handleSalesRecorded(salesRecord: SalesRecord, inventoryItemId?: string) {
    try {
      if (inventoryItemId) {
        // Update inventory stock quantity
        await updateStockQuantity(inventoryItemId, -salesRecord.quantity);
        
        // Create stock movement record
        await createStockMovement({
          movementType: 'outbound',
          productId: inventoryItemId,
          productName: `${salesRecord.product} Sachet`,
          productType: salesRecord.product,
          quantity: salesRecord.quantity,
          fromLocation: 'warehouse',
          toLocation: 'customer',
          reference: salesRecord.id,
          date: salesRecord.date,
          notes: `Sale to ${salesRecord.customer}`
        });
      }

      this.emit({
        type: 'sales_recorded',
        data: {
          productType: salesRecord.product,
          quantitySold: salesRecord.quantity,
          inventoryItemId
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error updating inventory from sales:', error);
      throw error;
    }
  }

  // Get minimum stock levels by product type
  private getMinStockLevel(productType: string): number {
    const levels = {
      '500ml': 5000,
      '1L': 3000,
      '5L': 1000,
      '10L': 500
    };
    return levels[productType as keyof typeof levels] || 1000;
  }

  // Get maximum stock levels by product type
  private getMaxStockLevel(productType: string): number {
    const levels = {
      '500ml': 25000,
      '1L': 15000,
      '5L': 5000,
      '10L': 2000
    };
    return levels[productType as keyof typeof levels] || 5000;
  }

  // Get unit costs by product type
  private getUnitCost(productType: string): number {
    const costs = {
      '500ml': 0.15,
      '1L': 0.25,
      '5L': 1.20,
      '10L': 2.50
    };
    return costs[productType as keyof typeof costs] || 0.25;
  }

  // Get selling prices by product type
  private getSellingPrice(productType: string): number {
    const prices = {
      '500ml': 0.25,
      '1L': 0.40,
      '5L': 1.80,
      '10L': 3.50
    };
    return prices[productType as keyof typeof prices] || 0.40;
  }

  // Calculate expiry date (typically 1 year from production)
  private calculateExpiryDate(productionDate: string): string {
    const prodDate = new Date(productionDate);
    const expiryDate = new Date(prodDate);
    expiryDate.setFullYear(expiryDate.getFullYear() + 1);
    return expiryDate.toISOString().split('T')[0];
  }

  // Check if production should trigger based on inventory levels
  shouldTriggerProduction(productType: string, currentStock: number): boolean {
    const minLevel = this.getMinStockLevel(productType);
    return currentStock <= minLevel;
  }

  // Get production recommendations based on sales trends
  getProductionRecommendations(salesData: any[], inventoryData: any[]): any[] {
    const recommendations = [];
    
    inventoryData.forEach(inventory => {
      const salesTrend = this.calculateSalesTrend(salesData, inventory.productType);
      const stockCoverage = inventory.currentStock / salesTrend.dailyAverage;
      
      if (stockCoverage < 7) {
        recommendations.push({
          productType: inventory.productType,
          action: 'increase_production',
          reason: `Low stock coverage: ${stockCoverage.toFixed(1)} days`,
          suggestedQuantity: Math.ceil(salesTrend.dailyAverage * 30) // 30 days coverage
        });
      } else if (stockCoverage > 60) {
        recommendations.push({
          productType: inventory.productType,
          action: 'reduce_production',
          reason: `High stock coverage: ${stockCoverage.toFixed(1)} days`,
          suggestedQuantity: Math.ceil(salesTrend.dailyAverage * 14) // 14 days coverage
        });
      }
    });
    
    return recommendations;
  }

  // Calculate sales trend for a product type
  private calculateSalesTrend(salesData: any[], productType: string): { dailyAverage: number; trend: 'increasing' | 'decreasing' | 'stable' } {
    const productSales = salesData.filter(sale => sale.productType === productType);
    const totalSales = productSales.reduce((sum, sale) => sum + sale.quantity, 0);
    const days = 30; // Last 30 days
    const dailyAverage = totalSales / days;
    
    // Simple trend calculation
    const recentSales = productSales.slice(-7).reduce((sum, sale) => sum + sale.quantity, 0);
    const olderSales = productSales.slice(-14, -7).reduce((sum, sale) => sum + sale.quantity, 0);
    
    let trend: 'increasing' | 'decreasing' | 'stable' = 'stable';
    if (recentSales > olderSales * 1.1) trend = 'increasing';
    else if (recentSales < olderSales * 0.9) trend = 'decreasing';
    
    return { dailyAverage, trend };
  }
}

// Export singleton instance
export const integrationService = new IntegrationService();
