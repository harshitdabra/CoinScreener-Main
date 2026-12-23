import React from "react";

export default function Star({ on, name, onClick }) {
  return (
    <button className="star" aria-pressed={on} aria-label={`${on ? "Remove" : "Add"} ${name} ${on ? "from" : "to"} watchlist`} onClick={onClick}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="m12 3.500 2.600 5.400 5.900.8-4.300 4.100 1 5.900L12 16.900l-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z" />
      </svg>
    </button>
  );
}
