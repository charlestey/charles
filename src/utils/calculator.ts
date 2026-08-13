import { PRODUCTS, DEFAULT_FIXED_RENT } from '../data/products';
import { CalculationResult, Product } from '../types';

export function calculateDailySales(
  sales: Record<number, number>,
  productsList: Product[] = PRODUCTS,
  fixedRent: number = DEFAULT_FIXED_RENT,
  daysInMonth: number = 30
): CalculationResult {
  const details = productsList.map((product) => {
    const quantity = sales[product.id] || 0;
    const price = typeof product.price === 'number' ? product.price : parseFloat(product.price) || 0;
    const cost = typeof product.cost === 'number' ? product.cost : parseFloat(product.cost) || 0;
    const profit = Math.round((price - cost) * 100) / 100;

    const revenue = Math.round(quantity * price * 100) / 100;
    const grossProfit = Math.round(quantity * profit * 100) / 100;

    return {
      productId: product.id,
      code: product.code,
      name: product.name,
      fullName: product.fullName || `${product.code} ${product.name}`,
      price,
      cost,
      profit,
      quantity,
      revenue,
      grossProfit,
    };
  });

  const totalQuantity = details.reduce((sum, item) => sum + item.quantity, 0);
  const totalRevenue = Math.round(details.reduce((sum, item) => sum + item.revenue, 0) * 100) / 100;
  const totalGrossProfit = Math.round(details.reduce((sum, item) => sum + item.grossProfit, 0) * 100) / 100;

  const fixedRentDailyShare = Math.round((fixedRent / daysInMonth) * 100) / 100;
  const netProfitTodayDailyRent = Math.round((totalGrossProfit - fixedRentDailyShare) * 100) / 100;
  const netProfitTodayFullRent = Math.round((totalGrossProfit - fixedRent) * 100) / 100;

  return {
    details,
    totalQuantity,
    totalRevenue,
    totalGrossProfit,
    fixedRentMonthly: fixedRent,
    fixedRentDailyShare,
    netProfitTodayDailyRent,
    netProfitTodayFullRent,
  };
}

export function generateMarkdownReport(
  result: CalculationResult,
  rentMode: 'dailyShare' | 'fullMonth' = 'dailyShare'
): string {
  const activeDetails = result.details.filter((d) => d.quantity > 0);

  let tableRows = activeDetails.length > 0
    ? activeDetails
        .map(
          (d) =>
            `| ${d.fullName} | ${d.quantity} | ${d.revenue.toFixed(2)} | ${d.grossProfit.toFixed(2)} |`
        )
        .join('\n')
    : '| 暂无销量 | 0 | 0.00 | 0.00 |';

  const netProfit = rentMode === 'dailyShare' ? result.netProfitTodayDailyRent : result.netProfitTodayFullRent;
  const rentNote = rentMode === 'dailyShare'
    ? `（扣除日均租金 RM ${result.fixedRentDailyShare.toFixed(2)}）`
    : `（一次性扣除月租金 RM ${result.fixedRentMonthly.toFixed(2)}）`;

  return `1. 今日销售明细表：
| 种类 | 售出数量（粒） | 销售额（RM） | 毛利润（RM） |
| :--- | :---: | :---: | :---: |
${tableRows}

2. 今日汇总：
   - 今日总卖出：${result.totalQuantity} 粒
   - 今日总营业额：RM ${result.totalRevenue.toFixed(2)}
   - 今日总毛利润：RM ${result.totalGrossProfit.toFixed(2)}

3. 本月累计趋势提醒（按固定成本 RM ${result.fixedRentMonthly.toLocaleString()} 计算）：
   - 扣除固定租金后，今日实际净赚：RM ${netProfit.toFixed(2)}${rentNote}`;
}
