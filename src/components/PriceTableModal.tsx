import React, { useState } from 'react';
import {
  X,
  Receipt,
  Check,
  Plus,
  Trash2,
  RotateCcw,
  DollarSign,
  Scale,
  Building,
  Package,
  Info,
  TrendingUp,
  Sliders,
  AlertTriangle,
} from 'lucide-react';
import { Product, CostStructure, BreakEvenAnalysis } from '../types';

interface PriceTableModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  onAddProduct: (product: Omit<Product, 'id'>) => void;
  onDeleteProduct: (id: number) => void;
  onUpdateProduct: (id: number, field: 'price' | 'cost' | 'name' | 'code', value: number | string) => void;
  onResetProducts: () => void;
  costStructure: CostStructure;
  onUpdateCostStructure: (updates: Partial<CostStructure>) => void;
  onResetCostStructure: () => void;
  breakEven: BreakEvenAnalysis;
}

export const PriceTableModal: React.FC<PriceTableModalProps> = ({
  isOpen,
  onClose,
  products,
  onAddProduct,
  onDeleteProduct,
  onUpdateProduct,
  onResetProducts,
  costStructure,
  onUpdateCostStructure,
  onResetCostStructure,
  breakEven,
}) => {
  const [activeTab, setActiveTab] = useState<'products' | 'costs' | 'bep'>('products');

  // Form state for adding new product
  const [newCode, setNewCode] = useState('');
  const [newName, setNewName] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newCost, setNewCost] = useState('');
  const [addError, setAddError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) {
      setAddError('请输入单品名称');
      return;
    }
    const priceNum = parseFloat(newPrice);
    const costNum = parseFloat(newCost);
    if (isNaN(priceNum) || priceNum < 0) {
      setAddError('请输入合法的售价 (RM)');
      return;
    }
    if (isNaN(costNum) || costNum < 0) {
      setAddError('请输入合法的成本 (RM)');
      return;
    }

    const autoCode = newCode.trim() || `${products.length + 1}号`;
    const profit = Math.round((priceNum - costNum) * 100) / 100;

    onAddProduct({
      code: autoCode,
      name: newName.trim(),
      fullName: `${autoCode} ${newName.trim()}`,
      price: priceNum,
      cost: costNum,
      profit,
    });

    // Reset form
    setNewCode('');
    setNewName('');
    setNewPrice('');
    setNewCost('');
    setAddError(null);
  };

  const nextSuggestedCode = `${products.length + 1}号`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[94vh] flex flex-col overflow-hidden border border-slate-200 my-auto">
        {/* Header */}
        <div className="bg-amber-900 text-amber-50 px-5 py-4 flex items-center justify-between border-b border-amber-800">
          <div className="flex items-center gap-2.5">
            <Receipt className="w-5 h-5 text-amber-300 shrink-0" />
            <div>
              <h2 className="text-base sm:text-lg font-bold">单品菜单管理、成本配置与盈亏平衡点 (BEP)</h2>
              <p className="text-xs text-amber-200">
                自由增删单品 · 每一粒售价成本自定义 · 固定与变动成本精算 · 自动测算保本点
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-amber-200 hover:text-white p-1.5 rounded-lg hover:bg-amber-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="bg-amber-950/20 px-5 pt-3 border-b border-slate-200 flex gap-2 sm:gap-4 overflow-x-auto text-xs sm:text-sm font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab('products')}
            className={`pb-3 px-2 flex items-center gap-1.5 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'products'
                ? 'border-amber-700 text-amber-900 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Receipt className="w-4 h-4 text-amber-600" />
            <span>单品菜单明细 (共 {products.length} 款)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('costs')}
            className={`pb-3 px-2 flex items-center gap-1.5 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'costs'
                ? 'border-amber-700 text-amber-900 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Building className="w-4 h-4 text-amber-600" />
            <span>固定与变动成本配置</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('bep')}
            className={`pb-3 px-2 flex items-center gap-1.5 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'bep'
                ? 'border-amber-700 text-amber-900 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Scale className="w-4 h-4 text-amber-600" />
            <span>盈亏平衡点 (BEP) 测算</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6 text-slate-800 flex-1">
          {/* TAB 1: PRODUCTS MANAGER */}
          {activeTab === 'products' && (
            <div className="space-y-6">
              {/* Info banner */}
              <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-3.5 flex items-start gap-3 text-xs text-amber-950">
                <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-amber-900">
                    💡 支持随意增加、删除或修改任意单品
                  </p>
                  <p className="text-slate-600 mt-0.5">
                    你可以添加新单品（如10号、特色套餐、加蛋、饮料等），也可删除不需要的单品。修改后的单品将在拍照识别、文字输入和加减盘点中实时生效。
                  </p>
                </div>
              </div>

              {/* Add New Product Form */}
              <form
                onSubmit={handleAddSubmit}
                className="bg-slate-50 border border-amber-200/80 rounded-2xl p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
                    <Plus className="w-4 h-4 text-amber-700" />
                    添加新单品
                  </h4>
                  <span className="text-[11px] text-slate-400">
                    编号未填时默认使用 “{nextSuggestedCode}”
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 text-xs">
                  <div>
                    <label className="block text-slate-600 font-medium mb-1">单品编号</label>
                    <input
                      type="text"
                      placeholder={`如: ${nextSuggestedCode}`}
                      value={newCode}
                      onChange={(e) => setNewCode(e.target.value)}
                      className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-600 font-medium mb-1">
                      单品名称 <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="如: 芝士肉干蛋 / 加蛋"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-600 font-medium mb-1">
                      售价 (RM) <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 font-semibold">RM</span>
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        placeholder="7.50"
                        value={newPrice}
                        onChange={(e) => setNewPrice(e.target.value)}
                        className="w-full pl-8 pr-2 py-1.5 border border-amber-300 rounded-lg bg-white font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-600 font-medium mb-1">
                      食材成本 (RM) <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 font-semibold">RM</span>
                      <input
                        type="number"
                        step="0.05"
                        min="0"
                        placeholder="2.50"
                        value={newCost}
                        onChange={(e) => setNewCost(e.target.value)}
                        className="w-full pl-8 pr-2 py-1.5 border border-slate-300 rounded-lg bg-white font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
                      />
                    </div>
                  </div>
                </div>

                {addError && (
                  <p className="text-xs text-rose-600 font-medium">{addError}</p>
                )}

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-amber-700 hover:bg-amber-800 text-white rounded-lg text-xs font-bold transition-colors shadow-xs cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>确认添加到单品列表</span>
                  </button>
                </div>
              </form>

              {/* Products Table */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs sm:text-sm font-bold text-slate-900 flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-amber-600" />
                    当前单品列表（直接点击数值修改，右侧可删除）
                  </h3>
                  <button
                    type="button"
                    onClick={onResetProducts}
                    className="text-xs text-slate-500 hover:text-amber-800 flex items-center gap-1 hover:underline cursor-pointer"
                    title="重置恢复初始 9 大默认数据"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>恢复默认 9 大单品</span>
                  </button>
                </div>

                <div className="overflow-x-auto rounded-xl border border-slate-200 shadow-xs">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="bg-amber-50/90 text-amber-950 font-bold border-b border-amber-200">
                      <tr>
                        <th className="py-2.5 px-3 w-20">编号</th>
                        <th className="py-2.5 px-3 min-w-[130px]">单品名称</th>
                        <th className="py-2.5 px-3 text-center min-w-[100px]">售价 (RM)</th>
                        <th className="py-2.5 px-3 text-center min-w-[100px]">成本 (RM)</th>
                        <th className="py-2.5 px-3 text-right text-amber-900 font-bold min-w-[100px]">
                          单粒利润
                        </th>
                        <th className="py-2.5 px-2 text-center w-12">操作</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      {products.map((p) => {
                        const priceNum = typeof p.price === 'number' ? p.price : parseFloat(p.price) || 0;
                        const costNum = typeof p.cost === 'number' ? p.cost : parseFloat(p.cost) || 0;
                        const profitNum = Math.round((priceNum - costNum) * 100) / 100;
                        const marginPercent = priceNum > 0 ? Math.round((profitNum / priceNum) * 100) : 0;

                        return (
                          <tr key={p.id} className="hover:bg-amber-50/30 transition-colors">
                            {/* Code */}
                            <td className="py-2 px-3">
                              <input
                                type="text"
                                value={p.code}
                                onChange={(e) => onUpdateProduct(p.id, 'code', e.target.value)}
                                className="w-16 px-1.5 py-1 text-xs font-bold text-amber-900 bg-amber-100/60 border border-amber-300 rounded text-center"
                              />
                            </td>

                            {/* Name */}
                            <td className="py-2 px-3">
                              <input
                                type="text"
                                value={p.name}
                                onChange={(e) => onUpdateProduct(p.id, 'name', e.target.value)}
                                className="w-full px-2 py-1 text-xs sm:text-sm border border-slate-200 rounded focus:border-amber-500 font-medium text-slate-900 bg-white"
                              />
                            </td>

                            {/* Price */}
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
                                  className="w-20 pl-8 pr-1 py-1 text-center text-xs sm:text-sm font-bold border border-amber-300 rounded-lg focus:ring-2 focus:ring-amber-500 bg-white"
                                />
                              </div>
                            </td>

                            {/* Cost */}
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
                                  className="w-20 pl-8 pr-1 py-1 text-center text-xs sm:text-sm font-bold border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 bg-white"
                                />
                              </div>
                            </td>

                            {/* Profit Live */}
                            <td className="py-2.5 px-3 text-right">
                              <div className="flex flex-col items-end">
                                <span
                                  className={`inline-block px-2 py-0.5 rounded text-xs font-extrabold ${
                                    profitNum >= 0
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : 'bg-rose-100 text-rose-800'
                                  }`}
                                >
                                  {profitNum >= 0 ? '+' : ''}RM {profitNum.toFixed(2)}
                                </span>
                                <span className="text-[10px] text-slate-400">
                                  毛利率 {marginPercent}%
                                </span>
                              </div>
                            </td>

                            {/* Delete */}
                            <td className="py-2 px-2 text-center">
                              <button
                                type="button"
                                onClick={() => {
                                  if (products.length <= 1) {
                                    alert('菜单中至少需要保留 1 个单品！');
                                    return;
                                  }
                                  if (window.confirm(`确定要删除单品 “${p.code} ${p.name}” 吗？`)) {
                                    onDeleteProduct(p.id);
                                  }
                                }}
                                className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors cursor-pointer"
                                title="删除该单品"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: FIXED & VARIABLE COSTS */}
          {activeTab === 'costs' && (
            <div className="space-y-6">
              {/* Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-xl">
                  <span className="text-xs text-amber-800 font-semibold">月度总固定成本 (TFC)</span>
                  <div className="mt-1 flex items-baseline gap-1">
                    <span className="text-xs font-bold text-amber-700">RM</span>
                    <span className="text-2xl font-black text-amber-950">
                      {breakEven.monthlyFixedCost.toLocaleString()}
                    </span>
                    <span className="text-xs text-slate-500 font-normal">/ 月</span>
                  </div>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                  <span className="text-xs text-slate-600 font-semibold">折算每日分摊固定成本</span>
                  <div className="mt-1 flex items-baseline gap-1">
                    <span className="text-xs font-bold text-slate-500">RM</span>
                    <span className="text-2xl font-black text-slate-900">
                      {breakEven.dailyFixedCost.toFixed(2)}
                    </span>
                    <span className="text-xs text-slate-500 font-normal">/ 天</span>
                  </div>
                </div>

                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
                  <span className="text-xs text-emerald-800 font-semibold">单粒额外变动耗材成本</span>
                  <div className="mt-1 flex items-baseline gap-1">
                    <span className="text-xs font-bold text-emerald-700">RM</span>
                    <span className="text-2xl font-black text-emerald-800">
                      {((costStructure.packagingPerUnit || 0) + (costStructure.miscVariablePerUnit || 0)).toFixed(2)}
                    </span>
                    <span className="text-xs text-slate-500 font-normal">/ 粒</span>
                  </div>
                </div>
              </div>

              {/* Fixed Costs Breakdown */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Building className="w-4 h-4 text-amber-700" />
                    月度固定成本项（不随销量变动的开销）
                  </h3>
                  <button
                    type="button"
                    onClick={onResetCostStructure}
                    className="text-xs text-slate-500 hover:text-amber-800 flex items-center gap-1 hover:underline cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>恢复默认设置</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                  {/* Rent */}
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      档口月租金 (RM/月) <span className="text-amber-700 font-bold">*主要固定成本</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">RM</span>
                      <input
                        type="number"
                        min="0"
                        step="50"
                        value={costStructure.rentMonthly}
                        onChange={(e) =>
                          onUpdateCostStructure({ rentMonthly: Math.max(0, parseFloat(e.target.value) || 0) })
                        }
                        className="w-full pl-10 pr-3 py-2 border border-amber-300 rounded-xl text-sm font-black text-slate-900 bg-white focus:ring-2 focus:ring-amber-500"
                      />
                    </div>
                  </div>

                  {/* Labor */}
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      固定人工/帮工工资 (RM/月)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">RM</span>
                      <input
                        type="number"
                        min="0"
                        step="50"
                        placeholder="0"
                        value={costStructure.laborMonthly || ''}
                        onChange={(e) =>
                          onUpdateCostStructure({ laborMonthly: Math.max(0, parseFloat(e.target.value) || 0) })
                        }
                        className="w-full pl-10 pr-3 py-2 border border-slate-300 rounded-xl text-sm font-bold text-slate-900 bg-white focus:ring-2 focus:ring-amber-500"
                      />
                    </div>
                  </div>

                  {/* Utilities */}
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      水电燃气固定杂费 (RM/月)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">RM</span>
                      <input
                        type="number"
                        min="0"
                        step="20"
                        placeholder="0"
                        value={costStructure.utilitiesMonthly || ''}
                        onChange={(e) =>
                          onUpdateCostStructure({ utilitiesMonthly: Math.max(0, parseFloat(e.target.value) || 0) })
                        }
                        className="w-full pl-10 pr-3 py-2 border border-slate-300 rounded-xl text-sm font-bold text-slate-900 bg-white focus:ring-2 focus:ring-amber-500"
                      />
                    </div>
                  </div>

                  {/* Other Fixed */}
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      其他固定杂费/执照/网络 (RM/月)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">RM</span>
                      <input
                        type="number"
                        min="0"
                        step="10"
                        placeholder="0"
                        value={costStructure.otherFixedMonthly || ''}
                        onChange={(e) =>
                          onUpdateCostStructure({ otherFixedMonthly: Math.max(0, parseFloat(e.target.value) || 0) })
                        }
                        className="w-full pl-10 pr-3 py-2 border border-slate-300 rounded-xl text-sm font-bold text-slate-900 bg-white focus:ring-2 focus:ring-amber-500"
                      />
                    </div>
                  </div>

                  {/* Days */}
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      每月核算营业天数 (天/月)
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min="1"
                        max="31"
                        value={costStructure.daysInMonth}
                        onChange={(e) =>
                          onUpdateCostStructure({
                            daysInMonth: Math.max(1, Math.min(31, parseInt(e.target.value) || 30)),
                          })
                        }
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm font-bold text-slate-900 bg-white focus:ring-2 focus:ring-amber-500"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-semibold">天</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Variable Costs Breakdown */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Package className="w-4 h-4 text-emerald-700" />
                  额外变动成本项（每多卖1粒面包所产生的边际成本）
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      单粒包装袋 / 纸袋 / 胶袋 (RM/粒)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">RM</span>
                      <input
                        type="number"
                        min="0"
                        step="0.05"
                        placeholder="0.00"
                        value={costStructure.packagingPerUnit || ''}
                        onChange={(e) =>
                          onUpdateCostStructure({
                            packagingPerUnit: Math.max(0, parseFloat(e.target.value) || 0),
                          })
                        }
                        className="w-full pl-10 pr-3 py-2 border border-slate-300 rounded-xl text-sm font-bold text-slate-900 bg-white focus:ring-2 focus:ring-amber-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      单粒酱料 / 调味 / 纸巾消耗 (RM/粒)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">RM</span>
                      <input
                        type="number"
                        min="0"
                        step="0.05"
                        placeholder="0.00"
                        value={costStructure.miscVariablePerUnit || ''}
                        onChange={(e) =>
                          onUpdateCostStructure({
                            miscVariablePerUnit: Math.max(0, parseFloat(e.target.value) || 0),
                          })
                        }
                        className="w-full pl-10 pr-3 py-2 border border-slate-300 rounded-xl text-sm font-bold text-slate-900 bg-white focus:ring-2 focus:ring-amber-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      外卖平台 / 支付手续费抽成 (%)
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        max="50"
                        step="0.5"
                        placeholder="0"
                        value={costStructure.commissionRatePercent || ''}
                        onChange={(e) =>
                          onUpdateCostStructure({
                            commissionRatePercent: Math.max(0, parseFloat(e.target.value) || 0),
                          })
                        }
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm font-bold text-slate-900 bg-white focus:ring-2 focus:ring-amber-500"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-semibold">%</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: BREAK-EVEN POINT (BEP) CALCULATOR */}
          {activeTab === 'bep' && (
            <div className="space-y-6">
              {/* BEP Target Dashboard */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Daily BEP */}
                <div className="bg-gradient-to-br from-amber-900 to-amber-950 text-white rounded-2xl p-5 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 bg-amber-800 text-amber-200 rounded-md text-xs font-bold">
                      每日保本目标 (Daily BEP)
                    </span>
                    <Scale className="w-5 h-5 text-amber-400" />
                  </div>

                  <div className="space-y-1">
                    <span className="text-xs text-amber-200/80">每日需售出销量保本：</span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl font-black text-amber-300">
                        {breakEven.dailyBreakEvenUnits}
                      </span>
                      <span className="text-sm font-bold text-amber-100">粒 / 天</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-amber-800/80 flex items-center justify-between text-xs text-amber-200/90">
                    <span>每日保本营业额：</span>
                    <span className="font-bold text-white">
                      RM {breakEven.dailyBreakEvenRevenue.toFixed(2)} / 天
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-amber-200/90">
                    <span>每日需覆盖固定成本：</span>
                    <span className="font-bold text-amber-300">
                      RM {breakEven.dailyFixedCost.toFixed(2)} / 天
                    </span>
                  </div>
                </div>

                {/* Monthly BEP */}
                <div className="bg-slate-900 text-white rounded-2xl p-5 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 bg-slate-800 text-slate-200 rounded-md text-xs font-bold">
                      全月保本目标 (Monthly BEP)
                    </span>
                    <Building className="w-5 h-5 text-amber-400" />
                  </div>

                  <div className="space-y-1">
                    <span className="text-xs text-slate-300">全月需售出总销量保本：</span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl font-black text-emerald-400">
                        {breakEven.monthlyBreakEvenUnits}
                      </span>
                      <span className="text-sm font-bold text-slate-200">粒 / 月</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs text-slate-300">
                    <span>全月保本总营业额：</span>
                    <span className="font-bold text-white">
                      RM {breakEven.monthlyBreakEvenRevenue.toFixed(2)} / 月
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-300">
                    <span>全月需覆盖固定总成本：</span>
                    <span className="font-bold text-amber-400">
                      RM {breakEven.monthlyFixedCost.toLocaleString()} / 月
                    </span>
                  </div>
                </div>
              </div>

              {/* BEP Formula Breakdown */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Info className="w-4 h-4 text-amber-700" />
                  盈亏平衡点 (Break-Even Point) 核心计算依据与公式
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 bg-white border border-slate-200 rounded-xl">
                    <span className="text-slate-500 font-medium">综合平均单价 (P)</span>
                    <div className="text-base font-bold text-slate-900 mt-1">
                      RM {breakEven.avgUnitPrice.toFixed(2)} / 粒
                    </div>
                  </div>

                  <div className="p-3 bg-white border border-slate-200 rounded-xl">
                    <span className="text-slate-500 font-medium">综合平均变动成本 (V)</span>
                    <div className="text-base font-bold text-slate-900 mt-1">
                      RM {breakEven.avgUnitVariableCost.toFixed(2)} / 粒
                    </div>
                  </div>

                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl">
                    <span className="text-emerald-800 font-medium">单位贡献毛利 (CM = P - V)</span>
                    <div className="text-base font-black text-emerald-800 mt-1">
                      +RM {breakEven.unitContributionMargin.toFixed(2)} / 粒 ({breakEven.contributionMarginRatio}%)
                    </div>
                  </div>
                </div>

                <div className="p-3.5 bg-amber-50/70 border border-amber-200 rounded-xl text-xs text-amber-950 space-y-1.5">
                  <p className="font-bold">📐 档口标准保本公式：</p>
                  <p className="text-slate-700">
                    • <strong>保本销量 (BEP Units)</strong> = 固定成本 (Fixed Costs) ÷ 单位贡献毛利 (Unit CM)
                  </p>
                  <p className="text-slate-700">
                    • <strong>保本营业额 (BEP Revenue)</strong> = 固定成本 (Fixed Costs) ÷ 边际贡献率 (CM Ratio)
                  </p>
                  <p className="text-slate-600 mt-1">
                    以当前设置（日固定成本 RM {breakEven.dailyFixedCost.toFixed(2)}，单位贡献毛利约 RM {breakEven.unitContributionMargin.toFixed(2)}/粒）计算，档口每天只要卖过 <strong>{breakEven.dailyBreakEvenUnits} 粒</strong>，接下来卖出的每一粒就都是纯赚净利润！
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-5 sm:px-6 py-3.5 border-t border-slate-200 flex justify-between items-center">
          <span className="text-xs text-slate-500">
            所有更改已实时自动保存到本地数据库
          </span>
          <button
            onClick={onClose}
            className="inline-flex items-center gap-1.5 bg-amber-800 hover:bg-amber-900 text-white px-5 py-2 rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>保存并返回</span>
          </button>
        </div>
      </div>
    </div>
  );
};
