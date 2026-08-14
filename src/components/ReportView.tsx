import React, { useState } from 'react';
import {
  Copy,
  Check,
  Save,
  Sparkles,
  DollarSign,
  Info,
  Scale,
  CheckCircle2,
  AlertTriangle,
  ArrowUpRight,
  TrendingUp,
  Percent,
} from 'lucide-react';
import { CalculationResult } from '../types';
import { generateMarkdownReport } from '../utils/calculator';

interface ReportViewProps {
  result: CalculationResult;
  selectedDate: string;
  onSaveRecord: () => void;
  isSaved: boolean;
  aiExplanation?: string;
  aiRawText?: string;
  onOpenCostConfig: () => void;
}

export const ReportView: React.FC<ReportViewProps> = ({
  result,
  selectedDate,
  onSaveRecord,
  isSaved,
  aiExplanation,
  aiRawText,
  onOpenCostConfig,
}) => {
  const [copied, setCopied] = useState(false);
  const [rentDeductionMode, setRentDeductionMode] = useState<'dailyShare' | 'fullMonth'>('dailyShare');

  const formattedMarkdown = generateMarkdownReport(result, rentDeductionMode);

  const handleCopyMarkdown = () => {
    navigator.clipboard.writeText(formattedMarkdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const activeItems = result.details.filter((item) => item.quantity > 0);
  const bep = result.breakEven;

  return (
    <div className="bg-white rounded-2xl border border-amber-200/90 shadow-md overflow-hidden space-y-0">
      {/* Report Header Bar */}
      <div className="bg-gradient-to-r from-amber-900 to-amber-950 text-amber-50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md bg-amber-800 text-amber-200 text-xs font-bold border border-amber-700">
              {selectedDate}
            </span>
            <h2 className="text-lg font-bold text-white">档口财务结算与盈亏平衡分析</h2>
          </div>
          <p className="text-xs text-amber-200/90 mt-1">
            多单品成本毛利拆解 · 固定与变动成本精算 · 盈亏平衡点 (BEP) 实时追踪
          </p>
        </div>

        {/* Header Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-amber-700 hover:bg-amber-600 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            title="一键复制格式化结果文本"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? '已复制结果文本' : '复制标准格式文本'}</span>
          </button>

          <button
            type="button"
            onClick={onSaveRecord}
            disabled={isSaved}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer ${
              isSaved
                ? 'bg-emerald-800 text-emerald-200 cursor-default'
                : 'bg-emerald-600 hover:bg-emerald-700 text-white'
            }`}
          >
            {isSaved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            <span>{isSaved ? '今日已保存' : '保存到历史记账'}</span>
          </button>
        </div>
      </div>

      {/* AI Parsing Explanation Box if exists */}
      {aiExplanation && (
        <div className="bg-amber-50/80 border-b border-amber-200 p-4 text-xs text-amber-950 space-y-1">
          <div className="flex items-center gap-1.5 font-bold text-amber-900">
            <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
            <span>AI 多图综合识别解读说明：</span>
          </div>
          <p className="text-slate-700 leading-relaxed pl-5.5">{aiExplanation}</p>
          {aiRawText && (
            <p className="text-slate-500 text-[11px] pl-5.5 italic">
              原始抓取摘要: “{aiRawText}”
            </p>
          )}
        </div>
      )}

      {/* Structured Output Sections */}
      <div className="p-5 sm:p-6 space-y-6">
        {/* Section 1: 今日销售明细表 */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-amber-100 text-amber-800 text-xs font-bold flex items-center justify-center">
                1
              </span>
              今日销售明细表
            </h3>
            <span className="text-xs text-slate-500">
              计入有销量单品: <strong className="text-slate-800">{activeItems.length}</strong> 种
            </span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 shadow-xs">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-amber-50/80 text-amber-950 font-bold border-b border-amber-200">
                <tr>
                  <th className="py-3 px-4">种类</th>
                  <th className="py-3 px-4 text-center">售出数量（粒）</th>
                  <th className="py-3 px-4 text-right">单粒售价 / 成本</th>
                  <th className="py-3 px-4 text-right">销售额（RM）</th>
                  <th className="py-3 px-4 text-right">毛利润（RM）</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {activeItems.length > 0 ? (
                  activeItems.map((item) => (
                    <tr key={item.productId} className="hover:bg-amber-50/30 transition-colors">
                      <td className="py-3 px-4 font-semibold text-slate-900">
                        {item.fullName}
                      </td>
                      <td className="py-3 px-4 text-center font-medium text-slate-800">
                        <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-800 font-bold">
                          {item.quantity}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right text-xs text-slate-500">
                        <span>RM {item.price.toFixed(2)}</span>
                        <span className="text-slate-300 mx-1">/</span>
                        <span>RM {item.cost.toFixed(2)}</span>
                      </td>
                      <td className="py-3 px-4 text-right font-medium text-slate-900">
                        RM {item.revenue.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-emerald-700 bg-emerald-50/30">
                        +RM {item.grossProfit.toFixed(2)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-slate-400 text-xs">
                      尚未输入销量数据，请在上方上传照片、粘贴文字或点击盘点面板录入
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Section 2: 今日汇总 */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-amber-100 text-amber-800 text-xs font-bold flex items-center justify-center">
              2
            </span>
            今日汇总
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col justify-between">
              <span className="text-xs text-slate-500 font-medium">今日总卖出</span>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-2xl font-black text-slate-900">{result.totalQuantity}</span>
                <span className="text-xs font-semibold text-slate-500">粒</span>
              </div>
            </div>

            <div className="bg-amber-50/60 border border-amber-200 rounded-xl p-4 flex flex-col justify-between">
              <span className="text-xs text-amber-800 font-medium">今日总营业额</span>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-xs font-bold text-amber-700">RM</span>
                <span className="text-2xl font-black text-amber-950">
                  {result.totalRevenue.toFixed(2)}
                </span>
              </div>
            </div>

            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex flex-col justify-between">
              <span className="text-xs text-emerald-800 font-medium">今日总毛利润</span>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-xs font-bold text-emerald-700">RM</span>
                <span className="text-2xl font-black text-emerald-800">
                  {result.totalGrossProfit.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: 盈亏平衡点 (BEP) 达成指示看板 */}
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-amber-100 text-amber-800 text-xs font-bold flex items-center justify-center">
                3
              </span>
              盈亏平衡点 (Break-Even Point) 达成追踪
            </h3>
            <button
              type="button"
              onClick={onOpenCostConfig}
              className="text-xs text-amber-800 hover:text-amber-950 font-semibold flex items-center gap-1 cursor-pointer self-start sm:self-auto underline"
            >
              修改固定与变动成本配置
            </button>
          </div>

          <div className="border border-slate-200 rounded-2xl p-4 sm:p-5 bg-slate-50 space-y-4">
            {/* Status Highlight Banner */}
            <div
              className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                bep.isBreakEvenReached
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                  : 'bg-amber-50 border-amber-300 text-amber-900'
              }`}
            >
              <div className="flex items-center gap-2.5">
                {bep.isBreakEvenReached ? (
                  <div className="w-8 h-8 rounded-full bg-emerald-200 text-emerald-800 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                ) : (
                  <div className="w-8 h-8 rounded-full bg-amber-200 text-amber-800 flex items-center justify-center shrink-0">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                )}
                <div>
                  <div className="font-extrabold text-sm flex items-center gap-2">
                    <span>
                      {bep.isBreakEvenReached
                        ? '🎉 今日已成功突破盈亏平衡点（已实现盈利）'
                        : '⚠️ 今日尚未达到盈亏平衡点（仍处于保本阶段）'}
                    </span>
                  </div>
                  <p className="text-xs opacity-90 mt-0.5">
                    {bep.isBreakEvenReached
                      ? `已超出保本线 +${bep.marginOfSafetyUnits} 粒，安全边际营业额 +RM ${bep.marginOfSafetyRevenue.toFixed(2)}`
                      : `距离保本还差 ${bep.shortfallUnits} 粒，或营业额缺口 RM ${bep.shortfallRevenue.toFixed(2)}`}
                  </p>
                </div>
              </div>

              <div className="text-right shrink-0">
                <span className="text-xs text-slate-500 font-medium">达成率: </span>
                <span
                  className={`text-xl font-black ${
                    bep.isBreakEvenReached ? 'text-emerald-700' : 'text-amber-800'
                  }`}
                >
                  {bep.progressPercent}%
                </span>
              </div>
            </div>

            {/* Visual Progress Bar */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>今日销量: {result.totalQuantity} 粒</span>
                <span>每日保本目标: {bep.dailyBreakEvenUnits} 粒 / 天</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-3.5 overflow-hidden flex">
                <div
                  className={`h-full transition-all duration-500 rounded-full ${
                    bep.isBreakEvenReached
                      ? 'bg-gradient-to-r from-amber-500 to-emerald-500'
                      : 'bg-amber-500'
                  }`}
                  style={{ width: `${Math.min(100, bep.progressPercent)}%` }}
                />
              </div>
            </div>

            {/* Grid of Key BEP Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              <div className="p-3 bg-white border border-slate-200 rounded-xl">
                <span className="text-slate-500">每日总固定成本</span>
                <div className="font-bold text-slate-900 mt-1">
                  RM {bep.dailyFixedCost.toFixed(2)} / 天
                </div>
              </div>

              <div className="p-3 bg-white border border-slate-200 rounded-xl">
                <span className="text-slate-500">每日保本营业额</span>
                <div className="font-bold text-slate-900 mt-1">
                  RM {bep.dailyBreakEvenRevenue.toFixed(2)} / 天
                </div>
              </div>

              <div className="p-3 bg-white border border-slate-200 rounded-xl">
                <span className="text-slate-500">单位贡献毛利 (CM)</span>
                <div className="font-bold text-emerald-700 mt-1">
                  +RM {bep.unitContributionMargin.toFixed(2)} / 粒
                </div>
              </div>

              <div className="p-3 bg-white border border-slate-200 rounded-xl">
                <span className="text-slate-500">全月保本总目标</span>
                <div className="font-bold text-amber-900 mt-1">
                  {bep.monthlyBreakEvenUnits} 粒 / 月 (RM {bep.monthlyFixedCost.toLocaleString()})
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Section 4: 本月累计趋势提醒 */}
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-amber-100 text-amber-800 text-xs font-bold flex items-center justify-center">
                4
              </span>
              本月累计趋势与固定成本扣除（月固定成本 RM {bep.monthlyFixedCost.toLocaleString()}）
            </h3>

            {/* Rent mode toggle */}
            <div className="inline-flex bg-slate-100 p-0.5 rounded-lg text-xs font-medium self-start sm:self-auto border border-slate-200">
              <button
                type="button"
                onClick={() => setRentDeductionMode('dailyShare')}
                className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                  rentDeductionMode === 'dailyShare'
                    ? 'bg-white text-amber-900 shadow-xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                分摊日均固定成本 (RM {result.dailyTotalFixedCost.toFixed(2)}/天)
              </button>
              <button
                type="button"
                onClick={() => setRentDeductionMode('fullMonth')}
                className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                  rentDeductionMode === 'fullMonth'
                    ? 'bg-white text-amber-900 shadow-xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                扣除整月总固定成本 (RM {bep.monthlyFixedCost.toLocaleString()})
              </button>
            </div>
          </div>

          <div className="bg-gradient-to-br from-amber-900 to-amber-950 text-white rounded-2xl p-5 shadow-inner space-y-3 border border-amber-800">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-amber-800/80">
              <div className="flex items-center gap-2 text-amber-200 text-xs font-semibold">
                <DollarSign className="w-4 h-4 text-amber-400" />
                <span>
                  扣除固定成本后，今日实际净赚：
                </span>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-xs text-amber-300 font-bold">RM</span>
                <span
                  className={`text-3xl font-black ${
                    (rentDeductionMode === 'dailyShare'
                      ? result.netProfitTodayDailyRent
                      : result.netProfitTodayFullRent) >= 0
                      ? 'text-amber-300'
                      : 'text-rose-400'
                  }`}
                >
                  {(rentDeductionMode === 'dailyShare'
                    ? result.netProfitTodayDailyRent
                    : result.netProfitTodayFullRent
                  ).toFixed(2)}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2 text-xs text-amber-200/90 leading-relaxed">
              <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                {rentDeductionMode === 'dailyShare' ? (
                  <p>
                    月度固定成本总计 RM {bep.monthlyFixedCost.toLocaleString()}（按{result.costStructure.daysInMonth}天分摊，日均成本 RM {result.dailyTotalFixedCost.toFixed(2)}）：<br />
                    今日毛利 RM {result.totalGrossProfit.toFixed(2)} - 日均固定成本 RM {result.dailyTotalFixedCost.toFixed(2)} = 今日实际净赚{' '}
                    <strong className="text-amber-300 font-bold">
                      RM {result.netProfitTodayDailyRent.toFixed(2)}
                    </strong>。
                  </p>
                ) : (
                  <p>
                    若将今日毛利 RM {result.totalGrossProfit.toFixed(2)} 一次性抵扣全月总固定成本 RM {bep.monthlyFixedCost.toLocaleString()}：<br />
                    目前全月固定成本覆盖缺口为{' '}
                    <strong className="text-rose-300 font-bold">
                      RM {Math.max(0, bep.monthlyFixedCost - result.totalGrossProfit).toFixed(2)}
                    </strong>
                    ，全月只要累计卖过{' '}
                    <strong className="text-amber-300 font-bold">
                      {bep.monthlyBreakEvenUnits} 粒
                    </strong>{' '}
                    即可完全收回全月固定开销！
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Text Markdown Box for Copying */}
        <div className="space-y-2 pt-2 border-t border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700">
              格式化文本输出（含盈亏平衡分析，可直接复制发送）：
            </span>
            <button
              type="button"
              onClick={handleCopyMarkdown}
              className="text-xs text-amber-800 hover:text-amber-900 font-semibold flex items-center gap-1 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copied ? '已复制！' : '复制以下结果'}</span>
            </button>
          </div>
          <pre className="p-3.5 bg-slate-900 text-slate-100 rounded-xl text-xs font-mono overflow-x-auto whitespace-pre-wrap leading-relaxed border border-slate-800 select-all">
            {formattedMarkdown}
          </pre>
        </div>
      </div>
    </div>
  );
};
