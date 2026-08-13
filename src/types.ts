export interface Product {
  id: number;
  code: string; // e.g. "1号"
  name: string; // e.g. "健康配套"
  fullName: string; // e.g. "1号 健康配套"
  price: number; // 售价 (RM)
  cost: number; // 成本 (RM)
  profit: number; // 单粒利润 (RM)
  category?: string;
  icon?: string;
}

export interface ItemSale {
  productId: number;
  quantity: number;
}

export interface CalculationResult {
  details: {
    productId: number;
    code: string;
    name: string;
    fullName: string;
    price: number;
    cost: number;
    profit: number;
    quantity: number;
    revenue: number;
    grossProfit: number;
  }[];
  totalQuantity: number;
  totalRevenue: number;
  totalGrossProfit: number;
  fixedRentMonthly: number;
  fixedRentDailyShare: number; // e.g. RM 1,450 / 30 = RM 48.33 or 1450
  netProfitTodayDailyRent: number; // totalGrossProfit - (1450 / 30)
  netProfitTodayFullRent: number; // totalGrossProfit - 1450
}

export interface DailyRecord {
  id: string;
  date: string; // YYYY-MM-DD
  note?: string;
  sales: Record<number, number>; // productId -> quantity
  totalQuantity: number;
  totalRevenue: number;
  totalGrossProfit: number;
  netProfitToday: number; // grossProfit - daily Rent share
  createdAt: number;
  sourceType?: 'manual' | 'ai-photo' | 'ai-text';
}

export interface AiParseResponse {
  success: boolean;
  itemCounts?: Record<number, number>; // productId -> quantity
  recognizedText?: string;
  explanation?: string;
  rawAnalysis?: string;
  error?: string;
}
