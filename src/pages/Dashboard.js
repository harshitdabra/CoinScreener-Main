import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getMarkets } from "../lib/api";
import { useLoad, useWatchlist } from "../lib/hooks";
import { SCREENS } from "../lib/screens";
import Choice from "../parts/Choice";
import CoinTable from "../parts/CoinTable";
import MarketMap from "../parts/MarketMap";
import Status from "../parts/Status";

export default function Dashboard() {
  const { data, error, retry } = useLoad(getMarkets, []);
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const [view, setView] = useState("table");
  const [watchlist, star] = useWatchlist();
  const screen = SCREENS[params.get("screen")] ? params.get("screen") : "all";
  const text = search.trim().toLowerCase();
  const coins = (data || [])
    .filter(SCREENS[screen].test)
    .filter((c) => c.name.toLowerCase().includes(text) || c.symbol.toLowerCase().includes(text));

  return (
    <>
      <h1>Screener</h1>
      <div className="filters">
        <input type="search" aria-label="Search coins" placeholder="Search by name or symbol" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select aria-label="Screen" value={screen} onChange={(e) => setParams(e.target.value === "all" ? {} : { screen: e.target.value }, { replace: true })}>
          {Object.entries(SCREENS).map(([key, { label }]) => <option key={key} value={key}>{label}</option>)}
        </select>
        <Choice label="View" options={[["table", "Table"], ["map", "Map"]]} value={view} onChange={setView} />
        {data && <p className="note" aria-live="polite">{coins.length} {coins.length === 1 ? "coin" : "coins"}</p>}
      </div>
      {!data ? (
        <Status error={error} retry={retry}>Loading coins</Status>
      ) : coins.length === 0 ? (
        <div className="status">
          <p>No coin in the top 100 matches this right now.</p>
          <button className="button" onClick={() => { setSearch(""); setParams({}); }}>Show all coins</button>
        </div>
      ) : view === "map" ? (
        <MarketMap coins={coins} />
      ) : (
        <CoinTable coins={coins} watchlist={watchlist} onStar={star} />
      )}
    </>
  );
}
