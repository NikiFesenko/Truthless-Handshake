import React from "react";

export default function Toasts({ list }) {
  return (
    <div className="toast-wrap">
      {list.map(t => <div key={t.id} className={`toast ${t.type||""}`}>{t.msg}</div>)}
    </div>
  );
}