import React, { useState, useCallback } from "react";
import { useWallet } from "@solana/wallet-adapter-react";

import WalletButton from "./components/WalletButton";
import ConnectWall from "./components/ConnectWall";
import Toasts from "./components/Toasts";
import GarronIntro from "./components/GarronIntro"; 

import Dashboard from "./views/Dashboard";
import CreateDeal from "./views/CreateDeal";
import DealDetail from "./views/DealDetail";
import MediatorPanel from "./views/MediatorPanel";

import { MOCK_DEALS } from "./utils/mockData";
import "./index.css"; 

export default function App() {
  const { publicKey } = useWallet();
  const [tab, setTab]         = useState("dashboard");
  const [deals, setDeals]     = useState(MOCK_DEALS);
  const [viewing, setViewing] = useState(null);
  const [toasts, setToasts]   = useState([]);
  
  // This tracks if the intro animation is currently playing
  const [introRunning, setIntroRunning] = useState(true); 

  const addToast = useCallback((msg, type="") => {
    const id = Date.now();
    setToasts(t => [...t, { id, msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3500);
  }, []);

  const onCreated = d => setDeals(ds => [d, ...ds]);
  const onUpdate  = d => {
    setDeals(ds => ds.map(x => x.id === d.id ? d : x));
    if (viewing?.id === d.id) setViewing(d);
  };

  return (
    <>
      {/* 1. Show the Intro Gatekeeper */}
      {introRunning && <GarronIntro onComplete={() => setIntroRunning(false)} />}
      
      {/* 2. Wrap the main app content so we can fade it in once the intro finishes */}
      <div className={`app main-app-content ${!introRunning ? 'loaded' : ''}`}>
        <header className="topbar">
          <div className="logo">
            <div className="logo-mark">
              <img src="../public/pole.png" alt="logo" style={{ width: 28, height: 28, borderRadius: 6 }} />
            </div>
            GARRON
          </div>
          <div className="wallet-area">
            <span className="net-badge">Devnet</span>
            <WalletButton addToast={addToast} />
          </div>
        </header>

        <main className="main">
          {!publicKey ? <ConnectWall /> : (
            <>
              <div className="tabs">
                {[{id:"dashboard",label:"Dashboard"},{id:"create",label:"New deal"},{id:"mediator",label:"Mediator"}].map(t => (
                  <button key={t.id} className={`tab ${tab===t.id?"active":""}`} onClick={() => { setTab(t.id); setViewing(null); }}>{t.label}</button>
                ))}
              </div>
              {viewing
                ? <DealDetail deal={viewing} onUpdate={onUpdate} addToast={addToast} onClose={() => setViewing(null)} />
                : tab==="dashboard" ? <Dashboard deals={deals} onView={setViewing} />
                : tab==="create"    ? <CreateDeal onCreated={onCreated} addToast={addToast} />
                : <MediatorPanel deals={deals} onUpdate={onUpdate} addToast={addToast} />
              }
            </>
          )}
        </main>

        <Toasts list={toasts} />
      </div>
    </>
  );
}