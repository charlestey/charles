/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Camera, MessageSquareText, Calculator, History, Sparkles, CheckCircle2, ChevronDown, Store, Receipt } from 'lucide-react';
import { Header } from './components/Header';
import { PriceTableModal } from './components/PriceTableModal';
import { PhotoLedgerInput } from './components/PhotoLedgerInput';
import { TextInput } from './components/TextInput';
import { QuickCounterGrid } from './components/QuickCounterGrid';
import { ReportView } from './components/ReportView';
import { HistoryView } from './components/HistoryView';
import { PRODUCTS, DEFAULT_FIXED_RENT } from './data/products';
import { calculateDailySales } from './utils/calculator';
import { AiParseResponse, DailyRecord, Product } from './types';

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
      const saved = localStorage.getItem('bakery_products_custom');
      return saved ? JSON.parse(saved) : PRODUCTS;
    } catch {
      return PRODUCTS;
    }
  });

  // Fixed rent state (persisted in localStorage)
  const [fixedRent, setFixedRent] = useState<number>(() => {
    const saved = localStorage.getItem('bakery_fixed_rent');
    return saved ? Number(saved) || DEFAULT_FIXED_RENT : DEFAULT_FIXED_RENT;
  });

  // Days in month state (persisted in localStorage)
  const [daysInMonth, setDaysInMonth] = useState<number>(() => {
    const saved = localStorage.getItem('bakery_days_in_month');
    return saved ? Number(saved) || 30 : 30;
  });

  // Input Tab state: 'photo' | 'text' | 'counter'
  const [activeInputTab, setActiveInputTab] = useState<'photo' | 'text' | 'counter'>('photo');

  // UI state
  const [isPriceTableOpen, setIsPriceTableOpen] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiExplanation, setAiExplanation] = useState<string | undefined>(
    '默认示例：已为您自动载入一笔典型销售记录数据，方便您快速测试报告算报格式。'
  );
  const [aiRawText, setAiRawText] = useState<string | undefined>('1号15, 2号20, 3号12, 4号7, 5号10, 6号4, 7号5, 8号3, 9号11');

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
    localStorage.setItem('bakery_products_custom', JSON.stringify(products));
  }, [products]);

  // Save fixedRent to localStorage
  useEffect(() => {
    localStorage.setItem('bakery_fixed_rent', String(fixedRent));
  }, [fixedRent]);

  // Save daysInMonth to localStorage
  useEffect(() => {
    localStorage.setItem('bakery_days_in_month', String(daysInMonth));
  }, [daysInMonth]);

  // Update product fields (price, cost, name)
  const handleUpdateProduct = (id: number, field: 'price' | 'cost' | 'name', value: number | string) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          const updated = { ...p, [field]: value };
          const price = typeof updated.price === 'number' ? updated.price : parseFloat(updated.price as any) || 0;
          const cost = typeof updated.cost === 'number' ? updated.cost : parseFloat(updated.cost as any) || 0;
          updated.profit = Math.round((price - cost) * 100) / 100;
          if (field === 'name') {
            updated.fullName = `${p.code} ${value}`;
          }
          return updated;
        }
        return p;
      })
    );
  };

  // Reset products to default
  const handleResetProducts = () => {
    if (window.confirm('确认重置恢复为系统默认的大马档口售价与成本数据吗？')) {
      setProducts(PRODUCTS);
      localStorage.removeItem('bakery_products_custom');
    }
  };

  // Save records to localStorage
  useEffect(() => {
    localStorage.setItem('bakery_daily_records', JSON.stringify(records));
  }, [records]);

  // Handle AI parse result (from photo or text)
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

  // Perform calculations
  const calculationResult = calculateDailySales(sales, products, fixedRent, daysInMonth);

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
                欢迎使用档口肉干面包财务助手！
              </h2>
              <p className="text-xs text-amber-200/90 mt-0.5 leading-relaxed">
                您可以：① <strong className="text-amber-300">拍下妈妈的手写账本</strong>，让 AI 自动识别“正”字与数量；② <strong className="text-amber-300">粘贴文字消息</strong> 解析；或 ③ <strong className="text-amber-300">手动快速点算</strong>。
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsPriceTableOpen(true)}
            className="px-3.5 py-2 bg-amber-700 hover:bg-amber-600 text-amber-100 rounded-xl text-xs font-semibold shrink-0 transition-colors flex items-center gap-1.5 cursor-pointer border border-amber-600/80 shadow-xs"
          >
            <Receipt className="w-4 h-4 text-amber-300" />
            <span>查看 9 大单品成本对照表</span>
          </button>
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
            <span>📷 拍照识别手写账本</span>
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
            <span>🔢 快捷加减点算</span>
          </button>
        </div>

        {/* Tab Content */}
        {activeInputTab === 'photo' && (
          <PhotoLedgerInput
            onParsed={handleAiParsed}
            isLoading={isAiLoading}
            setIsLoading={setIsAiLoading}
          />
        )}

        {activeInputTab === 'text' && (
          <TextInput
            onParsed={handleAiParsed}
            isLoading={isAiLoading}
            setIsLoading={setIsAiLoading}
          />
        )}

        {activeInputTab === 'counter' && (
          <QuickCounterGrid
            products={products}
            sales={sales}
            onUpdateQuantity={handleUpdateQuantity}
            onClearAll={handleClearAll}
            onQuickPresetFill={handleQuickPresetFill}
          />
        )}

        {/* Generated Report Section */}
        <div id="report-section">
          <ReportView
            result={calculationResult}
            selectedDate={selectedDate}
            onSaveRecord={handleSaveRecord}
            isSaved={isSavedForSelectedDate}
            aiExplanation={aiExplanation}
            aiRawText={aiRawText}
          />
        </div>

        {/* Historical Ledger & Progress Tracking */}
        <HistoryView
          records={records}
          onDeleteRecord={handleDeleteRecord}
          onClearAllHistory={handleClearAllHistory}
          fixedRent={fixedRent}
        />
      </main>

      {/* Price Table Modal */}
      <PriceTableModal
        isOpen={isPriceTableOpen}
        onClose={() => setIsPriceTableOpen(false)}
        products={products}
        onUpdateProduct={handleUpdateProduct}
        onResetProducts={handleResetProducts}
        fixedRent={fixedRent}
        onUpdateFixedRent={setFixedRent}
        daysInMonth={daysInMonth}
        onUpdateDaysInMonth={setDaysInMonth}
      />
    </div>
  );
}
