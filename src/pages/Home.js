import React from "react";
import { Link } from "react-router-dom";
import { getMarkets } from "../lib/api";
import { useLoad } from "../lib/hooks";
import { SCREENS } from "../lib/screens";
import MarketMap from "../parts/MarketMap";
import Status from "../parts/Status";

export default function Home() {
  const { data, error, retry } = useLoad(getMarkets, []);
  return (
    <>
      <div className="hero">
        <h1>Which of the top 100 coins should you look at today?</h1>
        <ul className="screens">
          {Object.entries(SCREENS).filter(([key]) => key !== "all").map(([key, { label, test }]) => (
            <li key={key}>
              <Link to={`/dashboard?screen=${key}`}><span>{label}</span><b>{data ? data.filter(test).length : ""}</b></Link>
            </li>
          ))}
        </ul>
      </div>
      <h2>The market right now</h2>
      <p className="note">Pick a tile to open that coin.</p>
      {data ? <MarketMap coins={data.slice(0, 50)} /> : <Status error={error} retry={retry}>Loading the market</Status>}
    </>
  );
}
