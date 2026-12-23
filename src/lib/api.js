const BASE = "https://api.coingecko.com/api/v3";
const MAX_AGE = 2 * 60 * 1000;

// The free API allows only a few calls a minute, so answers are kept for two minutes
const cache = new Map();

function get(path) {
  const hit = cache.get(path);
  if (hit && Date.now() - hit.at < MAX_AGE) return hit.promise;
  const promise = fetch(BASE + path).then((res) => {
    if (res.ok) return res.json();
    throw new Error(
      res.status === 404
        ? "This coin was not found."
        : "The free price source is busy. Wait a minute, then try again."
    );
  });
  promise.catch(() => cache.delete(path));
  cache.set(path, { at: Date.now(), promise });
  return promise;
}

const MARKETS = "/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1&sparkline=true&price_change_percentage=24h,7d";

export const getMarkets = () => get(MARKETS);
export const getWatched = (ids) => get(`${MARKETS}&ids=${ids.map(encodeURIComponent).join(",")}`);
export const getHistory = (id, days) => get(`/coins/${encodeURIComponent(id)}/market_chart?vs_currency=usd&days=${days}`);
export const getCoin = (id) =>
  get(`/coins/${encodeURIComponent(id)}?localization=false&tickers=false&community_data=false&developer_data=false`);
