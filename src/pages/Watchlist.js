import React, { useState } from "react";
import { Link } from "react-router-dom";
import { getWatched } from "../lib/api";
import { useLoad, useWatchlist } from "../lib/hooks";
import CoinTable from "../parts/CoinTable";
import Status from "../parts/Status";

export default function Watchlist() {
  const [watchlist, star] = useWatchlist();
  // Fetched once: a coin you unstar stays on screen until you leave, so a slip is easy to undo
  const [first] = useState(watchlist);
  const { data, error, retry } = useLoad(() => (first.length ? getWatched(first) : Promise.resolve([])), [first]);

  return (
    <>
      <h1>Watchlist</h1>
      {first.length === 0 ? (
        <div className="status">
          <p>Press the star next to a coin and it will show up here.</p>
          <Link className="button" to="/dashboard">Open the screener</Link>
        </div>
      ) : data ? (
        <CoinTable coins={data} watchlist={watchlist} onStar={star} />
      ) : (
        <Status error={error} retry={retry}>Loading your coins</Status>
      )}
    </>
  );
}
