import { Product, CostStructure } from '../types';

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 1,
    code: '1号',
    name: '健康配套',
    fullName: '1号 健康配套',
    price: 4.50,
    cost: 1.24,
    profit: 3.26,
  },
  {
    id: 2,
    code: '2号',
    name: '肉干肉丝',
    fullName: '2号 肉干肉丝',
    price: 6.00,
    cost: 1.85,
    profit: 4.15,
  },
  {
    id: 3,
    code: '3号',
    name: '肉干肉丝蛋',
    fullName: '3号 肉干肉丝蛋',
    price: 7.00,
    cost: 2.25,
    profit: 4.75,
  },
  {
    id: 4,
    code: '4号',
    name: '热狗蛋',
    fullName: '4号 热狗蛋',
    price: 6.00,
    cost: 1.72,
    profit: 4.28,
  },
  {
    id: 5,
    code: '5号',
    name: '火腿蛋',
    fullName: '5号 火腿蛋',
    price: 6.00,
    cost: 1.99,
    profit: 4.01,
  },
  {
    id: 6,
    code: '6号',
    name: '热狗火腿',
    fullName: '6号 热狗火腿',
    price: 6.50,
    cost: 1.99,
    profit: 4.51,
  },
  {
    id: 7,
    code: '7号',
    name: '热狗火腿蛋',
    fullName: '7号 热狗火腿蛋',
    price: 7.50,
    cost: 2.39,
    profit: 5.11,
  },
  {
    id: 8,
    code: '8号',
    name: '至尊',
    fullName: '8号 至尊',
    price: 9.00,
    cost: 3.29,
    profit: 5.71,
  },
  {
    id: 9,
    code: '9号',
    name: '乌达',
    fullName: '9号 乌达',
    price: 7.00,
    cost: 1.32,
    profit: 5.68,
  },
];

// Alias for backwards compatibility
export const PRODUCTS = INITIAL_PRODUCTS;

export const DEFAULT_FIXED_RENT = 1450; // RM 1,450 / 月

export const DEFAULT_COST_STRUCTURE: CostStructure = {
  rentMonthly: 1450, // 档口租金 RM 1,450 / 月
  laborMonthly: 0, // 人工固定工资 RM 0 / 月
  utilitiesMonthly: 0, // 水电杂费 RM 0 / 月
  otherFixedMonthly: 0, // 其他固定开销 RM 0 / 月
  daysInMonth: 30, // 每月 30 天
  packagingPerUnit: 0, // 单粒包装袋耗材 (RM/粒)
  miscVariablePerUnit: 0, // 单粒其他损耗/调味 (RM/粒)
  commissionRatePercent: 0, // 平台抽成 (0%)
};
