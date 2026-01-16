import React, { useState } from 'react';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { 
  X, 
  Save, 
  Calendar, 
  Package, 
  TestTube,
  Droplets,
  AlertTriangle
} from 'lucide-react';

interface BatchCreationFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (batchData: any) => void;
}

export const BatchCreationForm: React.FC<BatchCreationFormProps> = ({
  isOpen,
  onClose,
  onSubmit
}) => {
  const [formData, setFormData] = useState({
    productType: '500ml',
    targetQuantity: '',
    productionLine: 'Line A',
    shift: 'morning',
    productionDate: new Date().toISOString().split('T')[0],
    notes: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.targetQuantity || parseInt(formData.targetQuantity) <= 0) {
      newErrors.targetQuantity = 'Target quantity must be greater than 0';
    }

    if (!formData.productionDate) {
      newErrors.productionDate = 'Production date is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const batchData = {
      ...formData,
      targetQuantity: parseInt(formData.targetQuantity),
      id: `B${Date.now()}`,
      batchNumber: `KK-${new Date().getFullYear()}-${String(Date.now()).slice(-3)}`,
      status: 'planning',
      createdBy: 'Current User',
      actualQuantity: 0,
      rawMaterials: {
        sachetBags: parseInt(formData.targetQuantity),
        caps: parseInt(formData.targetQuantity),
        labels: parseInt(formData.targetQuantity),
        waterUsed: formData.productType === '500ml' ? parseInt(formData.targetQuantity) * 0.5 : 
                   formData.productType === '1L' ? parseInt(formData.targetQuantity) * 1 :
                   formData.productType === '5L' ? parseInt(formData.targetQuantity) * 5 :
                   parseInt(formData.targetQuantity) * 10
      },
      waste: {
        damagedSachets: 0,
        rejectedQuantity: 0,
        wastePercentage: 0
      }
    };

    onSubmit(batchData);
    onClose();
    
    // Reset form
    setFormData({
      productType: '500ml',
      targetQuantity: '',
      productionLine: 'Line A',
      shift: 'morning',
      productionDate: new Date().toISOString().split('T')[0],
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

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="w-full">
        <div className="flex items-center justify-between mb-4 sm:mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Package className="h-5 w-5 sm:h-6 sm:w-6" />
            <span className="hidden sm:inline">Create New Production Batch</span>
            <span className="sm:hidden">New Batch</span>
          </h2>
          <Button variant="outline" size="sm" onClick={onClose} className="flex-shrink-0">
            <X className="h-4 w-4" />
          </Button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
            {/* Grid Layout for Form Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              {/* Product Type */}
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Product Type *
                </label>
                <select
                  name="productType"
                  value={formData.productType}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 text-sm sm:text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="500ml">500ml Sachet</option>
                  <option value="1L">1L Sachet</option>
                  <option value="5L">5L Sachet</option>
                  <option value="10L">10L Sachet</option>
                </select>
              </div>

              {/* Target Quantity */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Target Quantity *
                </label>
                <input
                  type="number"
                  name="targetQuantity"
                  value={formData.targetQuantity}
                  onChange={handleInputChange}
                  placeholder="Enter quantity"
                  className={`w-full px-3 py-2 text-sm sm:text-base border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.targetQuantity ? 'border-red-300' : 'border-gray-300'
                  }`}
                />
                {errors.targetQuantity && (
                  <p className="text-red-500 text-xs mt-1">{errors.targetQuantity}</p>
                )}
              </div>

              {/* Production Line */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Production Line *
                </label>
                <select
                  name="productionLine"
                  value={formData.productionLine}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 text-sm sm:text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="Line A">Line A</option>
                  <option value="Line B">Line B</option>
                  <option value="Line C">Line C</option>
                  <option value="Line D">Line D</option>
                </select>
              </div>

              {/* Shift */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Production Shift *
                </label>
                <select
                  name="shift"
                  value={formData.shift}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 text-sm sm:text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="morning">Morning (6AM - 2PM)</option>
                  <option value="afternoon">Afternoon (2PM - 10PM)</option>
                  <option value="night">Night (10PM - 6AM)</option>
                </select>
              </div>

              {/* Production Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Production Date *
                </label>
                <input
                  type="date"
                  name="productionDate"
                  value={formData.productionDate}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 text-sm sm:text-base border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.productionDate ? 'border-red-300' : 'border-gray-300'
                  }`}
                />
                {errors.productionDate && (
                  <p className="text-red-500 text-xs mt-1">{errors.productionDate}</p>
                )}
              </div>

              {/* Notes - Full Width */}
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notes
                </label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleInputChange}
                  rows={3}
                  placeholder="Add any special instructions or notes for this batch..."
                  className="w-full px-3 py-2 text-sm sm:text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                />
              </div>
            </div>


            {/* Form Actions */}
            <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 sm:gap-3 pt-4 sm:pt-6 border-t">
              <Button 
                type="button" 
                variant="outline" 
                onClick={onClose}
                className="w-full sm:w-auto"
              >
                Cancel
              </Button>
              <Button 
                type="submit"
                className="w-full sm:w-auto"
              >
                <Save className="h-4 w-4 mr-2" />
                <span>Create Batch</span>
              </Button>
            </div>
          </form>
      </div>
    </Modal>
  );
};
