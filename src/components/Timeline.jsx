import React from "react";

export default function Timeline({ state }) {
  const steps = [
    { label: "Escrow created", sub: "USDC locked in vault" },
    { label: "Item shipped",   sub: "Seller confirmed" },
    { label: "Funds released", sub: "Deal complete" },
  ];
  const cur = { Active:0, Shipped:1, Released:2, Refunded:2, Disputed:1 }[state] ?? 0;
  
  return (
    <div className="tl">
      {steps.map((s, i) => (
        <div className="tl-item" key={i}>
          <div className="tl-line">
            <div className={`tl-dot ${i < cur ? "done" : i === cur ? "act" : ""}`} />
            {i < steps.length - 1 && <div className="tl-conn" />}
          </div>
          <div>
            <div className={`tl-step ${i > cur ? "muted" : ""}`}>{s.label}</div>
            <div className="tl-sub">{i <= cur ? s.sub : "Pending"}</div>
          </div>
        </div>
      ))}
    </div>
  );
}