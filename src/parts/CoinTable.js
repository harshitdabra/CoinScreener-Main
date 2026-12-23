import React, { useState } from "react";
import { Link } from "react-router-dom";
import { direction, money, percent, price } from "../lib/format";
import Star from "./Star";

const COLUMNS = [
  ["market_cap_rank", "Coin", ""],
  ["current_price", "Price", "num"],
  ["price_change_percentage_24h", "24 hours", "num"],
  ["price_change_percentage_7d_in_currency", "7 days", "num wide"],
  ["market_cap", "Market cap", "num wide"],
  ["total_volume", "Volume, 24 hours", "num wide"],
];

function Spark({ values }) {
  if (!values || values.length < 2) return null;
  const few = values.filter((_, i) => i % 4 === 0 || i === values.length - 1);
  const lo = Math.min(...few);
  const span = Math.max(...few) - lo || 1;
  const points = few.map((v, i) => `${((i / (few.length - 1)) * 116 + 2).toFixed(1)},${(30 - ((v - lo) / span) * 26).toFixed(1)}`);
  return (
    <svg className={`spark ${direction(few[few.length - 1] - few[0])}`} viewBox="0 0 120 32" aria-hidden="true">
      <polyline points={points.join(" ")} />
    </svg>
  );
}

export default function CoinTable({ coins, watchlist, onStar }) {
  const [sort, setSort] = useState({ key: "market_cap_rank", down: false });
  const rows = [...coins].sort((a, b) => ((a[sort.key] ?? -Infinity) - (b[sort.key] ?? -Infinity)) * (sort.down ? -1 : 1));

  return (
    <table className="coins">
      <thead>
        <tr>
          <th><span className="hidden">Watchlist</span></th>
          {COLUMNS.map(([key, label, cls]) => (
            <th key={key} className={cls} aria-sort={sort.key === key ? (sort.down ? "descending" : "ascending") : undefined}>
              <button onClick={() => setSort({ key, down: sort.key === key ? !sort.down : key !== "market_cap_rank" })}>{label}</button>
            </th>
          ))}
          <th className="num wide">Last 7 days</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((c) => (
          <tr key={c.id}>
            <td><Star on={watchlist.includes(c.id)} name={c.name} onClick={() => onStar(c.id)} /></td>
            <td>
              <Link className="coin" to={`/coin/${c.id}`}>
                <img src={c.image} alt="" width="28" height="28" loading="lazy" />
                <span><b>{c.name}</b> <small>{c.symbol.toUpperCase()}</small></span>
              </Link>
            </td>
            <td className="num">{price(c.current_price)}</td>
            <td className={`num ${direction(c.price_change_percentage_24h)}`}>{percent(c.price_change_percentage_24h)}</td>
            <td className={`num wide ${direction(c.price_change_percentage_7d_in_currency)}`}>{percent(c.price_change_percentage_7d_in_currency)}</td>
            <td className="num wide">{money(c.market_cap)}</td>
            <td className="num wide">{money(c.total_volume)}</td>
            <td className="num wide"><Spark values={c.sparkline_in_7d?.price} /></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
