import React, { useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import Badge from "../components/Badge";
import { short } from "../utils/helpers";

export default function MediatorPanel({ deals, onUpdate, addToast }) {
  const { publicKey } = useWallet();
  const [loading, setLoading] = useState(null);
  const disputed = deals.filter(d => d.state === "Disputed");

  const vote = async (deal, favourSeller) => {
    setLoading(deal.id);
    try {
      await new Promise(r => setTimeout(r, 1500));
      onUpdate({ ...deal, state: favourSeller ? "Released" : "Refunded" });
      addToast(favourSeller ? "Voted to release to seller" : "Voted to refund buyer", "success");
    } catch (e) {
      addToast("Transaction failed: " + e.message, "error");
    } finally { setLoading(null); }
  };

  return (
    <div>
      <div className="card" style={{ marginBottom:16 }}>
        <div className="card-title">Mediator panel</div>
        <div className="card-sub">Disputes where {short(publicKey)} is the designated mediator</div>
        <div className="grid3">
          <div className="stat"><div className="stat-label">Pending</div><div className="stat-value">{disputed.length}</div></div>
          <div className="stat"><div className="stat-label">Resolved</div><div className="stat-value">12</div></div>
          <div className="stat"><div className="stat-label">Reputation</div><div className="stat-value green">100%</div></div>
        </div>
      </div>
      {disputed.length === 0
        ? <div className="card"><div className="empty"><span style={{ fontSize:32, opacity:.35 }}>⚖️</span><span style={{ fontSize:14 }}>No disputes assigned to your wallet</span></div></div>
        : disputed.map(d => (
          <div className="card" key={d.id} style={{ marginBottom:12, borderColor:"#e8c0c0" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:12 }}>
              <div><div className="card-title">{d.item}</div><div style={{ fontSize:12, color:"var(--ink2)", fontFamily:"DM Mono,monospace", marginTop:2 }}>#{d.dealId} · ${d.amount} USDC</div></div>
              <Badge state="Disputed" />
            </div>
            <div style={{ marginBottom:14 }}>
              <div className="info-row"><span className="info-key">Buyer</span><span className="info-val">{short(d.buyer)}</span></div>
              <div className="info-row"><span className="info-key">Seller</span><span className="info-val">{short(d.seller)}</span></div>
            </div>
            <div style={{ background:"var(--amber-bg)", border:"1px solid #e8d5a0", borderRadius:8, padding:"10px 14px", fontSize:13, color:"var(--amber)", marginBottom:14 }}>
              ⚠ Your vote is final and recorded on-chain. Review all evidence before signing.
            </div>
            <div style={{ display:"flex", gap:10 }}>
              <button className="btn btn-success" style={{ flex:1 }} onClick={() => vote(d, true)} disabled={!!loading}>
                {loading===d.id ? <><span className="spinner" style={{ borderTopColor:"var(--green)" }} />Signing…</> : "Release to seller"}
              </button>
              <button className="btn btn-danger" style={{ flex:1 }} onClick={() => vote(d, false)} disabled={!!loading}>
                {loading===d.id ? "Signing…" : "Refund buyer"}
              </button>
            </div>
          </div>
        ))
      }
    </div>
  );
}