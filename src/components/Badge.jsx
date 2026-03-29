import React from "react";

export default function Badge({ state }) {
  const cls = { Active:"b-active", Shipped:"b-shipped", Disputed:"b-disputed", Released:"b-released", Refunded:"b-refunded" }[state] || "b-active";
  return <span className={`badge ${cls}`}><span className="badge-dot" />{state}</span>;
}