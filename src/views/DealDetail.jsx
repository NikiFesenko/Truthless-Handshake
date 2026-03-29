import React, { useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import Badge from "../components/Badge";
import Timeline from "../components/Timeline";
import { short } from "../utils/helpers";

export default function DealDetail({ deal, onUpdate, addToast, onClose }) {
  const { publicKey } = useWallet();
  const [confirming, setConfirming] = useState(null);
  const [loading, setLoading] = useState(false);

  const execAction = async (type) => {
    setLoading(true);
    try {
      await new Promise(r => setTimeout(r, 1500));
      const next = { markShipped:"Shipped", confirmReceipt:"Released", triggerDispute:"Disputed", refundTimeout:"Refunded" }[type];
      const msgs = { Shipped:"Marked as shipped on-chain", Released:"Funds released to seller!", Disputed:"Dispute raised — mediator notified", Refunded:"Refund sent to your wallet" };
      onUpdate({ ...deal, state: next });
      addToast(msgs[next], ["Released","Refunded"].includes(next) ? "success" : "");
    } catch (e) {
      addToast("Transaction failed: " + e.message, "error");
    } finally { setLoading(false); setConfirming(null); }
  };

  const actionLabels = {
    markShipped: "Mark this item as shipped? This records delivery intent on-chain.",
    confirmReceipt: "Confirm receipt? This releases 99% of funds to the seller and 1% to the treasury.",
    triggerDispute: "Open a dispute? The mediator will be notified to review and vote.",
    refundTimeout: "Trigger a timeout refund? The safety switch returns all funds to your wallet.",
  };

  return (
    <div>
      {confirming && (
        <div className="modal-bg" onClick={() => !loading && setConfirming(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-title">Confirm transaction</div>
            <div className="modal-sub">{actionLabels[confirming]}</div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setConfirming(null)} disabled={loading}>Cancel</button>
              <button className="btn btn-primary" onClick={() => execAction(confirming)} disabled={loading}>
                {loading ? <><span className="spinner" />Waiting for wallet…</> : "Sign & send"}
              </button>
            </div>
          </div>
        </div>
      )}

      <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:20 }}>
        <button className="btn btn-secondary" style={{ padding:"6px 12px", fontSize:12 }} onClick={onClose}>← Back</button>
        <div style={{ flex:1 }}>
          <div style={{ fontSize:17, fontWeight:600, letterSpacing:"-.02em" }}>{deal.item}</div>
          <div style={{ fontSize:12, color:"var(--ink2)", fontFamily:"DM Mono,monospace" }}>Deal #{deal.dealId}</div>
        </div>
        <Badge state={deal.state} />
      </div>

      <div className="grid2" style={{ marginBottom:16 }}>
        <div className="card">
          <div style={{ fontSize:11, color:"var(--ink3)", textTransform:"uppercase", letterSpacing:".05em", marginBottom:6 }}>Amount locked</div>
          <div style={{ fontSize:28, fontWeight:600, letterSpacing:"-.04em", fontFamily:"DM Mono,monospace" }}>${deal.amount}</div>
          <div style={{ fontSize:11, color:"var(--ink3)", marginTop:2 }}>USDC</div>
        </div>
        <div className="card">
          <div style={{ fontSize:11, color:"var(--ink3)", textTransform:"uppercase", letterSpacing:".05em", marginBottom:10 }}>Progress</div>
          <Timeline state={deal.state} />
        </div>
      </div>

      <div className="card" style={{ marginBottom:16 }}>
        <div className="card-title" style={{ marginBottom:12 }}>Deal details</div>
        <div className="info-row"><span className="info-key">Buyer</span><span className="info-val">{short(deal.buyer)}</span></div>
        <div className="info-row"><span className="info-key">Seller</span><span className="info-val">{short(deal.seller)}</span></div>
        <div className="info-row"><span className="info-key">Mediator</span><span className="info-val">{deal.mediator ? short(deal.mediator) : "—"}</span></div>
        <div className="info-row"><span className="info-key">Created</span><span className="info-val">{deal.created}</span></div>
        <div className="info-row"><span className="info-key">Timeout</span><span className="info-val">{deal.timeout}</span></div>
        <div className="info-row"><span className="info-key">Platform fee</span><span className="info-val">1% → Treasury</span></div>
        {deal.txSig && <div className="info-row"><span className="info-key">Tx</span><a className="tx-link" href={`https://explorer.solana.com/tx/${deal.txSig}?cluster=devnet`} target="_blank" rel="noreferrer">{deal.txSig.slice(0,16)}… ↗</a></div>}
      </div>

      {!["Released","Refunded"].includes(deal.state) && (
        <div className="card">
          <div className="card-title" style={{ marginBottom:4 }}>Actions</div>
          <div className="card-sub">Your wallet will be prompted to sign a transaction</div>
          <div style={{ display:"flex", flexWrap:"wrap", gap:10 }}>
            {deal.state === "Active"   && <button className="btn btn-secondary" onClick={() => setConfirming("markShipped")}>Mark as shipped (seller)</button>}
            {deal.state === "Shipped"  && <button className="btn btn-success"   onClick={() => setConfirming("confirmReceipt")}>Confirm receipt</button>}
            {deal.state === "Shipped" && deal.mediator && <button className="btn btn-danger" onClick={() => setConfirming("triggerDispute")}>Raise dispute</button>}
            {deal.state === "Active"   && <button className="btn btn-secondary" style={{ color:"var(--ink2)" }} onClick={() => setConfirming("refundTimeout")}>Timeout refund</button>}
          </div>
        </div>
      )}

      {deal.state === "Released" && (
        <div className="card" style={{ borderColor:"#b8dfc9", background:"var(--green-bg)" }}>
          <div className="card-title" style={{ color:"var(--green)" }}>Deal complete ✓</div>
          <div style={{ fontSize:13, color:"var(--green)", marginTop:6 }}>${(deal.amount*.99).toFixed(2)} released to seller · ${(deal.amount*.01).toFixed(2)} to treasury</div>
        </div>
      )}
      {deal.state === "Disputed" && (
        <div className="card" style={{ borderColor:"#e8c0c0", background:"var(--red-bg)" }}>
          <div className="card-title" style={{ color:"var(--red)" }}>Dispute in progress</div>
          <div style={{ fontSize:13, color:"var(--red)", marginTop:6 }}>Mediator {deal.mediator ? short(deal.mediator) : "—"} has been notified. Awaiting their vote.</div>
        </div>
      )}
    </div>
  );
}