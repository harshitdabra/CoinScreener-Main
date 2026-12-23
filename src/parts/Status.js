import React from "react";

export default function Status({ error, retry, children }) {
  if (!error) return <p className="status" role="status">{children}</p>;
  return (
    <div className="status" role="alert">
      <p>{error}</p>
      <button className="button" onClick={retry}>Try again</button>
    </div>
  );
}
