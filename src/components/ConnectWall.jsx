import React from "react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";

export default function ConnectWall() {
  const { setVisible } = useWalletModal();
  
  return (
    <div className="connect-wall">
      <div className="connect-wall-icon">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
          <path d="M18 8h1a4 4 0 0 1 0 8h-1" stroke="var(--ink)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" stroke="var(--ink)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          <line x1="6" y1="1" x2="6" y2="4" stroke="var(--ink)" strokeWidth="1.5" strokeLinecap="round"/>
          <line x1="10" y1="1" x2="10" y2="4" stroke="var(--ink)" strokeWidth="1.5" strokeLinecap="round"/>
          <line x1="14" y1="1" x2="14" y2="4" stroke="var(--ink)" strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
      </div>
      <h2>Connect your wallet</h2>
      <p>Connect Phantom, Solflare, Backpack, or Coinbase Wallet to use Trustless Handshake on Devnet.</p>
      <button className="btn btn-primary" style={{ padding:"11px 28px", fontSize:15 }} onClick={() => setVisible(true)}>
        Connect wallet
      </button>
    </div>
  );
}