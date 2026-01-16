import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { 
  X, 
  Save, 
  TrendingUp,
  TrendingDown,
  Truck,
  AlertTriangle
} from 'lucide-react';

interface StockMovementFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (movementData: any) => void;
}

export const StockMovementForm: React.FC<StockMovementFormProps> = ({
  isOpen,
  onClose,
  onSubmit
}) => {
  const [formData, setFormData] = useState({
    movementType: 'inbound',
    productId: '',
    productName: '',
    quantity: '',
    fromLocation: '',
    toLocation: '',
    reason: '',
    reference: '',
    performedBy: '',
    notes: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.productId.trim()) {
      newErrors.productId = 'Product is required';
    }

    if (!formData.quantity || parseInt(formData.quantity) <= 0) {
      newErrors.quantity = 'Quantity must be greater than 0';
    }

    if (formData.movementType === 'transfer' && !formData.fromLocation) {
      newErrors.fromLocation = 'From location is required for transfers';
    }

    if (formData.movementType === 'transfer' && !formData.toLocation) {
      newErrors.toLocation = 'To location is required for transfers';
    }

    if (!formData.reason.trim()) {
      newErrors.reason = 'Reason is required';
    }

    if (!formData.reference.trim()) {
      newErrors.reference = 'Reference is required';
    }

    if (!formData.performedBy.trim()) {
      newErrors.performedBy = 'Performed by is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const movementData = {
      ...formData,
      quantity: parseInt(formData.quantity),
      id: `MOV${Date.now()}`,
      date: new Date().toISOString().split('T')[0]
    };

    onSubmit(movementData);
    onClose();
    
    // Reset form
    setFormData({
      movementType: 'inbound',
      productId: '',
      productName: '',
      quantity: '',
      fromLocation: '',
      toLocation: '',
      reason: '',
      reference: '',
      performedBy: '',
      notes: ''
    });
    setErrors({});
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const getMovementIcon = (type: string) => {
    switch (type) {
      case 'inbound':
        return <TrendingUp className="h-5 w-5 text-green-600" />;
      case 'outbound':
        return <TrendingDown className="h-5 w-5 text-red-600" />;
      case 'transfer':
        return <Truck className="h-5 w-5 text-blue-600" />;
      case 'adjustment':
        return <AlertTriangle className="h-5 w-5 text-orange-600" />;
      default:
        return <TrendingUp className="h-5 w-5" />;
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              {getMovementIcon(formData.movementType)}
              Stock Movement
            </CardTitle>
            <Button variant="outline" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Movement Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Movement Type *
              </label>
              <select
                name="movementType"
                value={formData.movementType}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="inbound">Inbound (Stock In)</option>
                <option value="outbound">Outbound (Stock Out)</option>
                <option value="transfer">Transfer (Location to Location)</option>
                <option value="adjustment">Adjustment (Stock Correction)</option>
              </select>
            </div>

            {/* Product Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Product *
              </label>
              <select
                name="productId"
                value={formData.productId}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.productId ? 'border-red-300' : 'border-gray-300'
                }`}
              >
                <option value="">Select Product</option>
                <option value="INV001">KayKay Natural 500ml Sachet</option>
                <option value="INV002">KayKay Natural 1L Sachet</option>
                <option value="INV003">KayKay Natural 5L Sachet</option>
                <option value="INV004">KayKay Natural 10L Sachet</option>
              </select>
              {errors.productId && (
                <p className="text-red-500 text-xs mt-1">{errors.productId}</p>
              )}
            </div>

            {/* Quantity */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Quantity *
              </label>
              <input
                type="number"
                name="quantity"
                value={formData.quantity}
                onChange={handleInputChange}
                placeholder="Enter quantity"
                min="1"
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.quantity ? 'border-red-300' : 'border-gray-300'
                }`}
              />
              {errors.quantity && (
                <p className="text-red-500 text-xs mt-1">{errors.quantity}</p>
              )}
            </div>

            {/* From Location (for transfers) */}
            {formData.movementType === 'transfer' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  From Location *
                </label>
                <select
                  name="fromLocation"
                  value={formData.fromLocation}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.fromLocation ? 'border-red-300' : 'border-gray-300'
                  }`}
                >
                  <option value="">Select From Location</option>
                  <option value="factory">Factory</option>
                  <option value="warehouse">Warehouse</option>
                  <option value="vehicle">Vehicle</option>
                  <option value="retail">Retail</option>
                </select>
                {errors.fromLocation && (
                  <p className="text-red-500 text-xs mt-1">{errors.fromLocation}</p>
                )}
              </div>
            )}

            {/* To Location (for transfers) */}
            {formData.movementType === 'transfer' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  To Location *
                </label>
                <select
                  name="toLocation"
                  value={formData.toLocation}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.toLocation ? 'border-red-300' : 'border-gray-300'
                  }`}
                >
                  <option value="">Select To Location</option>
                  <option value="factory">Factory</option>
                  <option value="warehouse">Warehouse</option>
                  <option value="vehicle">Vehicle</option>
                  <option value="retail">Retail</option>
                </select>
                {errors.toLocation && (
                  <p className="text-red-500 text-xs mt-1">{errors.toLocation}</p>
                )}
              </div>
            )}

            {/* Reason */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Reason *
              </label>
              <input
                type="text"
                name="reason"
                value={formData.reason}
                onChange={handleInputChange}
                placeholder="Enter reason for movement"
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.reason ? 'border-red-300' : 'border-gray-300'
                }`}
              />
              {errors.reason && (
                <p className="text-red-500 text-xs mt-1">{errors.reason}</p>
              )}
            </div>

            {/* Reference */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Reference *
              </label>
              <input
                type="text"
                name="reference"
                value={formData.reference}
                onChange={handleInputChange}
                placeholder="PO number, sales order, etc."
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.reference ? 'border-red-300' : 'border-gray-300'
                }`}
              />
              {errors.reference && (
                <p className="text-red-500 text-xs mt-1">{errors.reference}</p>
              )}
            </div>

            {/* Performed By */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Performed By *
              </label>
              <input
                type="text"
                name="performedBy"
                value={formData.performedBy}
                onChange={handleInputChange}
                placeholder="Enter name of person performing movement"
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.performedBy ? 'border-red-300' : 'border-gray-300'
                }`}
              />
              {errors.performedBy && (
                <p className="text-red-500 text-xs mt-1">{errors.performedBy}</p>
              )}
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Notes
              </label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleInputChange}
                rows={3}
                placeholder="Add any additional notes..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Movement Type Info */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                {getMovementIcon(formData.movementType)}
                <div>
                  <h4 className="text-sm font-medium text-blue-800">
                    {formData.movementType === 'inbound' && 'Inbound Movement'}
                    {formData.movementType === 'outbound' && 'Outbound Movement'}
                    {formData.movementType === 'transfer' && 'Transfer Movement'}
                    {formData.movementType === 'adjustment' && 'Stock Adjustment'}
                  </h4>
                  <p className="text-xs text-blue-600 mt-1">
                    {formData.movementType === 'inbound' && 'Stock coming into inventory (production, purchases)'}
                    {formData.movementType === 'outbound' && 'Stock leaving inventory (sales, waste, disposal)'}
                    {formData.movementType === 'transfer' && 'Stock moving between locations'}
                    {formData.movementType === 'adjustment' && 'Stock corrections due to discrepancies'}
                  </p>
                </div>
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit">
                <Save className="h-4 w-4 mr-2" />
                Record Movement
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </Modal>
  );
};
