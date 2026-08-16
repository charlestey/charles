import React from 'react';
import { Store, Receipt, HelpCircle, Calendar, Settings, Key } from 'lucide-react';

interface HeaderProps {
  onOpenPriceTable: () => void;
  onOpenSettings: () => void;
  onOpenApiKeyModal?: () => void;
  hasApiKey?: boolean;
  selectedDate: string;
  onDateChange: (date: string) => void;
  savedCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenPriceTable,
  onOpenSettings,
  onOpenApiKeyModal,
  hasApiKey,
  selectedDate,
  onDateChange,
  savedCount,
}) => {
  return (
    <header className="bg-amber-900 text-amber-50 shadow-md border-b border-amber-800">
      <div className="max-w-6xl mx-auto px-4 py-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          {/* Brand & Title */}
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-800/90 rounded-xl border border-amber-700/60 shadow-inner flex items-center justify-center">
              <Store className="w-7 h-7 text-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
                  档口肉干面包店财务助手
                </h1>
                <span className="px-2 py-0.5 text-xs font-semibold bg-amber-700 text-amber-100 rounded-full border border-amber-600">
                  智能核账
                </span>
              </div>
              <p className="text-xs text-amber-200/90 mt-0.5">
                手写账本AI识别 · 单品成本与毛利对照 · 月租扣除精算
              </p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {/* Date Selector */}
            <div className="flex items-center gap-1.5 bg-amber-950/60 border border-amber-700/60 rounded-lg px-2.5 py-1.5 text-xs text-amber-200">
              <Calendar className="w-3.5 h-3.5 text-amber-400" />
              <span>记账日期:</span>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => onDateChange(e.target.value)}
                className="bg-amber-900/80 border border-amber-700 rounded px-1.5 py-0.5 text-xs font-medium text-amber-100 focus:outline-none focus:ring-1 focus:ring-amber-400"
              />
            </div>

            {/* API Key Button */}
            {onOpenApiKeyModal && (
              <button
                onClick={onOpenApiKeyModal}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors border shadow-xs cursor-pointer ${
                  hasApiKey
                    ? 'bg-amber-950/80 hover:bg-amber-900 text-amber-200 border-amber-600/60'
                    : 'bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold border-amber-400 animate-pulse'
                }`}
                title="設定 Google Gemini API Key"
              >
                <Key className="w-3.5 h-3.5" />
                <span>{hasApiKey ? 'API Key 設定' : '填入 API Key'}</span>
              </button>
            )}

            {/* Price Table Button */}
            <button
              onClick={onOpenPriceTable}
              className="inline-flex items-center gap-1.5 bg-amber-700/80 hover:bg-amber-600 text-amber-100 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border border-amber-600/60 shadow-sm cursor-pointer"
              title="查看单品成本与利润对照表"
            >
              <Receipt className="w-3.5 h-3.5 text-amber-300" />
              <span>成本对照表</span>
            </button>

            {/* Settings Button */}
            <button
              onClick={onOpenSettings}
              className="inline-flex items-center gap-1.5 bg-amber-900 hover:bg-amber-800 text-amber-200 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors border border-amber-700/60 cursor-pointer"
              title="固定成本设置"
            >
              <Settings className="w-3.5 h-3.5 text-amber-300" />
              <span>设置</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
