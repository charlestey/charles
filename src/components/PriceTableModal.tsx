import React from 'react';
import { X, Receipt, Check, Info, RotateCcw, DollarSign, Calendar } from 'lucide-react';
import { Product } from '../types';

interface PriceTableModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  onUpdateProduct: (id: number, field: 'price' | 'cost' | 'name', value: number | string) => void;
  onResetProducts: () => void;
  fixedRent: number;
  onUpdateFixedRent: (rent: number) => void;
  daysInMonth: number;
  onUpdateDaysInMonth: (days: number) => void;
}

export const PriceTableModal: React.FC<PriceTableModalProps> = ({
  isOpen,
  onClose,
  products,
  onUpdateProduct,
  onResetProducts,
  fixedRent,
  onUpdateFixedRent,
  daysInMonth,
  onUpdateDaysInMonth,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-200 my-auto">
        {/* Header */}
        <div className="bg-amber-900 text-amber-50 px-5 py-4 flex items-center justify-between border-b border-amber-800">
          <div className="flex items-center gap-2.5">
            <Receipt className="w-5 h-5 text-amber-300" />
            <div>
              <h2 className="text-base sm:text-lg font-bold">单品价格、成本与固定租金自定义设置</h2>
              <p className="text-xs text-amber-200">支持自由修改每一粒售价、成本及租金，实时重算所有数据</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-amber-200 hover:text-white p-1.5 rounded-lg hover:bg-amber-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6 text-slate-800">
          {/* Information banner */}
          <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-3.5 flex items-start gap-3 text-xs text-amber-950">
            <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold text-amber-900">
                💡 提示：所有的售价、成本与租金均为自由可编辑格式
              </p>
              <p className="text-slate-600 leading-relaxed">
                输入框内数值修改后将自动保存并立即更新核算逻辑：<br />
                <strong className="text-emerald-700 font-semibold">单粒利润 = 售价 - 成本</strong>；
                <strong className="text-amber-800 font-semibold"> 每日分摊租金 = 月租金 ÷ 月天数</strong>。
              </p>
            </div>
          </div>

          {/* Product Table */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-amber-600" />
                9 大单品售价与成本明细表
              </h3>
              <button
                type="button"
                onClick={onResetProducts}
                className="text-xs text-slate-500 hover:text-amber-800 flex items-center gap-1 hover:underline cursor-pointer"
                title="重置恢复初始默认数据"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>恢复默认价格</span>
              </button>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200 shadow-xs">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-amber-50/90 text-amber-950 font-bold border-b border-amber-200">
                  <tr>
                    <th className="py-2.5 px-3">编号</th>
                    <th className="py-2.5 px-3 min-w-[120px]">单品名称</th>
                    <th className="py-2.5 px-3 text-center min-w-[110px]">售价 (RM)</th>
                    <th className="py-2.5 px-3 text-center min-w-[110px]">成本 (RM)</th>
                    <th className="py-2.5 px-3 text-right text-amber-900 font-bold min-w-[110px]">
                      单粒利润 (RM)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {products.map((p) => {
                    const priceNum = typeof p.price === 'number' ? p.price : parseFloat(p.price) || 0;
                    const costNum = typeof p.cost === 'number' ? p.cost : parseFloat(p.cost) || 0;
                    const profitNum = Math.round((priceNum - costNum) * 100) / 100;

                    return (
                      <tr key={p.id} className="hover:bg-amber-50/30 transition-colors">
                        <td className="py-2.5 px-3 font-bold text-amber-900 shrink-0">
                          <span className="px-2 py-0.5 bg-amber-800 text-amber-100 rounded text-xs">
                            {p.code}
                          </span>
                        </td>

                        {/* Product Name Editable */}
                        <td className="py-2 px-3">
                          <input
                            type="text"
                            value={p.name}
                            onChange={(e) => onUpdateProduct(p.id, 'name', e.target.value)}
                            className="w-full px-2 py-1 text-xs sm:text-sm border border-slate-200 rounded focus:border-amber-500 focus:outline-none font-medium text-slate-900 bg-white"
                          />
                        </td>

                        {/* Price Input */}
                        <td className="py-2 px-3">
                          <div className="relative flex items-center justify-center">
                            <span className="absolute left-2 text-slate-400 text-xs font-semibold">RM</span>
                            <input
                              type="number"
                              step="0.1"
                              min="0"
                              value={p.price}
                              onChange={(e) =>
                                onUpdateProduct(p.id, 'price', parseFloat(e.target.value) || 0)
                              }
                              className="w-24 pl-8 pr-2 py-1 text-center text-xs sm:text-sm font-bold border border-amber-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white"
                            />
                          </div>
                        </td>

                        {/* Cost Input */}
                        <td className="py-2 px-3">
                          <div className="relative flex items-center justify-center">
                            <span className="absolute left-2 text-slate-400 text-xs font-semibold">RM</span>
                            <input
                              type="number"
                              step="0.05"
                              min="0"
                              value={p.cost}
                              onChange={(e) =>
                                onUpdateProduct(p.id, 'cost', parseFloat(e.target.value) || 0)
                              }
                              className="w-24 pl-8 pr-2 py-1 text-center text-xs sm:text-sm font-bold border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white"
                            />
                          </div>
                        </td>

                        {/* Profit Live Calculation */}
                        <td className="py-2.5 px-3 text-right">
                          <span
                            className={`inline-block px-2.5 py-1 rounded-lg text-xs font-extrabold ${
                              profitNum >= 0
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                : 'bg-rose-100 text-rose-800 border border-rose-200'
                            }`}
                          >
                            {profitNum >= 0 ? '+' : ''}RM {profitNum.toFixed(2)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Fixed Rent & Period Settings */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-amber-600" />
              档口固定成本与分摊设置
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  月度固定租金 / 运营固定成本 (RM)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-medium">
                    RM
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="50"
                    value={fixedRent}
                    onChange={(e) => onUpdateFixedRent(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full pl-10 pr-3 py-2 border border-slate-300 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  每月核算天数（天/月）
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="1"
                    max="31"
                    value={daysInMonth}
                    onChange={(e) => onUpdateDaysInMonth(Math.max(1, Math.min(31, Number(e.target.value) || 30)))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-medium">
                    天
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-amber-100/60 border border-amber-200 rounded-xl p-3 flex items-center justify-between text-xs">
              <span className="text-amber-900 font-semibold">折算每日分摊租金成本：</span>
              <span className="text-sm font-black text-amber-950">
                RM {((fixedRent || 0) / (daysInMonth || 30)).toFixed(2)} / 天
              </span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-6 py-3.5 border-t border-slate-200 flex justify-between items-center">
          <span className="text-xs text-slate-500">所有的数值更改将自动实时保存</span>
          <button
            onClick={onClose}
            className="inline-flex items-center gap-1.5 bg-amber-800 hover:bg-amber-900 text-white px-5 py-2 rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>保存并关闭</span>
          </button>
        </div>
      </div>
    </div>
  );
};
