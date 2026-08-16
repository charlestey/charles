/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Camera,
  MessageSquareText,
  Calculator,
  Store,
  Receipt,
  Scale,
  Settings,
  PlusCircle,
} from 'lucide-react';
import { Header } from './components/Header';
import { PriceTableModal } from './components/PriceTableModal';
import { ApiKeyModal } from './components/ApiKeyModal';
import { PhotoLedgerInput } from './components/PhotoLedgerInput';
import { TextInput } from './components/TextInput';
import { QuickCounterGrid } from './components/QuickCounterGrid';
import { ReportView } from './components/ReportView';
import { HistoryView } from './components/HistoryView';
import { INITIAL_PRODUCTS, DEFAULT_COST_STRUCTURE } from './data/products';
import { calculateDailySales } from './utils/calculator';
import { AiParseResponse, DailyRecord, Product, CostStructure } from './types';

export default function App() {
  const todayStr = new Date().toISOString().slice(0, 10);
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);

  // Sales quantity map: productId -> quantity
  const [sales, setSales] = useState<Record<number, number>>({
    1: 15,
    2: 20,
    3: 12,
    4: 7,
    5: 10,
    6: 4,
    7: 5,
    8: 3,
    9: 11,
  });

  // Custom products state (persisted in localStorage)
  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem('bakery_products_v2') || localStorage.getItem('bakery_products_custom');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      return INITIAL_PRODUCTS;
    } catch {
      return INITIAL_PRODUCTS;
    }
  });

  // Cost structure state (persisted in localStorage)
  const [costStructure, setCostStructure] = useState<CostStructure>(() => {
    try {
      const saved = localStorage.getItem('bakery_cost_structure_v2');
      if (saved) {
        return JSON.parse(saved);
      }
      // Migrate legacy fixed rent if available
      const legacyRent = localStorage.getItem('bakery_fixed_rent');
      const legacyDays = localStorage.getItem('bakery_days_in_month');
      return {
        ...DEFAULT_COST_STRUCTURE,
        rentMonthly: legacyRent ? Number(legacyRent) || DEFAULT_COST_STRUCTURE.rentMonthly : DEFAULT_COST_STRUCTURE.rentMonthly,
        daysInMonth: legacyDays ? Number(legacyDays) || DEFAULT_COST_STRUCTURE.daysInMonth : DEFAULT_COST_STRUCTURE.daysInMonth,
      };
    } catch {
      return DEFAULT_COST_STRUCTURE;
    }
  });

  // Input Tab state: 'photo' | 'text' | 'counter'
  const [activeInputTab, setActiveInputTab] = useState<'photo' | 'text' | 'counter'>('photo');

  // UI state
  const [isPriceTableOpen, setIsPriceTableOpen] = useState(false);
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);
  const [apiKey, setApiKey] = useState<string>(() => {
    try {
      return localStorage.getItem('gemini_api_key') || '';
    } catch {
      return '';
    }
  });

  const handleSaveApiKey = (newKey: string) => {
    setApiKey(newKey);
    try {
      if (newKey) {
        localStorage.setItem('gemini_api_key', newKey);
      } else {
        localStorage.removeItem('gemini_api_key');
      }
    } catch (e) {
      console.error('Failed to save API key to localStorage', e);
    }
  };
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiExplanation, setAiExplanation] = useState<string | undefined>(
    '默认示例：已为您自动载入一笔典型销售记录数据，方便您快速测试报表算报与盈亏平衡点 (BEP) 追踪。'
  );
  const [aiRawText, setAiRawText] = useState<string | undefined>(
    '1号15, 2号20, 3号12, 4号7, 5号10, 6号4, 7号5, 8号3, 9号11'
  );

  // Daily records list (persisted in localStorage)
  const [records, setRecords] = useState<DailyRecord[]>(() => {
    try {
      const saved = localStorage.getItem('bakery_daily_records');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Save products to localStorage
  useEffect(() => {
    localStorage.setItem('bakery_products_v2', JSON.stringify(products));
  }, [products]);

  // Save costStructure to localStorage
  useEffect(() => {
    localStorage.setItem('bakery_cost_structure_v2', JSON.stringify(costStructure));
  }, [costStructure]);

  // Save records to localStorage
  useEffect(() => {
    localStorage.setItem('bakery_daily_records', JSON.stringify(records));
  }, [records]);

  // Product CRUD
  const handleAddProduct = (newProd: Omit<Product, 'id'>) => {
    const nextId = products.length > 0 ? Math.max(...products.map((p) => p.id)) + 1 : 1;
    const item: Product = {
      ...newProd,
      id: nextId,
    };
    setProducts((prev) => [...prev, item]);
    // Initialize sales count for new product
    setSales((prev) => ({ ...prev, [nextId]: 0 }));
  };

  const handleDeleteProduct = (id: number) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    setSales((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
  };

  const handleUpdateProduct = (
    id: number,
    field: 'price' | 'cost' | 'name' | 'code',
    value: number | string
  ) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          const updated = { ...p, [field]: value };
          const price = typeof updated.price === 'number' ? updated.price : parseFloat(updated.price as any) || 0;
          const cost = typeof updated.cost === 'number' ? updated.cost : parseFloat(updated.cost as any) || 0;
          updated.profit = Math.round((price - cost) * 100) / 100;
          if (field === 'name' || field === 'code') {
            updated.fullName = `${updated.code || `${p.id}号`} ${updated.name}`;
          }
          return updated;
        }
        return p;
      })
    );
  };

  const handleResetProducts = () => {
    if (window.confirm('确认重置恢复为系统初始 9 大单品菜单数据吗？')) {
      setProducts(INITIAL_PRODUCTS);
      localStorage.removeItem('bakery_products_v2');
      localStorage.removeItem('bakery_products_custom');
    }
  };

  const handleUpdateCostStructure = (updates: Partial<CostStructure>) => {
    setCostStructure((prev) => ({
      ...prev,
      ...updates,
    }));
  };

  const handleResetCostStructure = () => {
    if (window.confirm('确认恢复默认成本与租金配置吗？')) {
      setCostStructure(DEFAULT_COST_STRUCTURE);
      localStorage.removeItem('bakery_cost_structure_v2');
    }
  };

  // Handle AI parse result (from multiple photos or text)
  const handleAiParsed = (res: AiParseResponse) => {
    if (res.itemCounts) {
      setSales(res.itemCounts);
    }
    setAiExplanation(res.explanation);
    setAiRawText(res.recognizedText || res.rawAnalysis);

    // Scroll smoothly to report section
    setTimeout(() => {
      document.getElementById('report-section')?.scrollIntoView({ behavior: 'smooth' });
    }, 150);
  };

  // Update single quantity manually
  const handleUpdateQuantity = (productId: number, newQty: number) => {
    setSales((prev) => ({
      ...prev,
      [productId]: newQty,
    }));
  };

  // Clear all quantities
  const handleClearAll = () => {
    const cleared: Record<number, number> = {};
    products.forEach((p) => {
      cleared[p.id] = 0;
    });
    setSales(cleared);
    setAiExplanation(undefined);
    setAiRawText(undefined);
  };

  // Fill sample preset
  const handleQuickPresetFill = (preset: Record<number, number>) => {
    setSales(preset);
    setAiExplanation('已填入预设常用销售明细数据。');
    setAiRawText(undefined);
  };

  // Perform full calculations including BEP
  const calculationResult = calculateDailySales(sales, products, costStructure);

  // Save record for current date
  const handleSaveRecord = () => {
    const recordId = `${selectedDate}_${Date.now()}`;
    const newRecord: DailyRecord = {
      id: recordId,
      date: selectedDate,
      sales,
      totalQuantity: calculationResult.totalQuantity,
      totalRevenue: calculationResult.totalRevenue,
      totalGrossProfit: calculationResult.totalGrossProfit,
      netProfitToday: calculationResult.netProfitTodayDailyRent,
      createdAt: Date.now(),
    };

    // Remove existing record for same date if exists, then append
    setRecords((prev) => [...prev.filter((r) => r.date !== selectedDate), newRecord]);
  };

  const isSavedForSelectedDate = records.some((r) => r.date === selectedDate);

  const handleDeleteRecord = (id: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== id));
  };

  const handleClearAllHistory = () => {
    if (window.confirm('确认清空所有历史记账记录吗？')) {
      setRecords([]);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 font-sans pb-16">
      {/* App Header */}
      <Header
        onOpenPriceTable={() => setIsPriceTableOpen(true)}
        onOpenSettings={() => setIsPriceTableOpen(true)}
        onOpenApiKeyModal={() => setIsApiKeyModalOpen(true)}
        hasApiKey={Boolean(apiKey)}
        selectedDate={selectedDate}
        onDateChange={setSelectedDate}
        savedCount={records.length}
      />

      {/* Main Container */}
      <main className="max-w-6xl mx-auto px-4 py-6 sm:px-6 space-y-6">
        {/* Banner Notice */}
        <div className="bg-amber-900 text-amber-50 rounded-2xl p-4 sm:p-5 shadow-sm border border-amber-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-amber-800 rounded-xl shrink-0 mt-0.5">
              <Store className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-white">
                档口肉干面包店智能财务助手
              </h2>
              <p className="text-xs text-amber-200/90 mt-0.5 leading-relaxed">
                ① <strong className="text-amber-300">多张手写账本AI拍照识别</strong>（支持多页/正反面/早晚市自动累加）；② <strong className="text-amber-300">自定义单品增删与改价</strong>；③ <strong className="text-amber-300">固定/变动成本与盈亏平衡点 (BEP) 精算</strong>。
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsPriceTableOpen(true)}
              className="px-3.5 py-2 bg-amber-700 hover:bg-amber-600 text-amber-100 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer border border-amber-600/80 shadow-xs"
            >
              <Receipt className="w-4 h-4 text-amber-300" />
              <span>单品管理与成本设置 ({products.length}款)</span>
            </button>
          </div>
        </div>

        {/* Input Selector Tabs */}
        <div className="bg-white rounded-2xl p-2 border border-slate-200 shadow-xs flex flex-wrap gap-1">
          <button
            type="button"
            onClick={() => setActiveInputTab('photo')}
            className={`flex-1 min-w-[140px] py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeInputTab === 'photo'
                ? 'bg-amber-900 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Camera className="w-4 h-4 text-amber-300" />
            <span>📷 拍照识别（支持多张多页账本）</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveInputTab('text')}
            className={`flex-1 min-w-[140px] py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeInputTab === 'text'
                ? 'bg-amber-900 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <MessageSquareText className="w-4 h-4 text-amber-300" />
            <span>✍️ 文字/口述消息解析</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveInputTab('counter')}
            className={`flex-1 min-w-[140px] py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeInputTab === 'counter'
                ? 'bg-amber-900 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Calculator className="w-4 h-4 text-amber-300" />
            <span>🔢 快捷加减盘点 ({products.length} 款)</span>
          </button>
        </div>

        {/* Tab Content */}
        {activeInputTab === 'photo' && (
           <PhotoLedgerInput
             products={products}
             onParsed={handleAiParsed}
             isLoading={isAiLoading}
             setIsLoading={setIsAiLoading}
             apiKey={apiKey}
             onOpenApiKeyModal={() => setIsApiKeyModalOpen(true)}
           />
        )}

        {activeInputTab === 'text' && (
           <TextInput
             products={products}
             onParsed={handleAiParsed}
             isLoading={isAiLoading}
             setIsLoading={setIsAiLoading}
             apiKey={apiKey}
             onOpenApiKeyModal={() => setIsApiKeyModalOpen(true)}
           />
        )}

        {activeInputTab === 'counter' && (
          <QuickCounterGrid
            products={products}
            sales={sales}
            onUpdateQuantity={handleUpdateQuantity}
            onClearAll={handleClearAll}
            onQuickPresetFill={handleQuickPresetFill}
            onOpenAddProductModal={() => setIsPriceTableOpen(true)}
          />
        )}

        {/* Generated Report Section with BEP */}
        <div id="report-section">
          <ReportView
            result={calculationResult}
            selectedDate={selectedDate}
            onSaveRecord={handleSaveRecord}
            isSaved={isSavedForSelectedDate}
            aiExplanation={aiExplanation}
            aiRawText={aiRawText}
            onOpenCostConfig={() => setIsPriceTableOpen(true)}
          />
        </div>

        {/* Historical Ledger & Progress Tracking */}
        <HistoryView
          records={records}
          onDeleteRecord={handleDeleteRecord}
          onClearAllHistory={handleClearAllHistory}
          fixedRent={costStructure.rentMonthly}
        />
      </main>

      {/* Price Table, Dynamic Products CRUD & BEP Modal */}
      <PriceTableModal
        isOpen={isPriceTableOpen}
        onClose={() => setIsPriceTableOpen(false)}
        products={products}
        onAddProduct={handleAddProduct}
        onDeleteProduct={handleDeleteProduct}
        onUpdateProduct={handleUpdateProduct}
        onResetProducts={handleResetProducts}
        costStructure={costStructure}
        onUpdateCostStructure={handleUpdateCostStructure}
        onResetCostStructure={handleResetCostStructure}
        breakEven={calculationResult.breakEven}
      />

      {/* Gemini API Key Configuration Modal */}
      <ApiKeyModal
        isOpen={isApiKeyModalOpen}
        onClose={() => setIsApiKeyModalOpen(false)}
        apiKey={apiKey}
        onSaveApiKey={handleSaveApiKey}
      />
    </div>
  );
}
