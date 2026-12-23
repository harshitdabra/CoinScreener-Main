import React, { useState } from "react";
import { Link, NavLink, Outlet, ScrollRestoration } from "react-router-dom";

function ThemeButton() {
  const [theme, setTheme] = useState(document.documentElement.dataset.theme);
  const next = theme === "dark" ? "light" : "dark";
  return (
    <button
      className="theme"
      onClick={() => {
        document.documentElement.dataset.theme = next;
        localStorage.setItem("theme", next);
        setTheme(next);
      }}
    >
      {next === "dark" ? "Dark" : "Light"}
      <span className="wide"> mode</span>
    </button>
  );
}

export default function Layout() {
  return (
    <>
      <header>
        <div className="wrap">
          <Link className="brand" to="/">CoinScreener</Link>
          <nav aria-label="Main">
            <NavLink to="/dashboard">Screener</NavLink>
            <NavLink to="/compare">Compare</NavLink>
            <NavLink to="/watchlist">Watchlist</NavLink>
          </nav>
          <ThemeButton />
        </div>
      </header>
      <main className="wrap">
        <Outlet />
      </main>
      <footer className="wrap">
        <span><a href="https://www.coingecko.com" rel="noopener">Data provided by CoinGecko</a></span>
        <span>Built by <a href="https://github.com/harshitdabra">Harshit Dabra</a></span>
      </footer>
      <ScrollRestoration />
    </>
  );
}
