import React from "react";
import { Link } from "react-router-dom";
import { money, percent } from "../lib/format";
import { useWidth } from "../lib/hooks";
import { treemap } from "../lib/treemap";

const FULL = 6; // a move of 6% or more gets the full colour

export default function MarketMap({ coins }) {
  const [ref, width] = useWidth();
  const height = width < 700 ? 520 : 560;
  const tiles = width ? treemap(coins.filter((c) => c.market_cap > 0).map((c) => ({ ...c, value: c.market_cap })), width, height) : [];

  return (
    <>
      <div className="map" ref={ref} style={{ height }}>
        {tiles.map((t) => {
          const move = t.price_change_percentage_24h ?? 0;
          const strength = Math.round(Math.min(1, Math.abs(move) / FULL) * 100);
          const size = Math.max(11, Math.min(44, Math.sqrt(t.w * t.h) / 5));
          const symbol = t.symbol.toUpperCase();
          const fits = t.w > symbol.length * size * 0.72 + 8 && t.h > size * 1.4 + 4;
          return (
            <Link
              key={t.id}
              to={`/coin/${t.id}`}
              className="tile"
              title={`${t.name}: ${percent(move)} today, ${money(t.market_cap)}`}
              aria-label={`${t.name}, ${percent(move)} today`}
              style={{
                left: t.x,
                top: t.y,
                width: Math.max(1, t.w - 2),
                height: Math.max(1, t.h - 2),
                background: `color-mix(in oklab, var(--map-${move < 0 ? "down" : "up"}) ${strength}%, var(--map-flat))`,
              }}
            >
              {fits && <b style={{ fontSize: size }}>{symbol}</b>}
              {fits && t.h > size * 2.4 + 10 && t.w > 48 && <span style={{ fontSize: Math.max(11, size * 0.5) }}>{percent(move)}</span>}
            </Link>
          );
        })}
      </div>
      <p className="map-key">
        <span>Down {FULL}% or more</span><i /><span>Up {FULL}% or more</span>
        <span className="grow">Tile size shows market cap</span>
      </p>
    </>
  );
}
