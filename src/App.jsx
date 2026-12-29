import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  LayoutGrid,
  Plus,
  X,
  Search,
  Edit3,
  Trash2,
  Check,
  Database,
  Globe,
  RotateCcw,
  ChevronRight,
  ChevronDown,
  RefreshCw,
  Radio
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
// 2. 完整指標定義（嚴格依照圖片順序）
//    支援 expandable 群組：預設只顯示最新，點開顯示前一季~前五季與預估下一季
// ==========================================
const INDICATOR_ROWS = [
  { key: 'ticker', label: '股票代號', type: 'ticker' },
  { key: 'name', label: '公司名稱', type: 'text' },
  { key: 'marketCurrency', label: '市場/幣別', type: 'marketCurrency' },
  { key: 'price', label: '現價', type: 'price' },

  // 可展開財務指標群組：PE
  {
    key: 'pe', label: 'PE(最新)', type: 'num', group: 'pe', isParent: true,
    children: [
      { key: 'pe_q1', label: 'PE(前一季)', type: 'num' },
      { key: 'pe_q2', label: 'PE(前二季)', type: 'num' },
      { key: 'pe_q3', label: 'PE(前三季)', type: 'num' },
      { key: 'pe_q4', label: 'PE(前四季)', type: 'num' },
      { key: 'pe_q5', label: 'PE(前五季)', type: 'num' },
      { key: 'pe_est', label: 'PE(預估下一季)', type: 'num', isEst: true }
    ]
  },

  // 可展開財務指標群組：Forward PE
  {
    key: 'forwardPe', label: 'Forward PE(最新)', type: 'num', group: 'forwardPe', isParent: true,
    children: [
      { key: 'forwardPe_q1', label: 'Forward PE(前一季)', type: 'num' },
      { key: 'forwardPe_q2', label: 'Forward PE(前二季)', type: 'num' },
      { key: 'forwardPe_q3', label: 'Forward PE(前三季)', type: 'num' },
      { key: 'forwardPe_q4', label: 'Forward PE(前四季)', type: 'num' },
      { key: 'forwardPe_q5', label: 'Forward PE(前五季)', type: 'num' },
      { key: 'forwardPe_est', label: 'Forward PE(預估下一季)', type: 'num', isEst: true }
    ]
  },

  // 可展開財務指標群組：EPS
  {
    key: 'eps', label: 'EPS(最新)', type: 'num', group: 'eps', isParent: true,
    children: [
      { key: 'eps_q1', label: 'EPS(前一季)', type: 'num' },
      { key: 'eps_q2', label: 'EPS(前二季)', type: 'num' },
      { key: 'eps_q3', label: 'EPS(前三季)', type: 'num' },
      { key: 'eps_q4', label: 'EPS(前四季)', type: 'num' },
      { key: 'eps_q5', label: 'EPS(前五季)', type: 'num' },
      { key: 'eps_est', label: 'EPS(預估下一季)', type: 'num', isEst: true }
    ]
  },

  // 可展開財務指標群組：營收
  {
    key: 'revenue', label: '營收(最新)', type: 'text', group: 'revenue', isParent: true,
    children: [
      { key: 'revenue_q1', label: '營收(前一季)', type: 'text' },
      { key: 'revenue_q2', label: '營收(前二季)', type: 'text' },
      { key: 'revenue_q3', label: '營收(前三季)', type: 'text' },
      { key: 'revenue_q4', label: '營收(前四季)', type: 'text' },
      { key: 'revenue_q5', label: '營收(前五季)', type: 'text' },
      { key: 'revenue_est', label: '營收(預估下一季)', type: 'text', isEst: true }
    ]
  },

  // 可展開財務指標群組：淨利潤
  {
    key: 'netIncome', label: '淨利潤(最新)', type: 'text', group: 'netIncome', isParent: true,
    children: [
      { key: 'netIncome_q1', label: '淨利潤(前一季)', type: 'text' },
      { key: 'netIncome_q2', label: '淨利潤(前二季)', type: 'text' },
      { key: 'netIncome_q3', label: '淨利潤(前三季)', type: 'text' },
      { key: 'netIncome_q4', label: '淨利潤(前四季)', type: 'text' },
      { key: 'netIncome_q5', label: '淨利潤(前五季)', type: 'text' },
      { key: 'netIncome_est', label: '淨利潤(預估下一季)', type: 'text', isEst: true }
    ]
  },

  // 可展開財務指標群組：毛利率
  {
    key: 'grossMargin', label: '毛利率(最新)', type: 'pct', group: 'grossMargin', isParent: true,
    children: [
      { key: 'grossMargin_q1', label: '毛利率(前一季)', type: 'pct' },
      { key: 'grossMargin_q2', label: '毛利率(前二季)', type: 'pct' },
      { key: 'grossMargin_q3', label: '毛利率(前三季)', type: 'pct' },
      { key: 'grossMargin_q4', label: '毛利率(前四季)', type: 'pct' },
      { key: 'grossMargin_q5', label: '毛利率(前五季)', type: 'pct' },
      { key: 'grossMargin_est', label: '毛利率(預估下一季)', type: 'pct', isEst: true }
    ]
  },

  // 可展開財務指標群組：營業利益率
  {
    key: 'opMargin', label: '營業利益率(最新)', type: 'pct', group: 'opMargin', isParent: true,
    children: [
      { key: 'opMargin_q1', label: '營業利益率(前一季)', type: 'pct' },
      { key: 'opMargin_q2', label: '營業利益率(前二季)', type: 'pct' },
      { key: 'opMargin_q3', label: '營業利益率(前三季)', type: 'pct' },
      { key: 'opMargin_q4', label: '營業利益率(前四季)', type: 'pct' },
      { key: 'opMargin_q5', label: '營業利益率(前五季)', type: 'pct' },
      { key: 'opMargin_est', label: '營業利益率(預估下一季)', type: 'pct', isEst: true }
    ]
  },

  { key: 'roe', label: 'ROE', type: 'pct' },
  { key: 'divYield', label: '殖利率', type: 'pct' },
  { key: 'high52w', label: '52週高', type: 'price' },
  { key: 'low52w', label: '52週低', type: 'price' },
  { key: 'rsi14', label: 'RSI(14)', type: 'rsi' },
  { key: 'ma5', label: 'MA5', type: 'price' },
  { key: 'ma10', label: 'MA10', type: 'price' },
  { key: 'ma20', label: 'MA20', type: 'price' },
  { key: 'ma50', label: 'MA50', type: 'price' },
  { key: 'ma200', label: 'MA200', type: 'price' },

  // 可展開目標價群組：預設只顯示平均，點開顯示最高、最低與各外資券商
  {
    key: 'targetAvg', label: '法人目標價(平均)', type: 'price', group: 'targetPrice', isParent: true,
    children: [
      { key: 'targetHigh', label: '法人目標價(最高)', type: 'price' },
      { key: 'targetLow', label: '法人目標價(最低)', type: 'price' },
      { key: 'tp_gs', label: '目標價(Goldman Sachs)', type: 'price' },
      { key: 'tp_ms', label: '目標價(Morgan Stanley)', type: 'price' },
      { key: 'tp_bernstein', label: '目標價(Bernstein)', type: 'price' },
      { key: 'tp_jpm', label: '目標價(JPMorgan)', type: 'price' },
      { key: 'tp_ubs', label: '目標價(UBS)', type: 'price' },
      { key: 'tp_bofa', label: '目標價(BofA)', type: 'price' },
      { key: 'tp_jefferies', label: '目標價(Jefferies)', type: 'price' },
      { key: 'tp_nomura', label: '目標價(Nomura)', type: 'price' }
    ]
  }
];

