// @ts-nocheck
import React from 'react';
import { Product } from '../../services/dto/warehouse.dto';
import { Package, AlertTriangle } from 'lucide-react';

interface ProductStockInfoProps {
  product: Product;
  warehouseStock: number | null;
  inventoryStock: number | null;
  loading: boolean;
}

const ProductStockInfo: React.FC<ProductStockInfoProps> = ({
  product,
  warehouseStock,
  inventoryStock,
  loading,
}) => {
  if (loading) {
    return (
      <div className="bg-gray-50 border border-gray-200 rounded-md p-4 animate-pulse">
        <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
      </div>
    );
  }

  const hasWarehouseStock = warehouseStock !== null && warehouseStock > 0;
  const hasInventoryStock = inventoryStock !== null && inventoryStock > 0;

  return (
    <div className="bg-gray-50 border border-gray-200 rounded-md p-4">
      <div className="flex items-center mb-3">
        <Package className="h-5 w-5 text-gray-600 ml-2" />
        <h3 className="text-sm font-medium text-gray-900">
          اطلاعات موجودی: {product.product_name}  
        </h3>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">گاوصندوق عمده:</span>
          <div className="flex items-center">
            <span className={`text-sm font-medium ${hasWarehouseStock ? 'text-green-600' : 'text-red-600'}`}>
              {warehouseStock !== null ? `${warehouseStock} عدد` : 'نامشخص'}
            </span>
            {!hasWarehouseStock && (
              <AlertTriangle className="h-4 w-4 text-red-500 mr-1" />
            )}
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">گاوصندوق خرده:</span>
          <div className="flex items-center">
            <span className={`text-sm font-medium ${hasInventoryStock ? 'text-green-600' : 'text-gray-600'}`}>
              {inventoryStock !== null ? `${inventoryStock} عدد` : 'نامشخص'}
            </span>
          </div>
        </div>
      </div>

      {!hasWarehouseStock && (
        <div className="mt-3 flex items-center text-red-600 text-sm">
          <AlertTriangle className="h-4 w-4 ml-1" />
          این محصول در گاوصندوق عمده موجود نیست
        </div>
      )}
    </div>
  );
};

export default ProductStockInfo;