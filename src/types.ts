export interface Product {
  id: number;
  code: string; // e.g. "1号", "10号"
  name: string; // e.g. "健康配套", "芝士肉干"
  fullName: string; // e.g. "1号 健康配套"
  price: number; // 售价 (RM)
  cost: number; // 食材成本 (RM)
  profit: number; // 单粒食材利润 (RM) = price - cost
  category?: string;
}

export interface CostStructure {
  // 固定成本 (Fixed Costs - 月度)
  rentMonthly: number; // 档口租金 (RM/月), 默认 1450
  laborMonthly: number; // 固定人工/帮工 (RM/月), 默认 0
  utilitiesMonthly: number; // 水电燃气费 (RM/月), 默认 0
  otherFixedMonthly: number; // 其他固定杂费/执照 (RM/月), 默认 0
  daysInMonth: number; // 每月核算天数 (天/月), 默认 30

  // 变动成本附加项 (Variable Costs - 单粒)
  packagingPerUnit: number; // 单粒包装袋/纸袋/餐具耗材 (RM/粒), 默认 0
  miscVariablePerUnit: number; // 单粒其他调料/损耗 (RM/粒), 默认 0
  commissionRatePercent: number; // 平台/抽成比例 (%) 默认 0%
}

export interface BreakEvenAnalysis {
  // 成本汇总
  dailyFixedCost: number; // 每日总固定成本 (RM)
  monthlyFixedCost: number; // 月度总固定成本 (RM)
  
  // 单位均值 (基于当前产品组合或基准)
  avgUnitPrice: number; // 加权/平均单价 (RM/粒)
  avgUnitVariableCost: number; // 加权/平均单位变动成本 (RM/粒)
  unitContributionMargin: number; // 单位边际贡献 (RM/粒) = P - V
  contributionMarginRatio: number; // 边际贡献率 (%) = CM / P
  
  // 盈亏平衡点 (BEP)
  dailyBreakEvenUnits: number; // 每日保本销量 (粒/天)
  dailyBreakEvenRevenue: number; // 每日保本营业额 (RM/天)
  monthlyBreakEvenUnits: number; // 月度保本销量 (粒/月)
  monthlyBreakEvenRevenue: number; // 月度保本营业额 (RM/月)
  
  // 今日达成情况
  todaySalesUnits: number;
  todayRevenue: number;
  marginOfSafetyUnits: number; // 安全边际销量 (实销 - 保本点)
  marginOfSafetyRevenue: number; // 安全边际额
  isBreakEvenReached: boolean;
  progressPercent: number; // 达成百分比 (如 120%)
  shortfallUnits: number; // 未达标缺口销量
  shortfallRevenue: number; // 未达标缺口营业额
}

export interface CalculationDetailItem {
  productId: number;
  code: string;
  name: string;
  fullName: string;
  price: number;
  cost: number;
  unitVariableCost: number; // cost + packaging + misc
  profit: number; // price - cost
  unitNetProfit: number; // price - unitVariableCost - commission
  quantity: number;
  revenue: number;
  grossProfit: number; // quantity * profit
  netContribution: number; // revenue - total variable costs
}

export interface CalculationResult {
  details: CalculationDetailItem[];
  totalQuantity: number;
  totalRevenue: number;
  totalMaterialCost: number;
  totalVariableCost: number;
  totalGrossProfit: number;
  costStructure: CostStructure;
  breakEven: BreakEvenAnalysis;
  
  fixedRentMonthly: number; // legacy alias
  fixedRentDailyShare: number; // legacy alias
  dailyTotalFixedCost: number;
  netProfitTodayDailyRent: number; // totalGrossProfit - dailyFixedCost
  netProfitTodayFullRent: number; // totalGrossProfit - monthlyFixedCost
}

export interface DailyRecord {
  id: string;
  date: string; // YYYY-MM-DD
  note?: string;
  sales: Record<number, number>; // productId -> quantity
  totalQuantity: number;
  totalRevenue: number;
  totalGrossProfit: number;
  netProfitToday: number; // net profit after daily fixed costs
  createdAt: number;
  sourceType?: 'manual' | 'ai-photo' | 'ai-text';
}

export interface UploadedImage {
  id: string;
  base64: string;
  mimeType: string;
  name?: string;
  previewUrl?: string;
}

export interface AiParseResponse {
  success: boolean;
  itemCounts?: Record<number, number>; // productId -> quantity
  recognizedText?: string;
  explanation?: string;
  rawAnalysis?: string;
  error?: string;
}
