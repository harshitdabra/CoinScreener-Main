const BASE = "https://api.coingecko.com/api/v3";
const MAX_AGE = 2 * 60 * 1000;

// The free API allows only a few calls a minute, so answers are kept for two minutes,
// across page reloads too. If a refresh fails, the last saved answer is used.
const cache = new Map();

function readSaved(path) {
  try {
    return JSON.parse(sessionStorage.getItem(path));
  } catch {
    return null;
  }
}

function save(path, data) {
  try {
    sessionStorage.setItem(path, JSON.stringify({ at: Date.now(), data }));
  } catch {
    // Storage is full or blocked; the page still works without it
  }
}

async function load(path) {
  const saved = readSaved(path);
  if (saved && Date.now() - saved.at < MAX_AGE) return saved.data;
  const res = await fetch(BASE + path).catch(() => null); // rate-limit replies can surface as network errors
  if (res?.ok) {
    const data = await res.json();
    save(path, data);
    return data;
  }
  if (res?.status === 404) throw new Error("This coin was not found.");
  if (saved) return saved.data;
  throw new Error("The free price source is busy. Wait a minute, then try again.");
}

function get(path) {
  const hit = cache.get(path);
  if (hit && Date.now() - hit.at < MAX_AGE) return hit.promise;
  const promise = load(path);
  promise.catch(() => cache.delete(path));
  cache.set(path, { at: Date.now(), promise });
  return promise;
}

const MARKETS = "/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1&sparkline=true&price_change_percentage=24h,7d";

export const getMarkets = () => get(MARKETS);
export const getWatched = (ids) => get(`${MARKETS}&ids=${ids.map(encodeURIComponent).join(",")}`);
// 7, 30 and 90 days share one hourly request, so switching between them costs no extra call
export async function getHistory(id, days) {
  const span = days > 1 && days < 90 ? 90 : days;
  const data = await get(`/coins/${encodeURIComponent(id)}/market_chart?vs_currency=usd&days=${span}`);
  if (span === days) return data;
  const since = (points) => points.filter(([time]) => time >= points[points.length - 1][0] - days * 864e5);
  return { prices: since(data.prices), market_caps: since(data.market_caps), total_volumes: since(data.total_volumes) };
}
export const getCoin = (id) =>
  get(`/coins/${encodeURIComponent(id)}?localization=false&tickers=false&community_data=false&developer_data=false`);
