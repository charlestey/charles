import React from 'react';
import { Calendar, Trash2, Download, TrendingUp, CheckCircle, BarChart3, AlertCircle } from 'lucide-react';
import { DailyRecord } from '../types';
import { PRODUCTS, DEFAULT_FIXED_RENT } from '../data/products';

interface HistoryViewProps {
  records: DailyRecord[];
  onDeleteRecord: (id: string) => void;
  onClearAllHistory: () => void;
  fixedRent: number;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  records,
  onDeleteRecord,
  onClearAllHistory,
  fixedRent,
}) => {
  // Sort records by date descending
  const sortedRecords = [...records].sort((a, b) => b.date.localeCompare(a.date));

  const totalQuantity = records.reduce((sum, r) => sum + r.totalQuantity, 0);
  const totalRevenue = records.reduce((sum, r) => sum + r.totalRevenue, 0);
  const totalGrossProfit = records.reduce((sum, r) => sum + r.totalGrossProfit, 0);

  // Rent progress
  const rentCoveragePercent = Math.min(100, Math.round((totalGrossProfit / fixedRent) * 100));
  const remainingRentToCover = Math.max(0, fixedRent - totalGrossProfit);

  // CSV export
  const exportCsv = () => {
    if (records.length === 0) return;

    let csvContent = 'data:text/csv;charset=utf-8,日期,总销量(粒),总营业额(RM),总毛利润(RM),日扣租净赚(RM)\n';

    sortedRecords.forEach((r) => {
      csvContent += `${r.date},${r.totalQuantity},${r.totalRevenue.toFixed(2)},${r.totalGrossProfit.toFixed(2)},${r.netProfitToday.toFixed(2)}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `档口肉干面包店_财务月报_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-white rounded-2xl p-5 border border-amber-200/80 shadow-xs space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-base font-bold text-amber-950 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-amber-600" />
            本月累计数据与打平租金进度
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            自动统计本月所有已保存日记账，跟踪固定成本 RM {fixedRent.toLocaleString()} 回收进度。
          </p>
        </div>

        <div className="flex items-center gap-2">
          {records.length > 0 && (
            <>
              <button
                type="button"
                onClick={exportCsv}
                className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>导出 CSV 报表</span>
              </button>
              <button
                type="button"
                onClick={onClearAllHistory}
                className="px-2.5 py-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl text-xs flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>清空记录</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Monthly Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
          <span className="text-xs text-slate-500 font-medium">本月已记账天数 / 卖出粒数</span>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">{records.length} 天</span>
            <span className="text-xs text-slate-500 font-semibold">({totalQuantity} 粒)</span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200">
          <span className="text-xs text-amber-800 font-medium">本月累计总营业额</span>
          <div className="mt-1 text-2xl font-black text-amber-950">
            RM {totalRevenue.toFixed(2)}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
          <span className="text-xs text-emerald-800 font-medium">本月累计总毛利润</span>
          <div className="mt-1 text-2xl font-black text-emerald-800">
            RM {totalGrossProfit.toFixed(2)}
          </div>
        </div>
      </div>

      {/* Rent Progress Bar */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-slate-800">
            固定租金打平进度 (月租 RM {fixedRent.toLocaleString()})
          </span>
          <span className="font-black text-amber-900">
            {rentCoveragePercent}% ({totalGrossProfit >= fixedRent ? '已成功收回租金！' : `仍缺 RM ${remainingRentToCover.toFixed(2)}`})
          </span>
        </div>

        <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden shadow-inner">
          <div
            className={`h-full transition-all duration-500 rounded-full ${
              totalGrossProfit >= fixedRent ? 'bg-emerald-500' : 'bg-amber-600'
            }`}
            style={{ width: `${rentCoveragePercent}%` }}
          />
        </div>

        <p className="text-[11px] text-slate-500">
          {totalGrossProfit >= fixedRent ? (
            <span className="text-emerald-700 font-bold flex items-center gap-1">
              <CheckCircle className="w-3.5 h-3.5" />
              恭喜！本月毛利已完全覆盖 RM {fixedRent} 租金成本，后续毛利润均为纯净赚收益！
            </span>
          ) : (
            <span>
              已利用毛利润覆盖租金 RM {totalGrossProfit.toFixed(2)} / RM {fixedRent}。
            </span>
          )}
        </p>
      </div>

      {/* History Log Table */}
      {sortedRecords.length > 0 ? (
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 text-slate-700 font-semibold border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">日期</th>
                <th className="py-2.5 px-3 text-center">卖出总数</th>
                <th className="py-2.5 px-3 text-right">营业额 (RM)</th>
                <th className="py-2.5 px-3 text-right">毛利润 (RM)</th>
                <th className="py-2.5 px-3 text-right font-bold text-amber-900">日扣租净赚 (RM)</th>
                <th className="py-2.5 px-3 text-center">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {sortedRecords.map((rec) => (
                <tr key={rec.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-2.5 px-3 font-semibold text-slate-900 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-amber-600" />
                    <span>{rec.date}</span>
                  </td>
                  <td className="py-2.5 px-3 text-center font-medium">
                    {rec.totalQuantity} 粒
                  </td>
                  <td className="py-2.5 px-3 text-right font-medium">
                    RM {rec.totalRevenue.toFixed(2)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-bold text-emerald-700">
                    +RM {rec.totalGrossProfit.toFixed(2)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-bold text-amber-900">
                    RM {rec.netProfitToday.toFixed(2)}
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <button
                      type="button"
                      onClick={() => onDeleteRecord(rec.id)}
                      className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors cursor-pointer"
                      title="删除此日记录"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="py-8 text-center text-slate-400 text-xs bg-slate-50 rounded-xl border border-dashed border-slate-200">
          暂无历史记账，点击上方“保存到历史记账”可积累数据进行月度追踪。
        </div>
      )}
    </div>
  );
};
