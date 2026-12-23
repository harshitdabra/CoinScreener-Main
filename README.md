# CoinScreener

Screen the top 100 crypto coins, compare any two and keep a watchlist.

Live: https://coin-screener.vercel.app

## What it does

- **Home:** a live market map (tile size = market cap, colour = 24-hour move) and five ready-made screens with live counts
- **Screener:** search, filter and sort 100 coins as a table or a map
- **Coin:** price, market cap and volume over 1 day to 1 year
- **Compare:** two coins on one axis, both starting at 0%
- **Watchlist:** saved in your browser

## Stack

React and React Router. The charts and map are plain SVG and HTML, with no chart library. Data comes from the free CoinGecko API, no key needed.

## Run it

```bash
npm install
npm start
```
