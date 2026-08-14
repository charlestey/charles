import React from 'react';
import { Plus, Minus, RotateCcw, Calculator, Hash, PlusCircle } from 'lucide-react';
import { Product } from '../types';

interface QuickCounterGridProps {
  products: Product[];
  sales: Record<number, number>;
  onUpdateQuantity: (productId: number, newQty: number) => void;
  onClearAll: () => void;
  onQuickPresetFill: (presetSales: Record<number, number>) => void;
  onOpenAddProductModal: () => void;
}

export const QuickCounterGrid: React.FC<QuickCounterGridProps> = ({
  products,
  sales,
  onUpdateQuantity,
  onClearAll,
  onQuickPresetFill,
  onOpenAddProductModal,
}) => {
  const totalCount = Object.values(sales).reduce((sum: number, q: number) => sum + (q || 0), 0);

  const samplePresets = [
    {
      label: '常规早市销量 (约60粒)',
      data: { 1: 15, 2: 20, 3: 12, 4: 7, 5: 10, 8: 3, 9: 11 },
    },
    {
      label: '周末爆单销量 (约120粒)',
      data: { 1: 25, 2: 30, 3: 20, 4: 15, 5: 15, 6: 8, 7: 12, 8: 8, 9: 20 },
    },
  ];

  return (
    <div className="bg-white rounded-2xl p-5 border border-amber-200/80 shadow-xs space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <h3 className="text-base font-bold text-amber-950 flex items-center gap-2">
            <Calculator className="w-5 h-5 text-amber-600" />
            档口触控加减盘点面板 (共 {products.length} 款单品)
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            大触控按键快速加减点算，或直接输入卖出数量，支持自由增加/删除单品。
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs bg-amber-100 text-amber-950 px-3 py-1 rounded-full font-bold">
            今日已选: {totalCount} 粒
          </span>
          <button
            type="button"
            onClick={onClearAll}
            className="text-xs text-slate-500 hover:text-rose-600 hover:bg-rose-50 px-2.5 py-1 rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>清零</span>
          </button>
        </div>
      </div>

      {/* Quick Presets */}
      <div className="flex items-center gap-2 overflow-x-auto text-xs pb-1">
        <span className="text-slate-500 font-semibold shrink-0">快捷预设填入:</span>
        {samplePresets.map((preset, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => onQuickPresetFill(preset.data)}
            className="px-2.5 py-1 bg-slate-100 hover:bg-amber-100 hover:text-amber-900 text-slate-700 rounded-lg transition-colors cursor-pointer shrink-0 font-medium"
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Grid of Dynamic Products */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {products.map((product) => {
          const qty = sales[product.id] || 0;
          const isSelected = qty > 0;
          const price = typeof product.price === 'number' ? product.price : parseFloat(product.price as any) || 0;
          const cost = typeof product.cost === 'number' ? product.cost : parseFloat(product.cost as any) || 0;
          const profit = price - cost;

          return (
            <div
              key={product.id}
              className={`p-3 rounded-xl border transition-all flex flex-col justify-between gap-2.5 ${
                isSelected
                  ? 'border-amber-400 bg-amber-50/40 shadow-xs'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              {/* Product Info */}
              <div className="flex items-start justify-between gap-1">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-extrabold text-xs px-2 py-0.5 rounded bg-amber-800 text-amber-100">
                      {product.code || `${product.id}号`}
                    </span>
                    <span className="font-bold text-sm text-slate-900">
                      {product.name}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 mt-1 flex items-center gap-2">
                    <span>售价 RM {price.toFixed(2)}</span>
                    <span className="text-slate-300">|</span>
                    <span className="font-semibold text-emerald-700">
                      利润 RM {profit.toFixed(2)}
                    </span>
                  </div>
                </div>
                {isSelected && (
                  <span className="text-xs font-bold text-amber-800 bg-amber-200/80 px-2 py-0.5 rounded-md shrink-0">
                    RM {(qty * profit).toFixed(2)} 毛利
                  </span>
                )}
              </div>

              {/* Counter Controls */}
              <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onUpdateQuantity(product.id, Math.max(0, qty - 1))}
                    disabled={qty === 0}
                    className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-700 disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center font-bold text-sm transition-colors cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>

                  <div className="relative">
                    <input
                      type="number"
                      min="0"
                      value={qty === 0 ? '' : qty}
                      placeholder="0"
                      onChange={(e) => {
                        const val = parseInt(e.target.value) || 0;
                        onUpdateQuantity(product.id, Math.max(0, val));
                      }}
                      className="w-14 h-8 text-center text-sm font-black text-slate-900 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => onUpdateQuantity(product.id, qty + 1)}
                    className="w-8 h-8 rounded-lg bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white flex items-center justify-center font-bold text-sm transition-colors shadow-xs cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                {/* Quick Add step buttons */}
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onUpdateQuantity(product.id, qty + 5)}
                    className="px-2 py-1 text-[11px] font-bold bg-amber-100 text-amber-900 rounded hover:bg-amber-200 transition-colors cursor-pointer"
                  >
                    +5
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateQuantity(product.id, qty + 10)}
                    className="px-2 py-1 text-[11px] font-bold bg-amber-100 text-amber-900 rounded hover:bg-amber-200 transition-colors cursor-pointer"
                  >
                    +10
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {/* Add New Product Quick Action Tile */}
        <div
          onClick={onOpenAddProductModal}
          className="p-4 rounded-xl border-2 border-dashed border-amber-300 hover:border-amber-500 bg-amber-50/30 hover:bg-amber-50/70 transition-colors flex flex-col items-center justify-center gap-2 cursor-pointer group min-h-[110px]"
        >
          <PlusCircle className="w-7 h-7 text-amber-600 group-hover:scale-110 transition-transform" />
          <span className="text-xs font-bold text-amber-900">
            + 增加自定义新单品或改价
          </span>
          <span className="text-[11px] text-slate-400">
            可随时增删单品与配置成本
          </span>
        </div>
      </div>
    </div>
  );
};