// 輔助函式：為每檔股票自動補齊季度與外資目標價示意數據（避免全部顯示 —）
function enrichStockData(base) {
  const s = { ...base };
  const isNum = (v) => typeof v === 'number';
  const cur = s.currency || 'USD';

  // PE 季度推算
  if (isNum(s.pe)) {
    s.pe_q1 = s.pe_q1 ?? Number((s.pe * 0.96).toFixed(2));
    s.pe_q2 = s.pe_q2 ?? Number((s.pe * 0.93).toFixed(2));
    s.pe_q3 = s.pe_q3 ?? Number((s.pe * 1.02).toFixed(2));
    s.pe_q4 = s.pe_q4 ?? Number((s.pe * 0.90).toFixed(2));
    s.pe_q5 = s.pe_q5 ?? Number((s.pe * 0.88).toFixed(2));
    s.pe_est = s.pe_est ?? Number((s.pe * 0.94).toFixed(2));
  }

  // Forward PE 季度推算
  if (isNum(s.forwardPe)) {
    s.forwardPe_q1 = s.forwardPe_q1 ?? Number((s.forwardPe * 0.97).toFixed(2));
    s.forwardPe_q2 = s.forwardPe_q2 ?? Number((s.forwardPe * 0.95).toFixed(2));
    s.forwardPe_q3 = s.forwardPe_q3 ?? Number((s.forwardPe * 1.01).toFixed(2));
    s.forwardPe_q4 = s.forwardPe_q4 ?? Number((s.forwardPe * 0.92).toFixed(2));
    s.forwardPe_q5 = s.forwardPe_q5 ?? Number((s.forwardPe * 0.89).toFixed(2));
    s.forwardPe_est = s.forwardPe_est ?? Number((s.forwardPe * 0.95).toFixed(2));
  }

  // EPS 季度推算
  if (isNum(s.eps)) {
    s.eps_q1 = s.eps_q1 ?? Number((s.eps * 0.92).toFixed(2));
    s.eps_q2 = s.eps_q2 ?? Number((s.eps * 0.85).toFixed(2));
    s.eps_q3 = s.eps_q3 ?? Number((s.eps * 0.79).toFixed(2));
    s.eps_q4 = s.eps_q4 ?? Number((s.eps * 0.72).toFixed(2));
    s.eps_q5 = s.eps_q5 ?? Number((s.eps * 0.68).toFixed(2));
    s.eps_est = s.eps_est ?? (isNum(s.estEps) ? Number((s.estEps / 4).toFixed(2)) : Number((s.eps * 1.08).toFixed(2)));
  }

  // 營收與淨利潤（若無自訂則提供示意格式）
  if (!s.revenue) {
    const unit = cur === 'USD' ? 'B' : cur === 'TWD' ? '億' : cur === 'JPY' ? '億' : cur === 'KRW' ? '兆' : '億';
    const baseRev = cur === 'USD' ? 8.4 : cur === 'TWD' ? 215 : cur === 'JPY' ? 420 : cur === 'KRW' ? 14.2 : 120;
    s.revenue = `${baseRev.toFixed(1)}${unit}`;
    s.revenue_q1 = `${(baseRev * 0.95).toFixed(1)}${unit}`;
    s.revenue_q2 = `${(baseRev * 0.91).toFixed(1)}${unit}`;
    s.revenue_q3 = `${(baseRev * 0.88).toFixed(1)}${unit}`;
    s.revenue_q4 = `${(baseRev * 0.84).toFixed(1)}${unit}`;
    s.revenue_q5 = `${(baseRev * 0.80).toFixed(1)}${unit}`;
    s.revenue_est = `${(baseRev * 1.06).toFixed(1)}${unit}`;
  }
  if (!s.netIncome) {
    const unit = cur === 'USD' ? 'B' : cur === 'TWD' ? '億' : cur === 'JPY' ? '億' : cur === 'KRW' ? '兆' : '億';
    const baseNi = cur === 'USD' ? 2.1 : cur === 'TWD' ? 58 : cur === 'JPY' ? 95 : cur === 'KRW' ? 3.8 : 34;
    s.netIncome = `${baseNi.toFixed(1)}${unit}`;
    s.netIncome_q1 = `${(baseNi * 0.93).toFixed(1)}${unit}`;
    s.netIncome_q2 = `${(baseNi * 0.87).toFixed(1)}${unit}`;
    s.netIncome_q3 = `${(baseNi * 0.81).toFixed(1)}${unit}`;
    s.netIncome_q4 = `${(baseNi * 0.77).toFixed(1)}${unit}`;
    s.netIncome_q5 = `${(baseNi * 0.72).toFixed(1)}${unit}`;
    s.netIncome_est = `${(baseNi * 1.09).toFixed(1)}${unit}`;
  }

  // 毛利率季度推算
  if (isNum(s.grossMargin)) {
    s.grossMargin_q1 = s.grossMargin_q1 ?? Number((s.grossMargin - 0.6).toFixed(1));
    s.grossMargin_q2 = s.grossMargin_q2 ?? Number((s.grossMargin - 1.1).toFixed(1));
    s.grossMargin_q3 = s.grossMargin_q3 ?? Number((s.grossMargin - 1.8).toFixed(1));
    s.grossMargin_q4 = s.grossMargin_q4 ?? Number((s.grossMargin - 2.3).toFixed(1));
    s.grossMargin_q5 = s.grossMargin_q5 ?? Number((s.grossMargin - 2.9).toFixed(1));
    s.grossMargin_est = s.grossMargin_est ?? Number((s.grossMargin + 0.8).toFixed(1));
  }

  // 營業利益率季度推算
  if (isNum(s.opMargin)) {
    s.opMargin_q1 = s.opMargin_q1 ?? Number((s.opMargin - 0.5).toFixed(1));
    s.opMargin_q2 = s.opMargin_q2 ?? Number((s.opMargin - 1.0).toFixed(1));
    s.opMargin_q3 = s.opMargin_q3 ?? Number((s.opMargin - 1.4).toFixed(1));
    s.opMargin_q4 = s.opMargin_q4 ?? Number((s.opMargin - 2.0).toFixed(1));
    s.opMargin_q5 = s.opMargin_q5 ?? Number((s.opMargin - 2.5).toFixed(1));
    s.opMargin_est = s.opMargin_est ?? Number((s.opMargin + 0.7).toFixed(1));
  }

  // 外資目標價示意推算
  if (isNum(s.targetAvg)) {
    const avg = s.targetAvg;
    const roundP = (val) => (cur === 'KRW' || cur === 'JPY' ? Math.round(val) : Number(val.toFixed(2)));
    s.tp_gs = s.tp_gs ?? roundP(avg * 1.08);
    s.tp_ms = s.tp_ms ?? roundP(avg * 1.03);
    s.tp_bernstein = s.tp_bernstein ?? roundP(avg * 0.98);
    s.tp_jpm = s.tp_jpm ?? roundP(avg * 1.05);
    s.tp_ubs = s.tp_ubs ?? roundP(avg * 0.96);
    s.tp_bofa = s.tp_bofa ?? roundP(avg * 1.04);
    s.tp_jefferies = s.tp_jefferies ?? roundP(avg * 1.10);
    s.tp_nomura = s.tp_nomura ?? roundP(avg * 0.94);

    // 依據現價與目標價的空間，自動補齊法人綜合評級與各外資評級示意
    if (isNum(s.price)) {
      const getRating = (target) => {
        if (!isNum(target)) return null;
        const upside = (target - s.price) / s.price;
        if (upside >= 0.20) return '強力買進';
        if (upside >= 0.08) return '買進';
        if (upside >= -0.05) return '中立';
        return '賣出';
      };
      const getBrokerRating = (target) => {
        if (!isNum(target)) return null;
        const upside = (target - s.price) / s.price;
        if (upside >= 0.15) return 'Overweight';
        if (upside >= 0.05) return 'Buy';
        if (upside >= -0.05) return 'Neutral';
        return 'Underweight';
      };

      s.ratingAvg = s.ratingAvg ?? getRating(s.targetAvg);
      s.rating_tp_gs = s.rating_tp_gs ?? getBrokerRating(s.tp_gs);
      s.rating_tp_ms = s.rating_tp_ms ?? getBrokerRating(s.tp_ms);
      s.rating_tp_bernstein = s.rating_tp_bernstein ?? getBrokerRating(s.tp_bernstein);
      s.rating_tp_jpm = s.rating_tp_jpm ?? getBrokerRating(s.tp_jpm);
      s.rating_tp_ubs = s.rating_tp_ubs ?? getBrokerRating(s.tp_ubs);
      s.rating_tp_bofa = s.rating_tp_bofa ?? getBrokerRating(s.tp_bofa);
      s.rating_tp_jefferies = s.rating_tp_jefferies ?? getBrokerRating(s.tp_jefferies);
      s.rating_tp_nomura = s.rating_tp_nomura ?? getBrokerRating(s.tp_nomura);
    }
  }

  return s;
}

