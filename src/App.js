import React from "react";
import { createBrowserRouter, Link, RouterProvider } from "react-router-dom";
import Coin from "./pages/Coin";
import Compare from "./pages/Compare";
import Dashboard from "./pages/Dashboard";
import Home from "./pages/Home";
import Watchlist from "./pages/Watchlist";
import Layout from "./parts/Layout";

const NotFound = () => (
  <div className="status">
    <p>This page does not exist.</p>
    <Link className="button" to="/">Go to the home page</Link>
  </div>
);

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: "/", element: <Home /> },
      { path: "/dashboard", element: <Dashboard /> },
      { path: "/coin/:id", element: <Coin /> },
      { path: "/compare", element: <Compare /> },
      { path: "/watchlist", element: <Watchlist /> },
      { path: "*", element: <NotFound /> },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
