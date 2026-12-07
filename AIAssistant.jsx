import React, { useEffect, useRef, useState } from "react";
import { CROWD_LABELS } from "./data.js";
import { respond, starters } from "./travelChat.js";
import Icon from "./Icons.jsx";

const inr = (n) => "₹" + Math.round(n).toLocaleString("en-IN");

export default function AIAssistant({ settings, onQuery, open, seed, onOpen, onClose, packages, gems, offers, wishlist, bookmarks, onWish, onBookmark, onMap }) {
  const [messages, setMessages] = useState([
    { from: "bot", text: "Hi! Where would you like to go? I can help you pick a holiday or get in touch with customer care." },
  ]);

  const [input, setInput] = useState("");
  const bodyRef = useRef(null);
  const lastSeed = useRef(0);
  const send = text => {
    const q = text.trim().slice(0,1200);
    if (!q) return;
    setMessages(turns => {
      const answer = respond(q, {packages, gems, offers}, turns.at(-1)?.state);
      return [...turns, {from:"me", text:q}, {from:"bot", ...answer}];
    });
  };
  const suggestions = messages.at(-1)?.suggestions ?? starters;

  useEffect(() => {
    if (seed && seed.n !== lastSeed.current) {
      lastSeed.current = seed.n;
      send(seed.text);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seed]);



  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [messages, open]);

  if (!open) {
    return (
      <button className="ai-fab" onClick={onOpen} aria-label="Open Yatra assistant">
        <Icon name="message" size={18} /> <span>Ask Yatra AI</span>
      </button>
    );
  }

  return (
    <div className="ai-panel" role="dialog" aria-label="Yatra assistant">
      <div className="ai-head">
        <span className="brand-mark"><Icon name="sparkle" size={18} /></span>
        <div><strong>Yatra AI</strong><small>Trip planning assistant</small></div>
        <button className="x" onClick={onClose} aria-label="Close assistant"><Icon name="close" size={20} /></button>
      </div>

      <div className="ai-body" role="log" aria-live="polite" ref={bodyRef}>
        {messages.map((m, i) => (
          <React.Fragment key={i}>
            <div className={`msg ${m.from}`}>{m.text}</div>
            {m.contact && <div className="ai-contact">
              <button className="link-btn" onClick={onQuery}>Request a callback</button>
              {settings.phone && !/00000 00000/.test(settings.phone) && <a href={"tel:" + settings.phone.replace(/[^+0-9]/g,"")}>Call {settings.phone}</a>}
              {settings.email && !settings.email.endsWith(".example") && <a href={"mailto:" + settings.email}>Email the team</a>}
            </div>}
            {m.picks && (
              <div className="ai-picks">
                {m.picks.map(({ kind, item }) => {
                  const saved = kind === "pkg" ? wishlist.includes(item.id) : bookmarks.includes(item.id);
                  const mapId = kind === "pkg" ? (item.lat != null ? `p${item.id}` : null) : item.id;
                  return (
                    <div className="ai-pick" key={`${kind}-${item.id}`}>
                      <div className="thumb" style={{ backgroundImage: `url(${item.img})` }} />
                      <div>
                        <strong>{item.name}</strong>
                        <span>
                          {kind === "pkg"
                            ? `${item.days} · from ${inr(item.price)}`
                            : `${CROWD_LABELS[item.crowd - 1]} · Best ${item.season}`}
                        </span>
                        <div className="row-actions">
                          <button className="link-btn" onClick={() => (kind === "pkg" ? onWish(item.id) : onBookmark(item.id))}>
                            {saved ? "Saved" : kind === "pkg" ? "Save" : "Bookmark"}
                          </button>
                          {mapId && <button className="link-btn" onClick={() => onMap(mapId)}>On map</button>}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </React.Fragment>
        ))}

      </div>

      {suggestions.length > 0 && (
        <div className="ai-suggest">
          {suggestions.map((s) => <button key={s} onClick={() => send(s)}>{s}</button>)}
        </div>
      )}

      <form
        className="ai-form"
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
          setInput("");
        }}
      >
        <input maxLength={1200} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about trips, budgets, quiet places" aria-label="Message" />
        <button disabled={!input.trim()} aria-label="Send"><Icon name="arrow" size={18} /></button>
      </form>
      <button className="link-btn ai-note" onClick={onQuery}>Ask customer care</button>
    </div>
  );
}
