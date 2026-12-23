export const price = (n) =>
  n == null
    ? "n/a"
    : "$" + n.toLocaleString("en-US", Math.abs(n) >= 1 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { maximumSignificantDigits: 4 });

export const money = (n) => {
  if (!n) return "n/a";
  const [size, unit] = [[1e12, "T"], [1e9, "B"], [1e6, "M"], [1e3, "K"]].find(([s]) => n >= s) || [1, ""];
  return `$${(n / size).toFixed(2)}${unit}`;
};

export const percent = (n, digits = 2) => {
  if (n == null) return "n/a";
  const shown = Math.abs(n).toFixed(digits);
  const sign = Number(shown) === 0 ? "" : n > 0 ? "+" : "\u2212"; // no sign on a move that rounds to zero
  return `${sign}${shown}%`;
};

export const direction = (n) => (n > 0 ? "up" : n < 0 ? "down" : "");

export const date = (t, options = { day: "numeric", month: "short", year: "numeric" }) =>
  new Date(t).toLocaleDateString("en-GB", options);
