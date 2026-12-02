import React from "react";
import Icon from "./Icons.jsx";

export function Modal({ onClose, children, wide = false }) {
  return (
    <div className="overlay" onClick={onClose}>
      <div className={"modal" + (wide ? " wide" : "")} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <button className="x" onClick={onClose} aria-label="Close"><Icon name="close" size={20} /></button>
        {children}
      </div>
    </div>
  );
}

export function Drawer({ title, icon, onClose, children }) {
  return (
    <div className="overlay drawer-overlay" onClick={onClose}>
      <aside className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-head">
          <h3><Icon name={icon} size={20} /> {title}</h3>
          <button className="x static" onClick={onClose} aria-label="Close"><Icon name="close" size={20} /></button>
        </div>
        <div className="drawer-body">{children}</div>
      </aside>
    </div>
  );
}

export const inr = (n) => "₹" + Math.round(n || 0).toLocaleString("en-IN");
