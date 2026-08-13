import React from 'react';
import { Plus, Minus, RotateCcw, Calculator, Hash } from 'lucide-react';
import { Product } from '../types';

interface QuickCounterGridProps {
  products: Product[];
  sales: Record<number, number>;
  onUpdateQuantity: (productId: number, newQty: number) => void;
  onClearAll: () => void;
  onQuickPresetFill: (preset: Record<number, number>) => void;
}

export const QuickCounterGrid: React.FC<QuickCounterGridProps> = ({
  products,
  sales,
  onUpdateQuantity,
  onClearAll,
  onQuickPresetFill,
}) => {
  const totalCount = Object.values(sales).reduce((sum: number, q: number) => sum + (q || 0), 0);

  const samplePresets = [
    {
      name: '典型大忙日',
      counts: { 1: 15, 2: 20, 3: 12, 4: 7, 5: 10, 6: 4, 7: 5, 8: 3, 9: 11 },
    },
    {
      name: '平日清晨档',
      counts: { 1: 8, 2: 12, 3: 10, 4: 5, 5: 6, 6: 3, 7: 4, 8: 2, 9: 8 },
    },
  ];

  return (
    <div className="bg-white rounded-2xl p-5 border border-amber-200/80 shadow-xs space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-amber-950 flex items-center gap-2">
            <Calculator className="w-5 h-5 text-amber-600" />
            点单盘点 / 手动加减点算
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            点击加减按钮或直接修改数字，即时计算销售额与毛利润。
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {samplePresets.map((p, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onQuickPresetFill(p.counts)}
              className="text-xs px-2.5 py-1 bg-amber-50 text-amber-900 border border-amber-200 rounded-lg hover:bg-amber-100 transition-colors cursor-pointer"
            >
              填入“{p.name}”
            </button>
          ))}
          <button
            type="button"
            onClick={onClearAll}
            className="text-xs px-2.5 py-1 text-slate-600 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
            title="清空所有填报数据"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>重置</span>
          </button>
        </div>
      </div>

      {/* Grid of 9 products */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {products.map((product) => {
          const qty = sales[product.id] || 0;
          const isSelected = qty > 0;
          const price = typeof product.price === 'number' ? product.price : parseFloat(product.price) || 0;
          const cost = typeof product.cost === 'number' ? product.cost : parseFloat(product.cost) || 0;
          const profit = price - cost;

          return (
            <div
              key={product.id}
              className={`p-3.5 rounded-xl border transition-all flex flex-col justify-between ${
                isSelected
                  ? 'bg-amber-50/60 border-amber-400 shadow-xs ring-1 ring-amber-400/30'
                  : 'bg-slate-50/70 border-slate-200 hover:border-slate-300'
              }`}
            >
              {/* Product header info */}
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-xs px-1.5 py-0.5 rounded bg-amber-800 text-amber-100">
                      {product.code}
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

              {/* Quantity control */}
              <div className="mt-3 flex items-center justify-between gap-2 pt-2 border-t border-slate-200/60">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onUpdateQuantity(product.id, Math.max(0, qty - 1))}
                    className="w-8 h-8 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 flex items-center justify-center text-slate-700 active:scale-95 transition-all cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateQuantity(product.id, Math.max(0, qty - 5))}
                    className="px-1.5 py-1 text-[10px] font-bold rounded-md bg-slate-100 text-slate-600 hover:bg-slate-200 cursor-pointer"
                    title="-5粒"
                  >
                    -5
                  </button>
                </div>

                {/* Direct Number Input */}
                <div className="relative w-16">
                  <input
                    type="number"
                    min="0"
                    value={qty || ''}
                    onChange={(e) =>
                      onUpdateQuantity(
                        product.id,
                        Math.max(0, parseInt(e.target.value, 10) || 0)
                      )
                    }
                    placeholder="0"
                    className="w-full text-center font-bold text-sm py-1 border border-amber-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white"
                  />
                  <span className="absolute right-1 top-1.2 text-[10px] text-slate-400 pointer-events-none">
                    粒
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onUpdateQuantity(product.id, qty + 5)}
                    className="px-1.5 py-1 text-[10px] font-bold rounded-md bg-amber-100 text-amber-800 hover:bg-amber-200 cursor-pointer"
                    title="+5粒"
                  >
                    +5
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateQuantity(product.id, qty + 1)}
                    className="w-8 h-8 rounded-lg bg-amber-600 hover:bg-amber-700 text-white flex items-center justify-center active:scale-95 transition-all shadow-xs cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Total Quick Summary bar */}
      <div className="bg-amber-900 text-amber-50 p-3.5 rounded-xl flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Hash className="w-4 h-4 text-amber-400" />
          <span className="text-xs sm:text-sm font-semibold">当前输入已点算总数：</span>
        </div>
        <div className="text-right">
          <span className="text-lg font-bold text-amber-300">{totalCount}</span>
          <span className="text-xs text-amber-200 ml-1">粒面包单品</span>
        </div>
      </div>
    </div>
  );
};