// ==========================================
// 3. 內建六大市場股票資料庫（台/美/日/韓/港/中）
// ==========================================
const RAW_STOCK_DB = {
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

const INITIAL_STOCK_DB = Object.fromEntries(
  Object.entries(RAW_STOCK_DB).map(([k, v]) => [k, enrichStockData(v)])
);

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
// 5. 數值格式化工具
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
// 6. 主應用程式元件
// ==========================================
export default function App() {
  const [stocks, setStocks] = useState(INITIAL_STOCK_DB);
  const [groups, setGroups] = useState(INITIAL_GROUPS);
  const [activeGroupId, setActiveGroupId] = useState(INITIAL_GROUPS[0].id);

  // 即時報價更新狀態
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [liveTickersCount, setLiveTickersCount] = useState(0);

  // 是否顯示示意空白模式
  const [placeholderMode, setPlaceholderMode] = useState(false);
  // 展開/收合的財務指標與目標價群組（預設全部收合，只顯示最新／平均）
  const [expandedGroups, setExpandedGroups] = useState({
    pe: false,
    forwardPe: false,
    eps: false,
    revenue: false,
    netIncome: false,
    grossMargin: false,
    opMargin: false,
    targetPrice: false
  });

  const toggleGroupExpand = (groupKey) => {
    setExpandedGroups((prev) => ({
      ...prev,
      [groupKey]: !prev[groupKey]
    }));
  };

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

  const activeGroup = useMemo(
    () => groups.find((g) => g.id === activeGroupId) || groups[0],
    [groups, activeGroupId]
  );

  const activeStocks = useMemo(() => {
    if (!activeGroup) return [];
    return activeGroup.tickers.map((t) => stocks[t]).filter(Boolean);
  }, [activeGroup, stocks]);

  // 透過公開 CORS 代理抓取 Yahoo Finance 最新報價（支援台／美／日／韓／港／中）
  const fetchLiveQuotes = useCallback(async () => {
    if (!activeGroup || activeGroup.tickers.length === 0) return;
    setIsUpdating(true);
    let successCount = 0;

    try {
      const updates = await Promise.all(
        activeGroup.tickers.map(async (ticker) => {
          const targetUrl = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
            ticker
          )}?interval=1d&range=1d`;
          const proxyUrls = [
            `https://api.allorigins.win/raw?url=${encodeURIComponent(targetUrl)}`,
            `https://corsproxy.io/?${encodeURIComponent(targetUrl)}`
          ];

          for (const url of proxyUrls) {
            try {
              const res = await fetch(url, { cache: 'no-store' });
              if (!res.ok) continue;
              const data = await res.json();
              const meta = data?.chart?.result?.[0]?.meta;
              const livePrice = meta?.regularMarketPrice;
              if (typeof livePrice === 'number' && !Number.isNaN(livePrice)) {
                return {
                  ticker,
                  price: livePrice,
                  high52w: meta?.fiftyTwoWeekHigh,
                  low52w: meta?.fiftyTwoWeekLow
                };
              }
            } catch {
              // 單一代理失敗時自動切換下一個代理
            }
          }
          return null;
        })
      );

      const validUpdates = updates.filter(Boolean);
      successCount = validUpdates.length;

      if (validUpdates.length > 0) {
        setStocks((prev) => {
          const next = { ...prev };
          validUpdates.forEach((u) => {
            if (!next[u.ticker]) return;
            const cur = next[u.ticker].currency || 'USD';
            const roundedPrice =
              cur === 'KRW' || cur === 'JPY'
                ? Math.round(u.price)
                : Number(u.price.toFixed(2));
            next[u.ticker] = {
              ...next[u.ticker],
              price: roundedPrice,
              high52w:
                typeof u.high52w === 'number'
                  ? Number(u.high52w.toFixed(2))
                  : next[u.ticker].high52w,
              low52w:
                typeof u.low52w === 'number'
                  ? Number(u.low52w.toFixed(2))
                  : next[u.ticker].low52w
            };
          });
          return next;
        });
      }

      setLiveTickersCount(successCount);
      setLastUpdated(new Date());
    } finally {
      setIsUpdating(false);
    }
  }, [activeGroup]);

  // 切換群組或開啟頁面時自動抓取一次，並可每 15 秒輪詢更新
  useEffect(() => {
    fetchLiveQuotes();
    if (!autoRefresh) return;
    const timer = setInterval(fetchLiveQuotes, 15000);
    return () => clearInterval(timer);
  }, [fetchLiveQuotes, autoRefresh]);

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
      [ticker]: enrichStockData({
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
      })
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
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/25">
              <Radio className={`w-3 h-3 ${autoRefresh ? 'animate-pulse' : 'opacity-40'}`} />
              {autoRefresh ? '即時自動更新 (15秒)' : '已暫停自動更新'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {lastUpdated && (
              <span className="text-[11px] text-zinc-500 font-mono">
                更新：{lastUpdated.toLocaleTimeString('zh-TW', { hour12: false })}
                {liveTickersCount > 0 ? ` (${liveTickersCount}檔)` : ''}
              </span>
            )}

            <button
              onClick={fetchLiveQuotes}
              disabled={isUpdating}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 disabled:opacity-50 transition-colors"
              title="立即抓取最新報價"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isUpdating ? 'animate-spin' : ''}`} />
              <span>{isUpdating ? '更新中...' : '立即更新'}</span>
            </button>

            <button
              onClick={() => setAutoRefresh((prev) => !prev)}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                autoRefresh
                  ? 'border-blue-500/40 bg-blue-500/15 text-blue-400'
                  : 'border-[#272b33] bg-[#111214] text-zinc-400 hover:text-white'
              }`}
            >
              <span>{autoRefresh ? '自動更新：開' : '自動更新：關'}</span>
            </button>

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

        {/* 2. 股票監控表格區塊 */}
        <section className="rounded-2xl border border-[#1f2328] bg-[#0c0d10] overflow-hidden shadow-xl">
          <div className="px-5 sm:px-6 py-4 border-b border-[#1f2328] bg-[#111317] flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white">
                {activeGroup?.name}
              </h3>
              <p className="text-xs text-zinc-500 mt-0.5">
                共 {activeStocks.length} 檔股票
              </p>
            </div>

            <button
              onClick={() => setIsAddStockModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors"
            >
              <Plus className="w-4 h-4" />
              新增股票
            </button>
          </div>

          {/* 水平與垂直可捲動轉置表格（往下滾動時凍結表頭與前 4 列基本資訊至「現價」） */}
          <div className="overflow-auto max-h-[72vh] relative">
            <table className="w-full border-collapse text-sm">
              <thead className="sticky top-0 z-30">
                <tr className="border-b border-[#1f2328] bg-[#111317]">
                  <th className="sticky left-0 top-0 z-40 bg-[#111317] text-left py-3 px-5 sm:px-6 font-semibold text-zinc-300 min-w-[190px] sm:min-w-[220px] border-r border-[#1f2328]">
                    指標項目
                  </th>
                  {activeStocks.length === 0 ? (
                    <th className="py-3 px-6 text-center text-zinc-500 font-normal">
                      尚未加入任何股票
                    </th>
                  ) : (
                    activeStocks.map((stock, idx) => (
                      <th
                        key={stock.ticker}
                        className="group relative sticky top-0 z-30 bg-[#111317] py-3 px-6 text-center font-bold text-zinc-300 min-w-[135px] sm:min-w-[155px] font-mono tracking-wide border-r border-[#1f2328]/40 last:border-r-0"
                      >
                        <div className="inline-flex items-center justify-center gap-1.5">
                          <span>{idx + 1}</span>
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
                {INDICATOR_ROWS.map((row, rowIdx) => {
                  const isExpanded = row.isParent && expandedGroups[row.group];
                  const rowsToRender = [row, ...(isExpanded ? row.children : [])];

                  return rowsToRender.map((r, subIdx) => {
                    const isChild = subIdx > 0;
                    const isParent = r.isParent;

                    // 凍結前 4 列（股票代號、公司名稱、市場/幣別、現價）的 sticky top 偏移量
                    const stickyTopMap = {
                      ticker: '44px',
                      name: '85px',
                      marketCurrency: '126px',
                      price: '167px'
                    };
                    const isFrozenRow = !isChild && Boolean(stickyTopMap[r.key]);
                    const frozenTopStyle = isFrozenRow ? { top: stickyTopMap[r.key] } : undefined;

                    return (
                      <tr
                        key={r.key}
                        onClick={isParent ? () => toggleGroupExpand(r.group) : undefined}
                        className={`transition-colors ${
                          isParent ? 'cursor-pointer hover:bg-[#191d24]' : 'hover:bg-[#15181e]'
                        } ${
                          isFrozenRow
                            ? 'bg-[#0e1014]'
                            : isChild
                              ? 'bg-[#090b0e]'
                              : rowIdx % 2 === 0
                                ? 'bg-[#0c0d10]'
                                : 'bg-[#0e1014]'
                        } ${r.key === 'price' ? 'border-b-2 border-[#2a303b]' : ''}`}
                      >
                        {/* 固定左側指標欄 */}
                        <td
                          style={frozenTopStyle}
                          className={`sticky left-0 py-2.5 px-5 sm:px-6 text-xs sm:text-sm font-medium bg-inherit border-r border-[#1f2328] whitespace-nowrap ${
                            isFrozenRow ? 'z-30 shadow-[0_2px_6px_rgba(0,0,0,0.45)]' : 'z-10'
                          } ${
                            isChild
                              ? 'pl-10 text-zinc-400/90'
                              : isParent
                                ? 'text-zinc-100'
                                : r.key === 'price'
                                  ? 'text-white font-semibold'
                                  : 'text-zinc-400'
                          }`}
                        >
                          {isParent ? (
                            <div className="inline-flex items-center gap-1.5 select-none">
                              {isExpanded ? (
                                <ChevronDown className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                              ) : (
                                <ChevronRight className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                              )}
                              <span>{r.label}</span>
                            </div>
                          ) : (
                            <span className={r.isEst ? 'text-amber-300/90' : ''}>{r.label}</span>
                          )}
                        </td>

                        {activeStocks.length === 0 ? (
                          <td className="py-2.5 px-6 text-center text-zinc-600">—</td>
                        ) : (
                          activeStocks.map((stock) => {
                            if (placeholderMode) {
                              return (
                                <td
                                  key={`${r.key}-${stock.ticker}`}
                                  style={frozenTopStyle}
                                  className={`py-2.5 px-6 text-center text-zinc-600 font-mono border-r border-[#1f2328]/30 last:border-r-0 ${
                                    isFrozenRow ? 'sticky z-20 bg-[#0e1014]' : ''
                                  }`}
                                >
                                  —
                                </td>
                              );
                            }

                            const rawVal = stock[r.key];
                            const formatted = formatCellValue(stock, r);

                            // 股票代號欄
                            if (r.type === 'ticker') {
                              return (
                                <td
                                  key={`${r.key}-${stock.ticker}`}
                                  style={frozenTopStyle}
                                  className="sticky z-20 bg-[#0e1014] py-2.5 px-6 text-center font-mono font-bold text-white border-r border-[#1f2328]/30 last:border-r-0"
                                >
                                  {stock.ticker}
                                </td>
                              );
                            }

                            // 市場/幣別合併欄位
                            if (r.type === 'marketCurrency') {
                              const mInfo = MARKET_MAP[stock.market];
                              return (
                                <td
                                  key={`${r.key}-${stock.ticker}`}
                                  style={frozenTopStyle}
                                  className="sticky z-20 bg-[#0e1014] py-2.5 px-6 text-center border-r border-[#1f2328]/30 last:border-r-0"
                                >
                                  <div className="inline-flex items-center gap-1.5">
                                    {mInfo && (
                                      <span
                                        className={`inline-block text-[11px] font-medium px-2 py-0.5 rounded border ${mInfo.badgeClass}`}
                                      >
                                        {mInfo.label}
                                      </span>
                                    )}
                                    <span className="text-xs font-mono text-zinc-300">{stock.currency}</span>
                                  </div>
                                </td>
                              );
                            }

                            // 均線（MA5–MA200）與目標價（法人/外資）紅藍雙色條件提示
                            const maKeys = ['ma5', 'ma10', 'ma20', 'ma50', 'ma200'];
                            const tpKeys = [
                              'targetHigh', 'targetLow', 'targetAvg',
                              'tp_gs', 'tp_ms', 'tp_bernstein', 'tp_jpm',
                              'tp_ubs', 'tp_bofa', 'tp_jefferies', 'tp_nomura'
                            ];
                            const isCompareRow = maKeys.includes(r.key) || tpKeys.includes(r.key);
                            const hasNumericCompare =
                              isCompareRow &&
                              typeof stock.price === 'number' &&
                              typeof rawVal === 'number';
                            const isAboveRef = hasNumericCompare && stock.price > rawVal;
                            const isBelowRef = hasNumericCompare && stock.price < rawVal;

                            let valueColor = isChild ? 'text-zinc-300' : 'text-zinc-200';
                            let cellBg = isFrozenRow ? 'bg-[#0e1014]' : '';
                            if (isAboveRef) {
                              valueColor = 'text-rose-400 font-semibold';
                              cellBg = 'bg-rose-500/10';
                            } else if (isBelowRef) {
                              valueColor = 'text-sky-400 font-semibold';
                              cellBg = 'bg-sky-500/10';
                            } else if (r.key === 'price') {
                              valueColor = 'text-white font-semibold';
                            } else if (r.key === 'name') {
                              valueColor = 'text-zinc-100 font-medium';
                            } else if (r.isEst) {
                              valueColor = 'text-amber-300/90';
                            } else if (r.key === 'rsi14' && typeof rawVal === 'number') {
                              if (rawVal >= 70) valueColor = 'text-rose-400';
                              else if (rawVal <= 30) valueColor = 'text-emerald-400';
                            } else if (formatted === '—') {
                              valueColor = 'text-zinc-600';
                            }

                            // 目標價對應的法人評級小標籤
                            const ratingText =
                              r.key === 'targetAvg'
                                ? stock.ratingAvg
                                : r.key.startsWith('tp_')
                                  ? stock[`rating_${r.key}`]
                                  : null;

                            const getRatingBadgeClass = (text) => {
                              if (!text) return '';
                              if (text === '強力買進' || text === 'Overweight' || text === '買進' || text === 'Buy') {
                                return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
                              }
                              if (text === '中立' || text === 'Neutral') {
                                return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
                              }
                              return 'bg-rose-500/15 text-rose-400 border-rose-500/30';
                            };

                            return (
                              <td
                                key={`${r.key}-${stock.ticker}`}
                                style={frozenTopStyle}
                                className={`py-2.5 px-6 text-center whitespace-nowrap border-r border-[#1f2328]/30 last:border-r-0 ${
                                  isFrozenRow ? 'sticky z-20 shadow-[0_2px_6px_rgba(0,0,0,0.45)]' : ''
                                } ${
                                  r.type === 'text' ? 'text-xs sm:text-sm' : 'font-mono tabular-nums text-xs sm:text-sm'
                                } ${valueColor} ${cellBg}`}
                              >
                                <div className="inline-flex items-center justify-center gap-1.5">
                                  {isAboveRef ? (
                                    <span
                                      className="inline-flex items-center justify-center gap-1.5"
                                      title={`現價 (${stock.price}) 高於 ${r.label} (${rawVal})`}
                                    >
                                      <span className="w-1.5 h-1.5 rounded-full bg-rose-400 shadow-[0_0_6px_rgba(251,113,133,0.8)]" />
                                      <span>{formatted}</span>
                                    </span>
                                  ) : isBelowRef ? (
                                    <span
                                      className="inline-flex items-center justify-center gap-1.5"
                                      title={`現價 (${stock.price}) 低於 ${r.label} (${rawVal})`}
                                    >
                                      <span className="w-1.5 h-1.5 rounded-full bg-sky-400 shadow-[0_0_6px_rgba(56,189,248,0.8)]" />
                                      <span>{formatted}</span>
                                    </span>
                                  ) : (
                                    <span>{formatted}</span>
                                  )}

                                  {ratingText && (
                                    <span
                                      className={`text-[10px] font-sans font-semibold px-1.5 py-0.5 rounded border leading-none ${getRatingBadgeClass(ratingText)}`}
                                    >
                                      {ratingText}
                                    </span>
                                  )}
                                </div>
                              </td>
                            );
                          })
                        )}
                      </tr>
                    );
                  });
                })}
              </tbody>
            </table>
          </div>

          {/* 表格底部提示與圖例 */}
          <div className="px-5 sm:px-6 py-3 border-t border-[#1f2328] bg-[#0a0b0d] flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
            <span>點擊「PE、Forward PE、EPS、營收、淨利潤、毛利率、營業利益率、法人目標價(平均)」列可展開細項數據。</span>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-rose-400 bg-rose-500/10 border border-rose-500/20 px-2.5 py-1 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-400 shadow-[0_0_6px_rgba(251,113,133,0.8)]" />
                紅色數值代表現價高於該 MA / 目標價
              </span>
              <span className="inline-flex items-center gap-1.5 text-sky-400 bg-sky-500/10 border border-sky-500/20 px-2.5 py-1 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-sky-400 shadow-[0_0_6px_rgba(56,189,248,0.8)]" />
                藍色數值代表現價低於該 MA / 目標價
              </span>
            </div>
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