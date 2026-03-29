import React from "react";
import Badge from "../components/Badge";
import { short } from "../utils/helpers";

export default function Dashboard({ deals, onView }) {
  const active  = deals.filter(d => ["Active","Shipped"].includes(d.state)).length;
  const volume  = deals.reduce((s,d) => s+d.amount, 0);
  const done    = deals.filter(d => d.state === "Released").length;
  
  return (
    <div>
      <div className="grid3" style={{ marginBottom:24 }}>
        <div className="stat"><div className="stat-label">Active deals</div><div className="stat-value">{active}</div></div>
        <div className="stat"><div className="stat-label">Total volume</div><div className="stat-value green">${volume.toLocaleString()}</div></div>
        <div className="stat"><div className="stat-label">Completed</div><div className="stat-value">{done}</div></div>
      </div>
      
      <div className="card">
        <div className="section-header">
          <div><div className="card-title">Your deals</div><div className="card-sub" style={{ marginBottom:0 }}>All escrows involving your wallet</div></div>
        </div>
        {deals.length === 0
          ? <div className="empty"><span style={{ fontSize:28, opacity:.4 }}>📭</span><span style={{ fontSize:14 }}>No deals yet — create one to get started</span></div>
          : deals.map(d => (
            <div className="deal-row" key={d.id}>
              <div><div className="deal-name">{d.item}</div><div className="deal-meta">#{d.dealId} · {d.created} · Seller {short(d.seller)}</div></div>
              <div className="deal-actions">
                <span className="deal-amount">${d.amount}</span>
                <Badge state={d.state} />
                <button className="btn btn-secondary" style={{ padding:"6px 12px", fontSize:12 }} onClick={() => onView(d)}>View</button>
              </div>
            </div>
          ))
        }
      </div>
    </div>
  );
}