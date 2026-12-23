const day = (c) => c.price_change_percentage_24h ?? 0;
const week = (c) => c.price_change_percentage_7d_in_currency ?? 0;

// Dollar-pegged coins always sit near their high and trade heavily, so two screens skip them
const isStable = (c) => Math.abs(c.current_price - 1) < 0.03 && Math.abs(week(c)) < 0.5;

export const SCREENS = {
  all: { label: "All 100", test: () => true },
  rising: { label: "Up 5% or more today", test: (c) => day(c) >= 5 },
  falling: { label: "Down 5% or more today", test: (c) => day(c) <= -5 },
  week: { label: "Up 10% or more this week", test: (c) => week(c) >= 10 },
  high: { label: "Within 20% of record high", test: (c) => !isStable(c) && c.ath_change_percentage >= -20 },
  busy: { label: "Trading over 10% of its value a day", test: (c) => !isStable(c) && c.total_volume / c.market_cap > 0.1 },
};
