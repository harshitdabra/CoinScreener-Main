import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getCoin, getHistory } from "../lib/api";
import { date, direction, money, percent, price } from "../lib/format";
import { useLoad, useWatchlist } from "../lib/hooks";
import Choice from "../parts/Choice";
import LineChart from "../parts/LineChart";
import Star from "../parts/Star";
import Status from "../parts/Status";

export const PERIODS = [[1, "1 day"], [7, "7 days"], [30, "30 days"], [90, "90 days"], [365, "1 year"]];
export const MEASURES = [["prices", "Price"], ["market_caps", "Market cap"], ["total_volumes", "Volume"]];

// CoinGecko descriptions contain HTML; only the text is used
function paragraphs(html) {
  const text = new DOMParser().parseFromString(html, "text/html").body.textContent;
  return text.split(/\n+/).map((p) => p.trim()).filter(Boolean);
}

function About({ coin }) {
  const [open, setOpen] = useState(false);
  const parts = paragraphs(coin.description?.en || "");
  if (!parts.length) return null;
  return (
    <section className="about">
      <h2>About {coin.name}</h2>
      {(open ? parts : parts.slice(0, 1)).map((p) => <p key={p}>{p}</p>)}
      {parts.length > 1 && <button className="button" onClick={() => setOpen(!open)}>{open ? "Show less" : "Read more"}</button>}
    </section>
  );
}

function History({ coin }) {
  const [days, setDays] = useState(30);
  const [measure, setMeasure] = useState("prices");
  const { data, error, retry } = useLoad(() => getHistory(coin.id, days), [coin.id, days]);
  const points = data?.[measure];
  const move = points?.length > 1 ? (points[points.length - 1][1] / points[0][1] - 1) * 100 : null;
  const period = PERIODS.find(([d]) => d === days)[1];

  return (
    <section>
      <div className="controls">
        <Choice label="Measure" options={MEASURES} value={measure} onChange={setMeasure} />
        <Choice label="Period" options={PERIODS} value={days} onChange={setDays} />
      </div>
      {points?.length > 1 ? (
        <>
          <p className="note">{MEASURES.find(([m]) => m === measure)[1]} <b className={direction(move)}>{percent(move)}</b> over {period}</p>
          <LineChart series={[{ name: coin.name, points }]} format={measure === "prices" ? price : money} label={`${coin.name} over ${period}`} />
        </>
      ) : (
        <Status error={error} retry={retry}>Loading the chart</Status>
      )}
    </section>
  );
}

export default function Coin() {
  const { id } = useParams();
  const { data: coin, error, retry } = useLoad(() => getCoin(id), [id]);
  const [watchlist, star] = useWatchlist();
  if (!coin || coin.id !== id) return <Status error={error} retry={retry}>Loading the coin</Status>;

  const m = coin.market_data;
  const facts = [
    ["Market cap", money(m.market_cap.usd)],
    ["Rank", coin.market_cap_rank ?? "n/a"],
    ["Volume, 24 hours", money(m.total_volume.usd)],
    ["24-hour range", `${price(Math.min(m.low_24h.usd, m.current_price.usd))} to ${price(Math.max(m.high_24h.usd, m.current_price.usd))}`],
    ["Record high", `${price(m.ath.usd)}, ${date(m.ath_date.usd)}`],
    ["Below record", percent(m.ath_change_percentage.usd, 1)],
  ];
  return (
    <>
      <div className="coin-head">
        <img src={coin.image.large} alt="" width="56" height="56" />
        <h1>{coin.name} <small>{coin.symbol.toUpperCase()}</small></h1>
        <Star on={watchlist.includes(coin.id)} name={coin.name} onClick={() => star(coin.id)} />
        <p className="now">{price(m.current_price.usd)} <span className={direction(m.price_change_percentage_24h)}>{percent(m.price_change_percentage_24h)} today</span></p>
      </div>
      <div className="coin-body">
        <History coin={coin} />
        <dl className="facts">
          {facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          <Link className="button" to={`/compare?a=${coin.id}&b=${coin.id === "bitcoin" ? "ethereum" : "bitcoin"}`}>Compare with {coin.id === "bitcoin" ? "Ethereum" : "Bitcoin"}</Link>
        </dl>
      </div>
      <About coin={coin} />
    </>
  );
}
