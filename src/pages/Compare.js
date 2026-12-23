import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getHistory, getMarkets } from "../lib/api";
import { direction, money, percent, price } from "../lib/format";
import { useLoad } from "../lib/hooks";
import Choice from "../parts/Choice";
import LineChart from "../parts/LineChart";
import Status from "../parts/Status";
import { MEASURES, PERIODS } from "./Coin";

// Coins differ hugely in price, so both start at 0% and share one axis
const fromStart = (points) => points.map(([t, v]) => [t, (v / points[0][1] - 1) * 100]);

const ROWS = [
  ["Price", (c) => price(c.current_price)],
  ["24 hours", (c) => percent(c.price_change_percentage_24h), "price_change_percentage_24h"],
  ["7 days", (c) => percent(c.price_change_percentage_7d_in_currency), "price_change_percentage_7d_in_currency"],
  ["Market cap", (c) => money(c.market_cap)],
  ["Volume, 24 hours", (c) => money(c.total_volume)],
  ["Below record high", (c) => percent(c.ath_change_percentage, 1), "ath_change_percentage"],
];

export default function Compare() {
  const [params, setParams] = useSearchParams();
  const ids = [params.get("a") || "bitcoin", params.get("b") || "ethereum"];
  const [days, setDays] = useState(30);
  const [measure, setMeasure] = useState("prices");
  const markets = useLoad(getMarkets, []);
  const history = useLoad(() => Promise.all(ids.map((id) => getHistory(id, days))).then((h) => ({ key: ids.join(), h })), [...ids, days]);

  if (!markets.data) return <><h1>Compare</h1><Status error={markets.error} retry={markets.retry}>Loading coins</Status></>;

  const coins = ids.map((id) => markets.data.find((c) => c.id === id));
  const name = (i) => coins[i]?.name || ids[i];
  const ready = history.data?.key === ids.join();
  const isVolume = measure === "total_volumes";
  const series = ready ? history.data.h.map((h, i) => ({ name: name(i), points: isVolume ? h[measure] : fromStart(h[measure]) })) : [];
  const pick = (i, id) => setParams(i ? { a: ids[0], b: id } : { a: id, b: ids[1] }, { replace: true });

  return (
    <>
      <h1>Compare</h1>
      <div className="pair">
        {[0, 1].map((i) => (
          <label key={i} className={`s${i}`}>
            <span>{i ? "Second coin" : "First coin"}</span>
            <select value={ids[i]} onChange={(e) => pick(i, e.target.value)}>
              {!coins[i] && <option value={ids[i]}>{ids[i]}</option>}
              {markets.data.filter((c) => c.id !== ids[1 - i]).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
        ))}
      </div>
      <div className="controls">
        <Choice label="Measure" options={MEASURES} value={measure} onChange={setMeasure} />
        <Choice label="Period" options={PERIODS} value={days} onChange={setDays} />
      </div>
      {ready ? (
        <>
          <p className="legend">
            {series.map((s, i) => (
              <span key={i} className={`s${i}`}>{s.name}{!isVolume && <b> {percent(s.points[s.points.length - 1][1], 1)}</b>}</span>
            ))}
            <span className="note">{isVolume ? "Traded in dollars" : `Change since the start of the ${PERIODS.find(([d]) => d === days)[1]}`}</span>
          </p>
          <LineChart series={series} zero={!isVolume} format={isVolume ? money : (v) => percent(v, 1)} label={`${name(0)} and ${name(1)}`} />
        </>
      ) : (
        <Status error={history.error} retry={history.retry}>Loading the chart</Status>
      )}
      {coins[0] && coins[1] && (
        <table className="versus">
          <thead><tr><th><span className="hidden">Measure</span></th>{coins.map((c) => <th key={c.id} className="num">{c.name}</th>)}</tr></thead>
          <tbody>
            {ROWS.map(([label, show, key]) => (
              <tr key={label}><th scope="row">{label}</th>{coins.map((c) => <td key={c.id} className={`num ${key ? direction(c[key]) : ""}`}>{show(c)}</td>)}</tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
