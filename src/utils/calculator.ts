import { INITIAL_PRODUCTS, DEFAULT_COST_STRUCTURE } from '../data/products';
import { CalculationResult, Product, CostStructure, BreakEvenAnalysis, CalculationDetailItem } from '../types';

export function calculateDailySales(
  sales: Record<number, number>,
  productsList: Product[] = INITIAL_PRODUCTS,
  costStructure: CostStructure = DEFAULT_COST_STRUCTURE
): CalculationResult {
  const packaging = costStructure.packagingPerUnit || 0;
  const miscVar = costStructure.miscVariablePerUnit || 0;
  const commissionRate = (costStructure.commissionRatePercent || 0) / 100;

  const details: CalculationDetailItem[] = productsList.map((product) => {
    const quantity = Math.max(0, sales[product.id] || 0);
    const price = typeof product.price === 'number' ? product.price : parseFloat(product.price as any) || 0;
    const cost = typeof product.cost === 'number' ? product.cost : parseFloat(product.cost as any) || 0;
    
    // 单粒食材毛利
    const profit = Math.round((price - cost) * 100) / 100;
    
    // 综合单粒变动成本 = 食材成本 + 包装 + 额外杂费
    const unitVariableCost = Math.round((cost + packaging + miscVar) * 100) / 100;
    
    // 扣除抽成后的单粒边际贡献净赚
    const commissionPerUnit = price * commissionRate;
    const unitNetProfit = Math.round((price - unitVariableCost - commissionPerUnit) * 100) / 100;

    const revenue = Math.round(quantity * price * 100) / 100;
    const grossProfit = Math.round(quantity * profit * 100) / 100;
    const totalItemVarCost = Math.round(quantity * (unitVariableCost + commissionPerUnit) * 100) / 100;
    const netContribution = Math.round((revenue - totalItemVarCost) * 100) / 100;

    return {
      productId: product.id,
      code: product.code || `${product.id}号`,
      name: product.name,
      fullName: product.fullName || `${product.code || `${product.id}号`} ${product.name}`,
      price,
      cost,
      unitVariableCost,
      profit,
      unitNetProfit,
      quantity,
      revenue,
      grossProfit,
      netContribution,
    };
  });

  const totalQuantity = details.reduce((sum, item) => sum + item.quantity, 0);
  const totalRevenue = Math.round(details.reduce((sum, item) => sum + item.revenue, 0) * 100) / 100;
  const totalMaterialCost = Math.round(details.reduce((sum, item) => sum + (item.quantity * item.cost), 0) * 100) / 100;
  const totalGrossProfit = Math.round(details.reduce((sum, item) => sum + item.grossProfit, 0) * 100) / 100;
  const totalVariableCost = Math.round(details.reduce((sum, item) => sum + (item.quantity * (item.unitVariableCost + (item.price * commissionRate))), 0) * 100) / 100;

  // Monthly & Daily Fixed Costs
  const monthlyFixedCost = Math.round(
    ((costStructure.rentMonthly || 0) +
      (costStructure.laborMonthly || 0) +
      (costStructure.utilitiesMonthly || 0) +
      (costStructure.otherFixedMonthly || 0)) * 100
  ) / 100;

  const daysInMonth = Math.max(1, costStructure.daysInMonth || 30);
  const dailyTotalFixedCost = Math.round((monthlyFixedCost / daysInMonth) * 100) / 100;
  const fixedRentDailyShare = Math.round(((costStructure.rentMonthly || 0) / daysInMonth) * 100) / 100;

  // Break-Even Point (BEP) Calculations
  // Determine average unit price & variable cost
  let avgUnitPrice = 0;
  let avgUnitVariableCost = 0;

  if (totalQuantity > 0) {
    avgUnitPrice = Math.round((totalRevenue / totalQuantity) * 100) / 100;
    avgUnitVariableCost = Math.round((totalVariableCost / totalQuantity) * 100) / 100;
  } else if (productsList.length > 0) {
    // Simple average of all products when no sales yet
    const sumPrices = productsList.reduce((s, p) => s + (Number(p.price) || 0), 0);
    const sumCosts = productsList.reduce((s, p) => s + (Number(p.cost) || 0) + packaging + miscVar, 0);
    avgUnitPrice = Math.round((sumPrices / productsList.length) * 100) / 100;
    avgUnitVariableCost = Math.round(((sumCosts / productsList.length) + (avgUnitPrice * commissionRate)) * 100) / 100;
  }

  const unitContributionMargin = Math.max(0.01, Math.round((avgUnitPrice - avgUnitVariableCost) * 100) / 100);
  const contributionMarginRatio = avgUnitPrice > 0 ? Math.round((unitContributionMargin / avgUnitPrice) * 10000) / 100 : 0;

  // Daily BEP
  const dailyBreakEvenUnits = unitContributionMargin > 0
    ? Math.ceil(dailyTotalFixedCost / unitContributionMargin)
    : 0;
  const dailyBreakEvenRevenue = contributionMarginRatio > 0
    ? Math.round((dailyTotalFixedCost / (contributionMarginRatio / 100)) * 100) / 100
    : 0;

  // Monthly BEP
  const monthlyBreakEvenUnits = unitContributionMargin > 0
    ? Math.ceil(monthlyFixedCost / unitContributionMargin)
    : 0;
  const monthlyBreakEvenRevenue = contributionMarginRatio > 0
    ? Math.round((monthlyFixedCost / (contributionMarginRatio / 100)) * 100) / 100
    : 0;

  // Compare today's performance with daily BEP
  const marginOfSafetyUnits = totalQuantity - dailyBreakEvenUnits;
  const marginOfSafetyRevenue = Math.round((totalRevenue - dailyBreakEvenRevenue) * 100) / 100;
  const isBreakEvenReached = totalQuantity >= dailyBreakEvenUnits && dailyTotalFixedCost > 0 ? true : (dailyTotalFixedCost === 0);
  
  const progressPercent = dailyBreakEvenUnits > 0
    ? Math.round((totalQuantity / dailyBreakEvenUnits) * 100)
    : 100;

  const shortfallUnits = Math.max(0, dailyBreakEvenUnits - totalQuantity);
  const shortfallRevenue = Math.max(0, Math.round((dailyBreakEvenRevenue - totalRevenue) * 100) / 100);

  const breakEven: BreakEvenAnalysis = {
    dailyFixedCost: dailyTotalFixedCost,
    monthlyFixedCost,
    avgUnitPrice,
    avgUnitVariableCost,
    unitContributionMargin,
    contributionMarginRatio,
    dailyBreakEvenUnits,
    dailyBreakEvenRevenue,
    monthlyBreakEvenUnits,
    monthlyBreakEvenRevenue,
    todaySalesUnits: totalQuantity,
    todayRevenue: totalRevenue,
    marginOfSafetyUnits,
    marginOfSafetyRevenue,
    isBreakEvenReached,
    progressPercent,
    shortfallUnits,
    shortfallRevenue,
  };

  const netProfitTodayDailyRent = Math.round((totalGrossProfit - dailyTotalFixedCost) * 100) / 100;
  const netProfitTodayFullRent = Math.round((totalGrossProfit - monthlyFixedCost) * 100) / 100;

  return {
    details,
    totalQuantity,
    totalRevenue,
    totalMaterialCost,
    totalVariableCost,
    totalGrossProfit,
    costStructure,
    breakEven,
    fixedRentMonthly: costStructure.rentMonthly,
    fixedRentDailyShare,
    dailyTotalFixedCost,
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

  const bep = result.breakEven;
  const netProfit = rentMode === 'dailyShare' ? result.netProfitTodayDailyRent : result.netProfitTodayFullRent;
  const rentNote = rentMode === 'dailyShare'
    ? `（扣除每日总固定成本 RM ${result.dailyTotalFixedCost.toFixed(2)}，其中月租 RM ${result.fixedRentMonthly.toLocaleString()}）`
    : `（一次性扣除全月固定总成本 RM ${bep.monthlyFixedCost.toLocaleString()}）`;

  const bepStatusText = bep.isBreakEvenReached
    ? `✅ 今日已突破盈亏平衡点 (达成率 ${bep.progressPercent}%)，安全边际 +${bep.marginOfSafetyUnits} 粒 (RM +${bep.marginOfSafetyRevenue.toFixed(2)})`
    : `⚠️ 今日距盈亏平衡点尚缺 ${bep.shortfallUnits} 粒 (营业额缺口 RM ${bep.shortfallRevenue.toFixed(2)})，达成率 ${bep.progressPercent}%`;

  return `1. 今日销售明细表：
| 种类 | 售出数量（粒） | 销售额（RM） | 毛利润（RM） |
| :--- | :---: | :---: | :---: |
${tableRows}

2. 今日汇总：
   - 今日总卖出：${result.totalQuantity} 粒
   - 今日总营业额：RM ${result.totalRevenue.toFixed(2)}
   - 今日总毛利润：RM ${result.totalGrossProfit.toFixed(2)}

3. 盈亏平衡点 (BEP) 运营分析：
   - 每日保本销量：${bep.dailyBreakEvenUnits} 粒/天（保本营业额：RM ${bep.dailyBreakEvenRevenue.toFixed(2)}/天）
   - 月度保本销量：${bep.monthlyBreakEvenUnits} 粒/月（保本营业额：RM ${bep.monthlyBreakEvenRevenue.toFixed(2)}/月）
   - 今日保本状态：${bepStatusText}

4. 本月累计趋势与净利润（按月固定总成本 RM ${bep.monthlyFixedCost.toLocaleString()} 计算）：
   - 扣除固定成本后，今日实际净赚：RM ${netProfit.toFixed(2)} ${rentNote}`;
}
