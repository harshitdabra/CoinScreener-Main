const day = (c) => c.price_change_percentage_24h ?? 0;
const week = (c) => c.price_change_percentage_7d_in_currency ?? 0;

// Stablecoins and tokenized funds barely move, so two screens skip them
const isStable = (c) => {
  const prices = c.sparkline_in_7d?.price || [];
  return prices.length > 1 && Math.max(...prices) / Math.min(...prices) < 1.015;
};

export const SCREENS = {
  all: { label: "All 100", test: () => true },
  rising: { label: "Up 5% or more today", test: (c) => day(c) >= 5 },
  falling: { label: "Down 5% or more today", test: (c) => day(c) <= -5 },
  week: { label: "Up 10% or more this week", test: (c) => week(c) >= 10 },
  high: { label: "Within 20% of record high", test: (c) => !isStable(c) && c.ath_change_percentage >= -20 },
  busy: { label: "Trading over 10% of its value a day", test: (c) => !isStable(c) && c.total_volume / c.market_cap > 0.1 },
};
