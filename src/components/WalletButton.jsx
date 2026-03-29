import React, { useState, useEffect, useRef } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
import { short } from "../utils/helpers";

export default function WalletButton({ addToast }) {
  const { publicKey, disconnect, wallet, connecting } = useWallet();
  const { setVisible } = useWalletModal();
  const [open, setOpen] = useState(false);
  const ref = useRef();

  useEffect(() => {
    const fn = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);

  if (!publicKey) return (
    <button className="w-connect" onClick={() => setVisible(true)} disabled={connecting}>
      {connecting ? "Connecting…" : "Connect wallet"}
    </button>
  );

  return (
    <div style={{ position: "relative" }} ref={ref}>
      <button className="w-pill" onClick={() => setOpen(o => !o)}>
        <span className="w-dot" />
        {wallet?.adapter?.icon && <img src={wallet.adapter.icon} alt="" style={{ width:16, height:16, borderRadius:3 }} />}
        <span className="w-addr">{short(publicKey)}</span>
        <svg className="w-caret" width="10" height="10" viewBox="0 0 10 10" fill="none">
          <path d="M2 3.5L5 6.5L8 3.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>

      {open && (
        <div className="w-menu">
          <div className="w-menu-label">Connected</div>
          <div className="w-menu-item" style={{ fontFamily:"DM Mono,monospace", fontSize:11, color:"var(--ink)", letterSpacing:"-.01em" }}>
            {publicKey.toString().slice(0,20)}…
          </div>
          <div className="w-menu-divider" />
          <div className="w-menu-item" onClick={() => { navigator.clipboard?.writeText(publicKey.toString()); addToast("Address copied"); setOpen(false); }}>
            Copy address
          </div>
          <a className="w-menu-item" href={`https://explorer.solana.com/address/${publicKey}?cluster=devnet`} target="_blank" rel="noreferrer" onClick={() => setOpen(false)}>
            View on Explorer ↗
          </a>
          <div className="w-menu-divider" />
          <div className="w-menu-item danger" onClick={() => { disconnect(); setOpen(false); addToast("Wallet disconnected"); }}>
            Disconnect
          </div>
        </div>
      )}
    </div>
  );
}