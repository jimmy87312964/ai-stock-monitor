import React, { useState, useMemo } from 'react';
import {
  LayoutGrid,
  Plus,
  X,
  Search,
  Edit3,
  Trash2,
  Check,
  Database,
  Sparkles,
  Globe,
  RotateCcw
} from 'lucide-react';

// ==========================================
// 1. 市場定義與幣別對照表
// ==========================================
const MARKETS = [
  { id: 'ALL', label: '全部', currency: '' },
  { id: 'US', label: '美股', currency: 'USD', badgeClass: 'bg-blue-500/15 text-blue-400 border-blue-500/30' },
  { id: 'TW', label: '台股', currency: 'TWD', badgeClass: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' },
  { id: 'JP', label: '日股', currency: 'JPY', badgeClass: 'bg-rose-500/15 text-rose-400 border-rose-500/30' },
  { id: 'KR', label: '韓股', currency: 'KRW', badgeClass: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30' },
  { id: 'HK', label: '港股', currency: 'HKD', badgeClass: 'bg-amber-500/15 text-amber-400 border-amber-500/30' },
  { id: 'CN', label: '中股', currency: 'CNY', badgeClass: 'bg-red-500/15 text-red-400 border-red-500/30' }
];

const MARKET_MAP = MARKETS.reduce((acc, m) => {
  if (m.id !== 'ALL') acc[m.id] = m;
  return acc;
}, {});

// ==========================================
// 2. 完整 24 項指標定義（嚴格依照指定順序）
// ==========================================
const INDICATOR_ROWS = [
  { key: 'name', label: '公司名稱', type: 'text' },
  { key: 'market', label: '市場', type: 'market' },
  { key: 'price', label: '現價', type: 'price' },
  { key: 'currency', label: '幣別', type: 'text' },
  { key: 'pe', label: 'PE', type: 'num' },
  { key: 'forwardPe', label: 'Forward PE', type: 'num' },
  { key: 'eps', label: 'EPS', type: 'num' },
  { key: 'estEps', label: '預估 EPS', type: 'num' },
  { key: 'targetHigh', label: '法人目標價最高', type: 'price' },
  { key: 'targetLow', label: '法人目標價最低', type: 'price' },
  { key: 'targetAvg', label: '法人目標價平均', type: 'price' },
  { key: 'revGrowth', label: '營收成長', type: 'pct' },
  { key: 'grossMargin', label: '毛利率', type: 'pct' },
  { key: 'opMargin', label: '營業利益率', type: 'pct' },
  { key: 'roe', label: 'ROE', type: 'pct' },
  { key: 'divYield', label: '殖利率', type: 'pct' },
  { key: 'high52w', label: '52週高', type: 'price' },
  { key: 'low52w', label: '52週低', type: 'price' },
  { key: 'rsi14', label: 'RSI(14)', type: 'rsi' },
  { key: 'ma5', label: 'MA5', type: 'price' },
  { key: 'ma10', label: 'MA10', type: 'price' },
  { key: 'ma20', label: 'MA20', type: 'price' },
  { key: 'ma50', label: 'MA50', type: 'price' },
  { key: 'ma200', label: 'MA200', type: 'price' }
];

// ==========================================
// 3. 內建六大市場股票資料庫（台/美/日/韓/港/中）
// ==========================================
const INITIAL_STOCK_DB = {
  // 美股 US
  SNDK: {
    ticker: 'SNDK', name: 'SanDisk', market: 'US', currency: 'USD',
    price: 68.40, pe: '—', forwardPe: 14.2, eps: -0.85, estEps: 4.82,
    targetHigh: 95.00, targetLow: 52.00, targetAvg: 78.50,
    revGrowth: 38.4, grossMargin: 31.2, opMargin: 12.8, roe: 11.5, divYield: 0.0,
    high52w: 79.20, low52w: 36.10, rsi14: 61.4, ma5: 66.80, ma10: 64.90, ma20: 62.30, ma50: 57.40, ma200: 49.80
  },
  MU: {
    ticker: 'MU', name: '美光科技', market: 'US', currency: 'USD',
    price: 108.65, pe: 24.8, forwardPe: 11.6, eps: 4.38, estEps: 9.35,
    targetHigh: 170.00, targetLow: 95.00, targetAvg: 138.20,
    revGrowth: 84.3, grossMargin: 38.4, opMargin: 24.1, roe: 18.2, divYield: 0.42,
    high52w: 157.54, low52w: 79.15, rsi14: 54.8, ma5: 107.20, ma10: 105.80, ma20: 103.40, ma50: 100.90, ma200: 106.10
  },
  AMAT: {
    ticker: 'AMAT', name: '應用材料', market: 'US', currency: 'USD',
    price: 184.20, pe: 21.3, forwardPe: 18.7, eps: 8.65, estEps: 9.85,
    targetHigh: 250.00, targetLow: 165.00, targetAvg: 214.60,
    revGrowth: 6.8, grossMargin: 47.6, opMargin: 29.1, roe: 39.4, divYield: 0.87,
    high52w: 255.89, low52w: 158.30, rsi14: 48.2, ma5: 185.10, ma10: 186.40, ma20: 182.90, ma50: 188.50, ma200: 196.40
  },
  LITE: {
    ticker: 'LITE', name: 'Lumentum', market: 'US', currency: 'USD',
    price: 89.75, pe: '—', forwardPe: 22.4, eps: -2.14, estEps: 4.01,
    targetHigh: 115.00, targetLow: 68.00, targetAvg: 94.30,
    revGrowth: 21.5, grossMargin: 32.8, opMargin: 8.6, roe: 6.2, divYield: 0.0,
    high52w: 104.20, low52w: 42.80, rsi14: 66.5, ma5: 87.90, ma10: 84.60, ma20: 81.20, ma50: 74.50, ma200: 61.30
  },
  NVDA: {
    ticker: 'NVDA', name: '輝達', market: 'US', currency: 'USD',
    price: 142.80, pe: 51.2, forwardPe: 32.4, eps: 2.79, estEps: 4.41,
    targetHigh: 200.00, targetLow: 130.00, targetAvg: 172.50,
    revGrowth: 94.2, grossMargin: 74.6, opMargin: 62.1, roe: 118.4, divYield: 0.03,
    high52w: 152.89, low52w: 66.25, rsi14: 63.2, ma5: 140.50, ma10: 138.90, ma20: 137.10, ma50: 134.80, ma200: 118.60
  },
  AAPL: {
    ticker: 'AAPL', name: '蘋果', market: 'US', currency: 'USD',
    price: 254.40, pe: 36.8, forwardPe: 30.2, eps: 6.91, estEps: 8.42,
    targetHigh: 300.00, targetLow: 190.00, targetAvg: 249.80,
    revGrowth: 6.1, grossMargin: 46.2, opMargin: 31.2, roe: 147.2, divYield: 0.39,
    high52w: 260.10, low52w: 164.08, rsi14: 68.1, ma5: 252.30, ma10: 248.90, ma20: 242.60, ma50: 234.10, ma200: 214.50
  },
  MSFT: {
    ticker: 'MSFT', name: '微軟', market: 'US', currency: 'USD',
    price: 438.90, pe: 34.5, forwardPe: 29.8, eps: 12.72, estEps: 14.73,
    targetHigh: 550.00, targetLow: 410.00, targetAvg: 498.40,
    revGrowth: 16.0, grossMargin: 69.4, opMargin: 46.6, roe: 36.2, divYield: 0.76,
    high52w: 468.35, low52w: 366.50, rsi14: 56.4, ma5: 436.20, ma10: 439.10, ma20: 432.80, ma50: 425.60, ma200: 421.90
  },
  AMD: {
    ticker: 'AMD', name: '超微', market: 'US', currency: 'USD',
    price: 126.50, pe: 38.4, forwardPe: 24.6, eps: 3.29, estEps: 5.14,
    targetHigh: 225.00, targetLow: 120.00, targetAvg: 181.20,
    revGrowth: 17.6, grossMargin: 50.1, opMargin: 19.4, roe: 7.8, divYield: 0.0,
    high52w: 227.30, low52w: 118.60, rsi14: 41.2, ma5: 127.80, ma10: 130.40, ma20: 134.90, ma50: 145.20, ma200: 156.80
  },

  // 台股 TW
  '2330.TW': {
    ticker: '2330.TW', name: '台積電', market: 'TW', currency: 'TWD',
    price: 1085.0, pe: 24.2, forwardPe: 19.5, eps: 44.83, estEps: 55.64,
    targetHigh: 1500.0, targetLow: 1150.0, targetAvg: 1340.0,
    revGrowth: 34.0, grossMargin: 57.8, opMargin: 47.5, roe: 28.6, divYield: 1.48,
    high52w: 1100.0, low52w: 580.0, rsi14: 62.5, ma5: 1072.0, ma10: 1061.0, ma20: 1048.0, ma50: 1032.0, ma200: 945.0
  },
  '2454.TW': {
    ticker: '2454.TW', name: '聯發科', market: 'TW', currency: 'TWD',
    price: 1420.0, pe: 21.8, forwardPe: 18.2, eps: 65.14, estEps: 78.02,
    targetHigh: 1850.0, targetLow: 1320.0, targetAvg: 1610.0,
    revGrowth: 20.4, grossMargin: 48.8, opMargin: 19.2, roe: 26.8, divYield: 3.80,
    high52w: 1500.0, low52w: 880.0, rsi14: 58.3, ma5: 1408.0, ma10: 1385.0, ma20: 1352.0, ma50: 1315.0, ma200: 1220.0
  },
  '2317.TW': {
    ticker: '2317.TW', name: '鴻海', market: 'TW', currency: 'TWD',
    price: 188.5, pe: 16.4, forwardPe: 12.1, eps: 11.49, estEps: 15.58,
    targetHigh: 270.0, targetLow: 190.0, targetAvg: 238.5,
    revGrowth: 20.2, grossMargin: 6.2, opMargin: 2.9, roe: 10.4, divYield: 2.86,
    high52w: 234.5, low52w: 98.5, rsi14: 46.7, ma5: 189.0, ma10: 191.5, ma20: 195.8, ma50: 202.4, ma200: 181.2
  },
  '2408.TW': {
    ticker: '2408.TW', name: '南亞科', market: 'TW', currency: 'TWD',
    price: 38.60, pe: '—', forwardPe: 28.4, eps: -1.62, estEps: 1.36,
    targetHigh: 52.00, targetLow: 31.00, targetAvg: 41.50,
    revGrowth: 14.8, grossMargin: 3.2, opMargin: -12.4, roe: -3.1, divYield: 0.0,
    high52w: 79.80, low52w: 32.10, rsi14: 43.2, ma5: 38.90, ma10: 39.40, ma20: 40.20, ma50: 43.80, ma200: 54.60
  },
  '3661.TW': {
    ticker: '3661.TW', name: '世芯-KY', market: 'TW', currency: 'TWD',
    price: 3120.0, pe: 38.2, forwardPe: 29.5, eps: 81.68, estEps: 105.76,
    targetHigh: 4500.0, targetLow: 2900.0, targetAvg: 3820.0,
    revGrowth: 72.4, grossMargin: 19.6, opMargin: 13.8, roe: 21.2, divYield: 0.71,
    high52w: 4565.0, low52w: 1835.0, rsi14: 64.9, ma5: 3060.0, ma10: 2980.0, ma20: 2845.0, ma50: 2590.0, ma200: 2680.0
  },

  // 日股 JP
  '8035.T': {
    ticker: '8035.T', name: '東京威力科創', market: 'JP', currency: 'JPY',
    price: 25180, pe: 23.4, forwardPe: 19.8, eps: 1076, estEps: 1272,
    targetHigh: 38000, targetLow: 24000, targetAvg: 31200,
    revGrowth: 32.4, grossMargin: 46.8, opMargin: 28.4, roe: 26.2, divYield: 2.04,
    high52w: 40860, low52w: 21610, rsi14: 52.1, ma5: 25040, ma10: 24890, ma20: 24610, ma50: 24980, ma200: 29450
  },
  '6857.T': {
    ticker: '6857.T', name: '愛德萬測試', market: 'JP', currency: 'JPY',
    price: 9420, pe: 46.5, forwardPe: 34.2, eps: 202.6, estEps: 275.4,
    targetHigh: 12000, targetLow: 7800, targetAvg: 10150,
    revGrowth: 64.1, grossMargin: 54.2, opMargin: 31.8, roe: 29.8, divYield: 0.41,
    high52w: 9850, low52w: 4691, rsi14: 67.8, ma5: 9280, ma10: 9040, ma20: 8820, ma50: 8410, ma200: 6890
  },
  '6920.T': {
    ticker: '6920.T', name: '雷射技術', market: 'JP', currency: 'JPY',
    price: 16450, pe: 22.8, forwardPe: 18.6, eps: 721.5, estEps: 884.4,
    targetHigh: 32000, targetLow: 15000, targetAvg: 22800,
    revGrowth: 12.6, grossMargin: 52.4, opMargin: 36.2, roe: 41.5, divYield: 1.52,
    high52w: 45500, low52w: 14120, rsi14: 44.6, ma5: 16580, ma10: 16920, ma20: 17340, ma50: 18920, ma200: 28410
  },
  '7203.T': {
    ticker: '7203.T', name: '豐田汽車', market: 'JP', currency: 'JPY',
    price: 3045, pe: 9.8, forwardPe: 10.2, eps: 310.7, estEps: 298.5,
    targetHigh: 3900, targetLow: 2600, targetAvg: 3320,
    revGrowth: 5.9, grossMargin: 19.8, opMargin: 10.4, roe: 14.2, divYield: 2.95,
    high52w: 3891, low52w: 2183, rsi14: 69.2, ma5: 2980, ma10: 2890, ma20: 2765, ma50: 2680, ma200: 2920
  },

  // 韓股 KR
  '000660.KS': {
    ticker: '000660.KS', name: 'SK海力士', market: 'KR', currency: 'KRW',
    price: 178500, pe: 8.6, forwardPe: 5.4, eps: 20756, estEps: 33056,
    targetHigh: 320000, targetLow: 210000, targetAvg: 268000,
    revGrowth: 93.8, grossMargin: 51.2, opMargin: 39.8, roe: 24.6, divYield: 0.67,
    high52w: 248500, low52w: 129100, rsi14: 53.4, ma5: 177200, ma10: 175800, ma20: 174100, ma50: 179400, ma200: 184200
  },
  '005930.KS': {
    ticker: '005930.KS', name: '三星電子', market: 'KR', currency: 'KRW',
    price: 54800, pe: 11.4, forwardPe: 8.9, eps: 4807, estEps: 6157,
    targetHigh: 92000, targetLow: 60000, targetAvg: 74500,
    revGrowth: 17.4, grossMargin: 38.2, opMargin: 11.6, roe: 9.2, divYield: 2.63,
    high52w: 88800, low52w: 49900, rsi14: 45.8, ma5: 54600, ma10: 54900, ma20: 55400, ma50: 56800, ma200: 69200
  },
  '042700.KS': {
    ticker: '042700.KS', name: '韓美半導體', market: 'KR', currency: 'KRW',
    price: 92400, pe: 42.1, forwardPe: 26.8, eps: 2195, estEps: 3448,
    targetHigh: 165000, targetLow: 98000, targetAvg: 132000,
    revGrowth: 128.4, grossMargin: 56.4, opMargin: 44.2, roe: 36.8, divYield: 0.45,
    high52w: 196200, low52w: 58400, rsi14: 51.2, ma5: 91800, ma10: 89600, ma20: 87400, ma50: 94200, ma200: 112500
  },

  // 港股 HK
  '0700.HK': {
    ticker: '0700.HK', name: '騰訊控股', market: 'HK', currency: 'HKD',
    price: 418.40, pe: 19.6, forwardPe: 15.8, eps: 21.35, estEps: 26.48,
    targetHigh: 560.00, targetLow: 420.00, targetAvg: 498.50,
    revGrowth: 8.1, grossMargin: 53.1, opMargin: 36.8, roe: 19.4, divYield: 0.81,
    high52w: 482.20, low52w: 260.20, rsi14: 55.2, ma5: 416.80, ma10: 414.20, ma20: 411.60, ma50: 415.40, ma200: 378.90
  },
  '0981.HK': {
    ticker: '0981.HK', name: '中芯國際', market: 'HK', currency: 'HKD',
    price: 31.85, pe: 48.2, forwardPe: 36.4, eps: 0.66, estEps: 0.88,
    targetHigh: 42.00, targetLow: 22.00, targetAvg: 33.40,
    revGrowth: 34.0, grossMargin: 20.5, opMargin: 8.4, roe: 3.8, divYield: 0.0,
    high52w: 35.50, low52w: 13.88, rsi14: 66.1, ma5: 30.90, ma10: 29.80, ma20: 28.40, ma50: 26.90, ma200: 20.15
  },
  '9988.HK': {
    ticker: '9988.HK', name: '阿里巴巴', market: 'HK', currency: 'HKD',
    price: 83.20, pe: 14.8, forwardPe: 9.6, eps: 5.62, estEps: 8.67,
    targetHigh: 135.00, targetLow: 90.00, targetAvg: 112.40,
    revGrowth: 5.2, grossMargin: 39.2, opMargin: 15.8, roe: 11.2, divYield: 1.88,
    high52w: 118.70, low52w: 64.60, rsi14: 47.4, ma5: 83.60, ma10: 84.10, ma20: 85.20, ma50: 89.40, ma200: 81.90
  },
  '1810.HK': {
    ticker: '1810.HK', name: '小米集團', market: 'HK', currency: 'HKD',
    price: 34.10, pe: 38.6, forwardPe: 29.4, eps: 0.88, estEps: 1.16,
    targetHigh: 42.00, targetLow: 26.00, targetAvg: 35.80,
    revGrowth: 30.5, grossMargin: 20.4, opMargin: 6.8, roe: 13.1, divYield: 0.0,
    high52w: 35.20, low52w: 12.12, rsi14: 71.4, ma5: 33.40, ma10: 32.10, ma20: 30.60, ma50: 28.40, ma200: 21.30
  },

  // 中股 CN
  '600519.SS': {
    ticker: '600519.SS', name: '貴州茅台', market: 'CN', currency: 'CNY',
    price: 1528.0, pe: 22.8, forwardPe: 20.1, eps: 67.02, estEps: 76.02,
    targetHigh: 2150.0, targetLow: 1550.0, targetAvg: 1860.0,
    revGrowth: 15.3, grossMargin: 91.5, opMargin: 69.2, roe: 34.8, divYield: 3.38,
    high52w: 1910.0, low52w: 1245.0, rsi14: 50.4, ma5: 1532.0, ma10: 1541.0, ma20: 1528.0, ma50: 1552.0, ma200: 1568.0
  },
  '300750.SZ': {
    ticker: '300750.SZ', name: '寧德時代', market: 'CN', currency: 'CNY',
    price: 268.40, pe: 23.6, forwardPe: 19.2, eps: 11.37, estEps: 13.98,
    targetHigh: 360.00, targetLow: 245.00, targetAvg: 308.50,
    revGrowth: -12.5, grossMargin: 28.2, opMargin: 16.4, roe: 21.8, divYield: 1.87,
    high52w: 301.20, low52w: 140.40, rsi14: 56.8, ma5: 265.20, ma10: 262.80, ma20: 259.40, ma50: 254.10, ma200: 216.80
  },
  '688981.SS': {
    ticker: '688981.SS', name: '中芯國際-A', market: 'CN', currency: 'CNY',
    price: 94.60, pe: 142.0, forwardPe: 98.4, eps: 0.67, estEps: 0.96,
    targetHigh: 118.00, targetLow: 65.00, targetAvg: 92.50,
    revGrowth: 32.8, grossMargin: 21.2, opMargin: 9.1, roe: 3.9, divYield: 0.0,
    high52w: 109.50, low52w: 39.80, rsi14: 61.2, ma5: 93.40, ma10: 91.20, ma20: 89.60, ma50: 88.10, ma200: 62.40
  },
  '002594.SZ': {
    ticker: '002594.SZ', name: '比亞迪', market: 'CN', currency: 'CNY',
    price: 286.50, pe: 22.4, forwardPe: 17.6, eps: 12.79, estEps: 16.28,
    targetHigh: 380.00, targetLow: 270.00, targetAvg: 332.00,
    revGrowth: 24.0, grossMargin: 20.8, opMargin: 6.4, roe: 24.1, divYield: 1.08,
    high52w: 318.80, low52w: 166.20, rsi14: 54.1, ma5: 284.20, ma10: 282.60, ma20: 285.90, ma50: 288.40, ma200: 248.60
  }
};

// ==========================================
// 4. 預設群組
// ==========================================
const INITIAL_GROUPS = [
  { id: 'grp-ai-semi', name: 'AI 半導體', tickers: ['SNDK', 'MU', 'AMAT', 'LITE'] },
  { id: 'grp-mem', name: '記憶體', tickers: ['MU', '000660.KS', '2408.TW'] },
  { id: 'grp-jp-equip', name: '日本設備股', tickers: ['8035.T', '6857.T', '6920.T'] },
  { id: 'grp-us-tech', name: '美股科技', tickers: ['NVDA', 'AAPL', 'MSFT'] },
  { id: 'grp-asia', name: '台港中精選', tickers: ['2330.TW', '0700.HK', '688981.SS'] }
];

// ==========================================
// 5. 群組相關 AI 整理新聞資料庫
// ==========================================
const MOCK_NEWS = [
  {
    id: 'nw-1',
    ticker: 'SNDK',
    entity: '記憶體產業',
    sentiment: 'bull',
    headline: 'HBF、NAND 需求及產品驗證相關新聞。',
    time: '2小時前',
    source: 'Bloomberg',
    summary: '企業級 SSD 與高頻寬快閃記憶體（HBF）通過主要雲端客戶驗證，預期帶動產能利用率回升。',
    impact: '高'
  },
  {
    id: 'nw-2',
    ticker: 'MU',
    entity: '美光科技',
    sentiment: 'bear',
    headline: '記憶體報價、庫存及資本支出相關新聞。',
    time: '3小時前',
    source: 'Reuters',
    summary: '消費性 DRAM 庫存去化速度略低於預期，市場關注下季資本支出與 HBM3E 良率進度。',
    impact: '中'
  },
  {
    id: 'nw-3',
    ticker: 'AMAT',
    entity: '應用材料',
    sentiment: 'bull',
    headline: '先進封裝與環繞式閘極（GAA）設備訂單能見度提升。',
    time: '4小時前',
    source: 'CNBC',
    summary: '晶圓代工大廠加速 2 奈米製程建置，帶動沉積與蝕刻設備長單出貨成長。',
    impact: '高'
  },
  {
    id: 'nw-4',
    ticker: 'LITE',
    entity: 'Lumentum',
    sentiment: 'bull',
    headline: '800G / 1.6T 光收發模組需求強勁，資料中心營收占比攀升。',
    time: '5小時前',
    source: 'MarketWatch',
    summary: 'AI 叢集高速互連規格升級，雲端大廠追加雷射晶片訂單，毛利率可望逐季改善。',
    impact: '高'
  },
  {
    id: 'nw-5',
    ticker: '000660.KS',
    entity: 'SK海力士',
    sentiment: 'bull',
    headline: 'HBM4 樣品提前送交主要客戶測試，維持高頻寬記憶體領先優勢。',
    time: '1小時前',
    source: '韓國經濟新聞',
    summary: '新一代堆疊封裝良率穩定，法人上修全年營業利益預期，資本回報率創近年新高。',
    impact: '高'
  },
  {
    id: 'nw-6',
    ticker: '2408.TW',
    entity: '南亞科',
    sentiment: 'bear',
    headline: '傳統 DDR4 報價承壓，公司加速轉進 DDR5 高附加價值製程。',
    time: '6小時前',
    source: '經濟日報',
    summary: '短期仍受消費性終端需求疲弱影響，惟 1B 製程量產進度符合預期，靜待下半年復甦。',
    impact: '中'
  },
  {
    id: 'nw-7',
    ticker: '8035.T',
    entity: '東京威力科創',
    sentiment: 'bull',
    headline: '日本與北美晶圓廠擴產進度加快，塗佈顯影設備市占穩固。',
    time: '3小時前',
    source: '日經新聞',
    summary: '受惠於極紫外光（EUV）周邊設備需求增加，本財年營收與淨利指引維持雙位數成長。',
    impact: '高'
  },
  {
    id: 'nw-8',
    ticker: '6857.T',
    entity: '愛德萬測試',
    sentiment: 'bull',
    headline: 'AI 晶片測試時間拉長，高階 SoC 測試機台出貨量倍增。',
    time: '5小時前',
    source: 'Bloomberg',
    summary: '單顆 AI 加速器測試複雜度提升，帶動測試機台平均單價與後續維運服務收入同步走揚。',
    impact: '高'
  },
  {
    id: 'nw-9',
    ticker: '6920.T',
    entity: '雷射技術',
    sentiment: 'bear',
    headline: 'EUV 光罩檢測設備短期拉貨放緩，訂單認列時點遞延。',
    time: '8小時前',
    source: '日經新聞',
    summary: '部分邏輯晶片客戶調整年度設備交付節奏，法人關注下季新訂單接單金額是否回溫。',
    impact: '中'
  },
  {
    id: 'nw-10',
    ticker: 'NVDA',
    entity: '輝達',
    sentiment: 'bull',
    headline: '新一代 AI 平台機櫃全面放量，主權 AI 專案陸續啟動。',
    time: '45分鐘前',
    source: 'WSJ',
    summary: '供應鏈水冷散熱與先進封裝瓶頸逐步緩解，雲端服務商資本支出展望持續上修。',
    impact: '高'
  },
  {
    id: 'nw-11',
    ticker: '2330.TW',
    entity: '台積電',
    sentiment: 'bull',
    headline: 'CoWoS 先進封裝產能倍增，2 奈米試產良率優於市場預期。',
    time: '1小時前',
    source: '工商時報',
    summary: '全球 AI 與高效能運算客戶需求滿載，毛利率穩居高檔水準，法人持續上修目標價。',
    impact: '高'
  },
  {
    id: 'nw-12',
    ticker: '0700.HK',
    entity: '騰訊控股',
    sentiment: 'bull',
    headline: '遊戲業務流水穩健回升，影片號與 AI 廣告轉換率提升。',
    time: '4小時前',
    source: '南華早報',
    summary: '高毛利業務占比擴大搭配持續回購計畫，股東回報率與獲利能見度維持穩健。',
    impact: '中'
  },
  {
    id: 'nw-13',
    ticker: '688981.SS',
    entity: '中芯國際-A',
    sentiment: 'bull',
    headline: '成熟製程產能利用率回升，本土 IC 設計回流帶動營收成長。',
    time: '7小時前',
    source: '第一財經',
    summary: '消費電子與車用電源管理晶片訂單回溫，惟折舊攤提壓力仍影響短期毛利率彈性。',
    impact: '中'
  }
];

// ==========================================
// 6. 數值格式化工具
// ==========================================
function formatCellValue(stock, row) {
  const val = stock[row.key];
  if (val === undefined || val === null || val === '—' || val === '') {
    return '—';
  }
  switch (row.type) {
    case 'price':
      if (typeof val !== 'number') return val;
      if (stock.currency === 'KRW' || stock.currency === 'JPY') {
        return Math.round(val).toLocaleString();
      }
      return val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    case 'num':
      if (typeof val !== 'number') return val;
      return val.toFixed(2);
    case 'pct':
      if (typeof val !== 'number') return val;
      return `${val > 0 && row.key === 'revGrowth' ? '+' : ''}${val.toFixed(1)}%`;
    case 'rsi':
      if (typeof val !== 'number') return val;
      return val.toFixed(1);
    default:
      return String(val);
  }
}

// ==========================================
// 7. 主應用程式元件
// ==========================================
export default function App() {
  const [stocks, setStocks] = useState(INITIAL_STOCK_DB);
  const [groups, setGroups] = useState(INITIAL_GROUPS);
  const [activeGroupId, setActiveGroupId] = useState(INITIAL_GROUPS[0].id);

  // 是否顯示示意空白模式（預設為真實模擬數據，可一鍵切換成純「—」示意版）
  const [placeholderMode, setPlaceholderMode] = useState(false);

  // 群組新增/重新命名 Modal 狀態
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [renamingGroupId, setRenamingGroupId] = useState(null);
  const [renameValue, setRenameValue] = useState('');

  // 新增股票 Modal 狀態
  const [isAddStockModalOpen, setIsAddStockModalOpen] = useState(false);
  const [addModalTab, setAddModalTab] = useState('catalog'); // 'catalog' | 'custom'
  const [marketFilter, setMarketFilter] = useState('ALL');
  const [stockSearch, setStockSearch] = useState('');

  // 手動自訂股票表單
  const [customTicker, setCustomTicker] = useState('');
  const [customName, setCustomName] = useState('');
  const [customMarket, setCustomMarket] = useState('US');
  const [customPrice, setCustomPrice] = useState('');
  const [customPe, setCustomPe] = useState('');
  const [customEps, setCustomEps] = useState('');
  const [customMa5, setCustomMa5] = useState('');
  const [customMa10, setCustomMa10] = useState('');
  const [customMa20, setCustomMa20] = useState('');
  const [customMa50, setCustomMa50] = useState('');
  const [customMa200, setCustomMa200] = useState('');

  // 新聞區個股篩選
  const [newsTickerFilter, setNewsTickerFilter] = useState(null);

  const activeGroup = useMemo(
    () => groups.find((g) => g.id === activeGroupId) || groups[0],
    [groups, activeGroupId]
  );

  const activeStocks = useMemo(() => {
    if (!activeGroup) return [];
    return activeGroup.tickers.map((t) => stocks[t]).filter(Boolean);
  }, [activeGroup, stocks]);

  // 篩選目前群組相關新聞
  const groupNews = useMemo(() => {
    if (!activeGroup) return [];
    const set = new Set(activeGroup.tickers);
    return MOCK_NEWS.filter((n) => {
      if (!set.has(n.ticker)) return false;
      if (newsTickerFilter && n.ticker !== newsTickerFilter) return false;
      return true;
    });
  }, [activeGroup, newsTickerFilter]);

  // 搜尋股票資料庫
  const filteredCatalog = useMemo(() => {
    const q = stockSearch.trim().toLowerCase();
    return Object.values(stocks).filter((s) => {
      if (marketFilter !== 'ALL' && s.market !== marketFilter) return false;
      if (!q) return true;
      return (
        s.ticker.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        (MARKET_MAP[s.market]?.label || '').includes(q)
      );
    });
  }, [stocks, marketFilter, stockSearch]);

  // 群組操作
  const handleCreateGroup = (e) => {
    e.preventDefault();
    const trimmed = newGroupName.trim();
    if (!trimmed) return;
    const id = `grp-${Date.now()}`;
    setGroups((prev) => [...prev, { id, name: trimmed, tickers: [] }]);
    setActiveGroupId(id);
    setNewsTickerFilter(null);
    setNewGroupName('');
    setIsGroupModalOpen(false);
  };

  const handleRenameGroup = (id) => {
    const trimmed = renameValue.trim();
    if (trimmed) {
      setGroups((prev) => prev.map((g) => (g.id === id ? { ...g, name: trimmed } : g)));
    }
    setRenamingGroupId(null);
  };

  const handleDeleteGroup = (id) => {
    if (groups.length <= 1) return;
    const remaining = groups.filter((g) => g.id !== id);
    setGroups(remaining);
    if (activeGroupId === id) {
      setActiveGroupId(remaining[0].id);
      setNewsTickerFilter(null);
    }
  };

  // 股票操作
  const handleAddTicker = (ticker) => {
    if (!activeGroup || activeGroup.tickers.includes(ticker)) return;
    setGroups((prev) =>
      prev.map((g) =>
        g.id === activeGroupId ? { ...g, tickers: [...g.tickers, ticker] } : g
      )
    );
  };

  const handleRemoveTicker = (ticker) => {
    setGroups((prev) =>
      prev.map((g) =>
        g.id === activeGroupId
          ? { ...g, tickers: g.tickers.filter((t) => t !== ticker) }
          : g
      )
    );
    if (newsTickerFilter === ticker) setNewsTickerFilter(null);
  };

  const handleAddCustomStock = (e) => {
    e.preventDefault();
    const ticker = customTicker.trim().toUpperCase();
    const name = customName.trim();
    if (!ticker || !name) return;

    const currency = MARKET_MAP[customMarket]?.currency || 'USD';
    const parseOptNum = (v) => {
      if (v === '' || v === null || v === undefined) return '—';
      const n = parseFloat(v);
      return isNaN(n) ? '—' : n;
    };

    const priceNum = parseOptNum(customPrice);
    const peNum = parseOptNum(customPe);
    const epsNum = parseOptNum(customEps);

    setStocks((prev) => ({
      ...prev,
      [ticker]: {
        ticker,
        name,
        market: customMarket,
        currency,
        price: priceNum,
        pe: peNum,
        forwardPe: '—',
        eps: epsNum,
        estEps: '—',
        targetHigh: '—',
        targetLow: '—',
        targetAvg: '—',
        revGrowth: '—',
        grossMargin: '—',
        opMargin: '—',
        roe: '—',
        divYield: '—',
        high52w: '—',
        low52w: '—',
        rsi14: '—',
        ma5: parseOptNum(customMa5),
        ma10: parseOptNum(customMa10),
        ma20: parseOptNum(customMa20),
        ma50: parseOptNum(customMa50),
        ma200: parseOptNum(customMa200)
      }
    }));

    handleAddTicker(ticker);
    setCustomTicker('');
    setCustomName('');
    setCustomPrice('');
    setCustomPe('');
    setCustomEps('');
    setCustomMa5('');
    setCustomMa10('');
    setCustomMa20('');
    setCustomMa50('');
    setCustomMa200('');
    setIsAddStockModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#050608] text-zinc-100 font-sans selection:bg-blue-500/30">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* 頂部標題列 */}
        <header className="flex flex-wrap items-center justify-between gap-4 pb-2">
          <div className="flex items-center gap-3">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
              AI Stock Monitor
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setPlaceholderMode(!placeholderMode)}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border border-[#272b33] bg-[#111214] text-zinc-300 hover:border-zinc-500 transition-colors"
              title="切換真實範例數據與純示意空白佔位符（—）"
            >
              {placeholderMode ? (
                <>
                  <Database className="w-3.5 h-3.5 text-emerald-400" />
                  <span>顯示範例數據</span>
                </>
              ) : (
                <>
                  <RotateCcw className="w-3.5 h-3.5 text-zinc-400" />
                  <span>切換示意佔位</span>
                </>
              )}
            </button>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              介面規劃 / 多市場版
            </span>
          </div>
        </header>

        {/* 1. 我的股票群組區塊 */}
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-zinc-100">
              <LayoutGrid className="w-5 h-5 text-zinc-400" />
              <h2 className="text-base sm:text-lg font-semibold">我的股票群組</h2>
            </div>

            <button
              onClick={() => setIsGroupModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium bg-[#111214] border border-[#272b33] text-zinc-200 hover:border-zinc-500 hover:text-white transition-colors"
            >
              <Plus className="w-4 h-4" />
              新增群組
            </button>
          </div>

          {/* 群組切換膠囊列 */}
          <div className="flex flex-wrap items-center gap-2">
            {groups.map((grp) => {
              const isActive = grp.id === activeGroupId;
              const isRenaming = renamingGroupId === grp.id;

              if (isRenaming) {
                return (
                  <div
                    key={grp.id}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#15181e] border border-blue-500"
                  >
                    <input
                      type="text"
                      autoFocus
                      value={renameValue}
                      onChange={(e) => setRenameValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleRenameGroup(grp.id);
                        if (e.key === 'Escape') setRenamingGroupId(null);
                      }}
                      className="bg-transparent text-xs sm:text-sm text-white outline-none w-28 px-1"
                    />
                    <button
                      onClick={() => handleRenameGroup(grp.id)}
                      className="p-0.5 text-emerald-400 hover:text-emerald-300"
                      title="儲存名稱"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setRenamingGroupId(null)}
                      className="p-0.5 text-zinc-400 hover:text-white"
                      title="取消"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              }

              return (
                <div
                  key={grp.id}
                  className={`group inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium border transition-all cursor-pointer ${
                    isActive
                      ? 'bg-blue-500/15 border-blue-500/50 text-blue-400 shadow-[0_0_12px_rgba(59,130,246,0.15)]'
                      : 'bg-[#111214] border-[#262a33] text-zinc-300 hover:border-zinc-500 hover:text-white'
                  }`}
                  onClick={() => {
                    setActiveGroupId(grp.id);
                    setNewsTickerFilter(null);
                  }}
                >
                  <span>{grp.name}</span>
                  <span
                    className={`text-[11px] font-mono ${
                      isActive ? 'text-blue-400/70' : 'text-zinc-500'
                    }`}
                  >
                    {grp.tickers.length}
                  </span>
                  {isActive && (
                    <span className="inline-flex items-center gap-0.5 ml-1 pl-1.5 border-l border-blue-500/30">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setRenamingGroupId(grp.id);
                          setRenameValue(grp.name);
                        }}
                        className="p-0.5 text-blue-300/70 hover:text-white"
                        title="重新命名群組"
                      >
                        <Edit3 className="w-3 h-3" />
                      </button>
                      {groups.length > 1 && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteGroup(grp.id);
                          }}
                          className="p-0.5 text-rose-400/70 hover:text-rose-300"
                          title="刪除群組"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* 2. 主轉置比較矩陣表格 (列 = 指標, 欄 = 股票) */}
        <section className="rounded-2xl bg-[#0c0d10] border border-[#1f2328] overflow-hidden shadow-2xl">
          {/* 卡片標題列 */}
          <div className="px-5 sm:px-6 py-4 border-b border-[#1f2328] flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                {activeGroup?.name}群組
              </h2>
              <p className="text-xs text-zinc-500 mt-0.5">
                追蹤 <span className="font-mono text-zinc-300">{activeStocks.length}</span> 檔股票
              </p>
            </div>

            <button
              onClick={() => setIsAddStockModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 hover:bg-emerald-500/20 transition-colors"
            >
              <Plus className="w-4 h-4" />
              新增股票
            </button>
          </div>

          {/* 水平可捲動轉置表格 */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#1f2328] bg-[#111317]">
                  <th className="sticky left-0 z-20 bg-[#111317] text-left py-3.5 px-5 sm:px-6 font-semibold text-zinc-300 min-w-[160px] sm:min-w-[180px] border-r border-[#1f2328]">
                    指標
                  </th>
                  {activeStocks.length === 0 ? (
                    <th className="py-3.5 px-6 text-center text-zinc-500 font-normal">
                      尚未加入任何股票
                    </th>
                  ) : (
                    activeStocks.map((stock) => (
                      <th
                        key={stock.ticker}
                        className="group relative py-3.5 px-6 text-center font-bold text-white min-w-[130px] sm:min-w-[155px] font-mono tracking-wide border-r border-[#1f2328]/40 last:border-r-0"
                      >
                        <div className="inline-flex items-center justify-center gap-1.5">
                          <span>{stock.ticker}</span>
                          <button
                            onClick={() => handleRemoveTicker(stock.ticker)}
                            className="opacity-0 group-hover:opacity-100 p-0.5 rounded text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
                            title={`從群組移除 ${stock.ticker}`}
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </th>
                    ))
                  )}
                </tr>
              </thead>

              <tbody className="divide-y divide-[#181b20]">
                {INDICATOR_ROWS.map((row, rowIdx) => (
                  <tr
                    key={row.key}
                    className={`transition-colors hover:bg-[#15181e] ${
                      rowIdx % 2 === 0 ? 'bg-[#0c0d10]' : 'bg-[#0e1014]'
                    }`}
                  >
                    {/* 固定左側指標欄 */}
                    <td className="sticky left-0 z-10 py-2.5 px-5 sm:px-6 text-xs sm:text-sm font-medium text-zinc-400 bg-inherit border-r border-[#1f2328] whitespace-nowrap">
                      {row.label}
                    </td>

                    {activeStocks.length === 0 ? (
                      <td className="py-2.5 px-6 text-center text-zinc-600">—</td>
                    ) : (
                      activeStocks.map((stock) => {
                        if (placeholderMode) {
                          return (
                            <td
                              key={`${row.key}-${stock.ticker}`}
                              className="py-2.5 px-6 text-center text-zinc-600 font-mono border-r border-[#1f2328]/30 last:border-r-0"
                            >
                              —
                            </td>
                          );
                        }

                        const rawVal = stock[row.key];
                        const formatted = formatCellValue(stock, row);

                        // 市場欄位使用色彩標籤
                        if (row.type === 'market') {
                          const mInfo = MARKET_MAP[stock.market];
                          return (
                            <td
                              key={`${row.key}-${stock.ticker}`}
                              className="py-2.5 px-6 text-center border-r border-[#1f2328]/30 last:border-r-0"
                            >
                              {mInfo ? (
                                <span
                                  className={`inline-block text-[11px] font-medium px-2 py-0.5 rounded border ${mInfo.badgeClass}`}
                                >
                                  {mInfo.label}
                                </span>
                              ) : (
                                <span className="text-zinc-500">—</span>
                              )}
                            </td>
                          );
                        }

                        // 營收成長正負顏色與均線（MA5–MA200）雙色條件提示
                        const maKeys = ['ma5', 'ma10', 'ma20', 'ma50', 'ma200'];
                        const isMaRow = maKeys.includes(row.key);
                        const hasNumericPriceAndMa =
                          isMaRow &&
                          typeof stock.price === 'number' &&
                          typeof rawVal === 'number';
                        const isAboveMa = hasNumericPriceAndMa && stock.price > rawVal;
                        const isBelowMa = hasNumericPriceAndMa && stock.price < rawVal;

                        let valueColor = 'text-zinc-200';
                        let cellBg = '';
                        if (isAboveMa) {
                          valueColor = 'text-rose-400 font-semibold';
                          cellBg = 'bg-rose-500/10';
                        } else if (isBelowMa) {
                          valueColor = 'text-sky-400 font-semibold';
                          cellBg = 'bg-sky-500/10';
                        } else if (row.key === 'revGrowth' && typeof rawVal === 'number') {
                          valueColor = rawVal > 0 ? 'text-emerald-400' : rawVal < 0 ? 'text-rose-400' : 'text-zinc-300';
                        } else if (row.key === 'price') {
                          valueColor = 'text-white font-semibold';
                        } else if (row.key === 'name') {
                          valueColor = 'text-zinc-100 font-medium';
                        } else if (row.key === 'rsi14' && typeof rawVal === 'number') {
                          if (rawVal >= 70) valueColor = 'text-rose-400';
                          else if (rawVal <= 30) valueColor = 'text-emerald-400';
                        } else if (formatted === '—') {
                          valueColor = 'text-zinc-600';
                        }

                        return (
                          <td
                            key={`${row.key}-${stock.ticker}`}
                            className={`py-2.5 px-6 text-center whitespace-nowrap border-r border-[#1f2328]/30 last:border-r-0 ${
                              row.type === 'text' ? 'text-xs sm:text-sm' : 'font-mono tabular-nums text-xs sm:text-sm'
                            } ${valueColor} ${cellBg}`}
                          >
                            {isAboveMa ? (
                              <span
                                className="inline-flex items-center justify-center gap-1.5"
                                title={`現價 (${stock.price}) 高於 ${row.label} (${rawVal})`}
                              >
                                <span className="w-1.5 h-1.5 rounded-full bg-rose-400 shadow-[0_0_6px_rgba(251,113,133,0.8)]" />
                                <span>{formatted}</span>
                              </span>
                            ) : isBelowMa ? (
                              <span
                                className="inline-flex items-center justify-center gap-1.5"
                                title={`現價 (${stock.price}) 低於 ${row.label} (${rawVal})`}
                              >
                                <span className="w-1.5 h-1.5 rounded-full bg-sky-400 shadow-[0_0_6px_rgba(56,189,248,0.8)]" />
                                <span>{formatted}</span>
                              </span>
                            ) : (
                              formatted
                            )}
                          </td>
                        );
                      })
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 表格底部提示與圖例 */}
          <div className="px-5 sm:px-6 py-3 border-t border-[#1f2328] bg-[#0a0b0d] flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
            <span>示意介面，數據尚未連接即時報價服務（可於右上角切換或自訂數據）。</span>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-rose-400 bg-rose-500/10 border border-rose-500/20 px-2.5 py-1 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-400 shadow-[0_0_6px_rgba(251,113,133,0.8)]" />
                紅色數值代表現價高於該 MA
              </span>
              <span className="inline-flex items-center gap-1.5 text-sky-400 bg-sky-500/10 border border-sky-500/20 px-2.5 py-1 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-sky-400 shadow-[0_0_6px_rgba(56,189,248,0.8)]" />
                藍色數值代表現價低於該 MA
              </span>
            </div>
          </div>
        </section>

        {/* 3. 群組最新新聞區塊 */}
        <section className="rounded-2xl bg-[#0c0d10] border border-[#1f2328] p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-white">群組最新新聞</h2>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/15 text-blue-400 border border-blue-500/30">
              <Sparkles className="w-3.5 h-3.5" />
              AI 新聞整理
            </span>
          </div>

          {/* 依個股快速篩選標籤 */}
          {activeStocks.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                onClick={() => setNewsTickerFilter(null)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                  newsTickerFilter === null
                    ? 'bg-zinc-200 text-black border-zinc-200'
                    : 'bg-[#14171c] text-zinc-400 border-[#262a33] hover:text-white'
                }`}
              >
                全部個股
              </button>
              {activeStocks.map((s) => (
                <button
                  key={s.ticker}
                  onClick={() => setNewsTickerFilter(newsTickerFilter === s.ticker ? null : s.ticker)}
                  className={`px-2.5 py-1 rounded-md text-xs font-mono border transition-colors ${
                    newsTickerFilter === s.ticker
                      ? 'bg-blue-600 text-white border-blue-500'
                      : 'bg-[#14171c] text-zinc-400 border-[#262a33] hover:text-white'
                  }`}
                >
                  {s.ticker}
                </button>
              ))}
            </div>
          )}

          {/* 新聞卡片列表 */}
          <div className="space-y-3 pt-1">
            {groupNews.length === 0 ? (
              <div className="py-10 text-center text-sm text-zinc-500 border border-dashed border-[#22262e] rounded-xl">
                目前群組內尚無對應的新聞摘要，您可以新增更多股票或切換其他群組檢視。
              </div>
            ) : (
              groupNews.map((item) => {
                const isBull = item.sentiment === 'bull';
                return (
                  <article
                    key={item.id}
                    className="rounded-xl bg-[#111317] border border-[#1f2328] p-4 sm:p-5 hover:border-zinc-700 transition-colors space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-sm sm:text-base font-bold text-white tracking-wide">
                        {item.ticker} <span className="text-zinc-600 font-normal mx-1">|</span> {item.entity}
                      </h3>
                    </div>

                    <div>
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                          isBull
                            ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                            : 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                        }`}
                      >
                        {isBull ? '利多待確認' : '利空待確認'}
                      </span>
                    </div>

                    <p className="text-sm text-zinc-200 leading-relaxed">
                      {item.headline}
                    </p>

                    <div className="text-xs text-zinc-500 flex flex-wrap items-center gap-x-2 gap-y-1 pt-0.5">
                      <span>{item.time}</span>
                      <span className="text-zinc-700">|</span>
                      <span>{item.source}</span>
                      <span className="text-zinc-700">|</span>
                      <span className="text-zinc-400">AI 摘要：{item.summary}</span>
                      <span className="text-zinc-700">|</span>
                      <span>
                        影響程度：
                        <span className={item.impact === '高' ? 'text-amber-400 font-medium' : 'text-zinc-300'}>
                          {item.impact}
                        </span>
                      </span>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </section>
      </div>

      {/* 新增群組 Modal */}
      {isGroupModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-[#111214] border border-[#272b33] shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#1f2328] flex items-center justify-between">
              <h3 className="font-bold text-white">新增股票群組</h3>
              <button
                onClick={() => setIsGroupModalOpen(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateGroup} className="p-5 space-y-4">
              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">群組名稱</label>
                <input
                  type="text"
                  autoFocus
                  required
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  placeholder="例如：AI 伺服器、高股息、日本商社..."
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#08090a] border border-[#272b33] text-sm text-white placeholder-zinc-600 focus:border-blue-500 outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsGroupModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-sm text-zinc-400 hover:text-white border border-[#272b33]"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-sm font-semibold bg-blue-600 hover:bg-blue-500 text-white"
                >
                  建立群組
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 多市場新增股票 Modal */}
      {isAddStockModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
          <div className="w-full max-w-2xl rounded-2xl bg-[#111214] border border-[#272b33] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="px-5 py-4 border-b border-[#1f2328] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-emerald-400" />
                <div>
                  <h3 className="font-bold text-white text-base">
                    新增股票至「{activeGroup?.name}」
                  </h3>
                  <p className="text-xs text-zinc-500">支援台股、美股、日股、韓股、港股、中股</p>
                </div>
              </div>
              <button
                onClick={() => setIsAddStockModalOpen(false)}
                className="text-zinc-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 切換：從市場清單加入 vs 手動自訂 */}
            <div className="px-5 pt-3 border-b border-[#1f2328] flex items-center gap-4 text-sm">
              <button
                onClick={() => setAddModalTab('catalog')}
                className={`pb-2.5 font-medium border-b-2 transition-colors ${
                  addModalTab === 'catalog'
                    ? 'border-emerald-400 text-emerald-400'
                    : 'border-transparent text-zinc-400 hover:text-zinc-200'
                }`}
              >
                多市場精選清單
              </button>
              <button
                onClick={() => setAddModalTab('custom')}
                className={`pb-2.5 font-medium border-b-2 transition-colors ${
                  addModalTab === 'custom'
                    ? 'border-emerald-400 text-emerald-400'
                    : 'border-transparent text-zinc-400 hover:text-zinc-200'
                }`}
              >
                手動自訂新增股票
              </button>
            </div>

            {addModalTab === 'catalog' ? (
              <div className="p-5 space-y-4 overflow-y-auto flex-1">
                {/* 市場篩選膠囊 */}
                <div className="flex flex-wrap gap-1.5">
                  {MARKETS.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => setMarketFilter(m.id)}
                      className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                        marketFilter === m.id
                          ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                          : 'bg-[#0a0b0d] border-[#262a33] text-zinc-400 hover:text-white'
                      }`}
                    >
                      {m.label}
                      {m.id !== 'ALL' && <span className="ml-1 opacity-60 font-mono">{m.id}</span>}
                    </button>
                  ))}
                </div>

                {/* 搜尋欄 */}
                <div className="relative">
                  <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={stockSearch}
                    onChange={(e) => setStockSearch(e.target.value)}
                    placeholder="搜尋代號或名稱（例如：2330、NVDA、8035、000660、0700、600519）"
                    className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#08090a] border border-[#272b33] text-sm text-white placeholder-zinc-600 focus:border-emerald-500 outline-none"
                  />
                </div>

                {/* 股票列表 */}
                <div className="divide-y divide-[#1f2328] border border-[#1f2328] rounded-xl overflow-hidden bg-[#0a0b0d]">
                  {filteredCatalog.length === 0 ? (
                    <div className="py-8 text-center text-sm text-zinc-500">
                      找不到符合條件的股票，可切換至「手動自訂新增股票」直接加入。
                    </div>
                  ) : (
                    filteredCatalog.map((s) => {
                      const alreadyIn = activeGroup?.tickers.includes(s.ticker);
                      const mInfo = MARKET_MAP[s.market];
                      return (
                        <div
                          key={s.ticker}
                          className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#14171c] transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border shrink-0 ${mInfo?.badgeClass}`}
                            >
                              {mInfo?.label}
                            </span>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-mono font-bold text-sm text-white">{s.ticker}</span>
                                <span className="text-sm text-zinc-300 truncate">{s.name}</span>
                              </div>
                              <div className="text-[11px] text-zinc-500 font-mono">
                                現價 {s.price} {s.currency} · PE {s.pe}
                              </div>
                            </div>
                          </div>

                          <button
                            disabled={alreadyIn}
                            onClick={() => handleAddTicker(s.ticker)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition-colors ${
                              alreadyIn
                                ? 'bg-[#1a1d24] text-zinc-500 cursor-not-allowed'
                                : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                            }`}
                          >
                            {alreadyIn ? '已在群組' : '加入'}
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            ) : (
              <form onSubmit={handleAddCustomStock} className="p-5 space-y-4 overflow-y-auto flex-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1.5">市場 *</label>
                    <select
                      value={customMarket}
                      onChange={(e) => setCustomMarket(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-lg bg-[#08090a] border border-[#272b33] text-sm text-white focus:border-emerald-500 outline-none"
                    >
                      {MARKETS.filter((m) => m.id !== 'ALL').map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.label} ({m.currency})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-zinc-400 mb-1.5">股票代號 *</label>
                    <input
                      type="text"
                      required
                      value={customTicker}
                      onChange={(e) => setCustomTicker(e.target.value)}
                      placeholder="例：TSM / 2382.TW / 9984.T"
                      className="w-full px-3 py-2.5 rounded-lg bg-[#08090a] border border-[#272b33] text-sm text-white font-mono placeholder-zinc-600 focus:border-emerald-500 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-zinc-400 mb-1.5">公司名稱 *</label>
                  <input
                    type="text"
                    required
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="例：台積電 ADR / 廣達 / 軟銀集團"
                    className="w-full px-3 py-2.5 rounded-lg bg-[#08090a] border border-[#272b33] text-sm text-white placeholder-zinc-600 focus:border-emerald-500 outline-none"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1.5">現價 (選填)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={customPrice}
                      onChange={(e) => setCustomPrice(e.target.value)}
                      placeholder="—"
                      className="w-full px-3 py-2 rounded-lg bg-[#08090a] border border-[#272b33] text-sm text-white font-mono placeholder-zinc-600 focus:border-emerald-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1.5">PE (選填)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={customPe}
                      onChange={(e) => setCustomPe(e.target.value)}
                      placeholder="—"
                      className="w-full px-3 py-2 rounded-lg bg-[#08090a] border border-[#272b33] text-sm text-white font-mono placeholder-zinc-600 focus:border-emerald-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1.5">EPS (選填)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={customEps}
                      onChange={(e) => setCustomEps(e.target.value)}
                      placeholder="—"
                      className="w-full px-3 py-2 rounded-lg bg-[#08090a] border border-[#272b33] text-sm text-white font-mono placeholder-zinc-600 focus:border-emerald-500 outline-none"
                    />
                  </div>
                </div>

                {/* 均線數值 (選填，方便測試現價低於 MA 的藍色提示效果) */}
                <div className="pt-1">
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs text-zinc-400">均線數值 MA (選填)</label>
                    <span className="text-[11px] text-sky-400/90">現價低於 MA 時將以藍色標示</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                    <div>
                      <label className="block text-[11px] text-zinc-500 mb-1">MA5</label>
                      <input
                        type="number"
                        step="0.01"
                        value={customMa5}
                        onChange={(e) => setCustomMa5(e.target.value)}
                        placeholder="—"
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#08090a] border border-[#272b33] text-xs text-white font-mono placeholder-zinc-600 focus:border-sky-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-zinc-500 mb-1">MA10</label>
                      <input
                        type="number"
                        step="0.01"
                        value={customMa10}
                        onChange={(e) => setCustomMa10(e.target.value)}
                        placeholder="—"
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#08090a] border border-[#272b33] text-xs text-white font-mono placeholder-zinc-600 focus:border-sky-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-zinc-500 mb-1">MA20</label>
                      <input
                        type="number"
                        step="0.01"
                        value={customMa20}
                        onChange={(e) => setCustomMa20(e.target.value)}
                        placeholder="—"
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#08090a] border border-[#272b33] text-xs text-white font-mono placeholder-zinc-600 focus:border-sky-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-zinc-500 mb-1">MA50</label>
                      <input
                        type="number"
                        step="0.01"
                        value={customMa50}
                        onChange={(e) => setCustomMa50(e.target.value)}
                        placeholder="—"
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#08090a] border border-[#272b33] text-xs text-white font-mono placeholder-zinc-600 focus:border-sky-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-zinc-500 mb-1">MA200</label>
                      <input
                        type="number"
                        step="0.01"
                        value={customMa200}
                        onChange={(e) => setCustomMa200(e.target.value)}
                        placeholder="—"
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#08090a] border border-[#272b33] text-xs text-white font-mono placeholder-zinc-600 focus:border-sky-500 outline-none"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors mt-2"
                >
                  建立並加入「{activeGroup?.name}」
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}