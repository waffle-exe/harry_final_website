import React, { useEffect, useMemo, useState } from "react";
import {
  createUserWithEmailAndPassword, sendPasswordResetEmail, signInWithEmailAndPassword, signOut, updateProfile,
} from "firebase/auth";
import { auth } from "./firebase.js";
import { Drawer, Modal, inr } from "./ui.jsx";
import { Payment } from "./ContactPayment.jsx";
import Icon from "./Icons.jsx";
import {
  calcTotals, couponProblem, displayName, fetchCoupon, placeBooking, useMyBookings,
} from "./store.js";

const authMessage = (e) => {
  const c = e && e.code ? e.code : "";
  if (c.includes("invalid-credential") || c.includes("wrong-password") || c.includes("user-not-found")) return "Incorrect email or password.";
  if (c.includes("email-already-in-use")) return "An account with this email already exists. Try logging in.";
  if (c.includes("weak-password")) return "Password should be at least 6 characters.";
  if (c.includes("invalid-email")) return "Please enter a valid email address.";
  if (c.includes("operation-not-allowed")) return "Email/password sign-in is not enabled yet. Enable it in Firebase Console → Authentication → Sign-in method.";
  if (c.includes("too-many-requests")) return "Too many attempts. Please wait a little and try again.";
  if (c.includes("network")) return "Network problem. Check your connection and try again.";
  return (e && e.message) || "Something went wrong. Please try again.";
};

/* ---------- Login / sign up ---------- */
export function AuthModal({ user, onClose, onDone }) {
  const [tab, setTab] = useState("login");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });

  if (user) {
    return (
      <Modal onClose={onClose}>
        <h2>Hi, {displayName(user)}</h2>
        <p className="modal-p">You are signed in as {user.email}.</p>
        <button className="btn-pill solid block" onClick={() => { onClose(); onDone("bookings"); }}>View my bookings</button>
        <button className="link-btn center" onClick={async () => { await signOut(auth); onClose(); }}>Logout</button>
      </Modal>
    );
  }

  const submit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const email = String(fd.get("email")).trim();
    const password = String(fd.get("password"));
    setBusy(true);
    setMsg({ type: "", text: "" });
    try {
      if (tab === "signup") {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        const name = String(fd.get("name")).trim();
        if (name) await updateProfile(cred.user, { displayName: name });
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      onClose();
    } catch (err) {
      setMsg({ type: "err", text: authMessage(err) });
    }
    setBusy(false);
  };

  const reset = async (form) => {
    const email = String(new FormData(form).get("email") || "").trim();
    if (!email) { setMsg({ type: "err", text: "Type your email above first, then press “Forgot password”." }); return; }
    try {
      await sendPasswordResetEmail(auth, email);
      setMsg({ type: "ok", text: "Password reset link sent. Check your inbox." });
    } catch (err) {
      setMsg({ type: "err", text: authMessage(err) });
    }
  };

  return (
    <Modal onClose={onClose}>
      <h2>{tab === "login" ? "Welcome back" : "Create your account"}</h2>
      <div className="auth-tabs">
        <button type="button" className={tab === "login" ? "on" : ""} onClick={() => { setTab("login"); setMsg({}); }}>Login</button>
        <button type="button" className={tab === "signup" ? "on" : ""} onClick={() => { setTab("signup"); setMsg({}); }}>Sign up</button>
      </div>
      <form className="stack" onSubmit={submit}>
        {tab === "signup" && <label>Full name<input name="name" required placeholder="Your name" autoComplete="name" /></label>}
        <label>Email<input name="email" type="email" required placeholder="you@example.com" autoComplete="email" /></label>
        <label>Password<input name="password" type="password" required minLength={6} placeholder="At least 6 characters" autoComplete={tab === "login" ? "current-password" : "new-password"} /></label>
        {msg.text && <p className={"form-msg " + msg.type}>{msg.text}</p>}
        <button className="btn-pill solid" disabled={busy}>{busy ? "Please wait…" : tab === "login" ? "Login" : "Create account"}</button>
        {tab === "login" && <button type="button" className="link-btn center" onClick={(e) => reset(e.target.closest("form"))}>Forgot password?</button>}
      </form>
    </Modal>
  );
}

/* ---------- simple notice ---------- */
export function NoticeModal({ icon = "check", title, text, onClose, children }) {
  return (
    <Modal onClose={onClose}>
      <div className="soon">
        <span className="soon-icon"><Icon name={icon} size={34} /></span>
        <h2>{title}</h2>
        <p>{text}</p>
        {children}
        <button className="btn-pill solid" onClick={onClose}>Got it</button>
      </div>
    </Modal>
  );
}

/* ---------- package details ---------- */
export function PackageModal({ onQuery, pkg, wished, inCart, onWish, onCart, onClose, onMap }) {
  const hasOld = pkg.originalPrice && pkg.originalPrice > pkg.price;
  return (
    <Modal onClose={onClose} wide>
      <div className="pd-img" style={{ backgroundImage: `url(${pkg.img})` }}>
        {pkg.tag && <span className="tag">{pkg.tag}</span>}
      </div>
      <div className="pd-body">
        <span className="region dark"><Icon name="pin" size={14} /> {pkg.region}</span>
        <h2>{pkg.name}</h2>
        <div className="pd-price">
          <strong>{inr(pkg.price)}</strong>
          {hasOld && <s>{inr(pkg.originalPrice)}</s>}
          <small>per person · {pkg.days}</small>
        </div>
        <p className="pd-text">{pkg.details || pkg.blurb}</p>

        {pkg.itinerary.length > 0 && (
          <>
            <h4>Itinerary</h4>
            <ol className="pd-itin">{pkg.itinerary.map((d, i) => <li key={i}>{d}</li>)}</ol>
          </>
        )}
        <div className="pd-cols">
          {pkg.inclusions.length > 0 && (
            <div>
              <h4>Included</h4>
              <ul className="pd-list yes">{pkg.inclusions.map((d, i) => <li key={i}>{d}</li>)}</ul>
            </div>
          )}
          {pkg.exclusions.length > 0 && (
            <div>
              <h4>Not included</h4>
              <ul className="pd-list no">{pkg.exclusions.map((d, i) => <li key={i}>{d}</li>)}</ul>
            </div>
          )}
        </div>
        <div className="pd-actions">
          <button className="btn-pill sm outline-dark" onClick={() => onQuery(pkg.name)}>Ask about this holiday</button>
          <button className={"btn-pill sm " + (inCart ? "added" : "solid")} onClick={() => onCart(pkg.id)}>
            {inCart ? <><Icon name="check" size={14} /> In cart</> : "Add to cart"}
          </button>
          <button className="btn-pill sm outline-dark" onClick={() => onWish(pkg.id)}>
            <Icon name="heart" size={14} fill={wished ? "currentColor" : "none"} /> {wished ? "Saved" : "Wishlist"}
          </button>
          {pkg.lat != null && <button className="btn-pill sm outline-dark" onClick={() => onMap(`p${pkg.id}`)}>On map</button>}
        </div>
      </div>
    </Modal>
  );
}

/* ---------- checkout ---------- */
export function CheckoutDrawer({ items, user, settings, onQuery, onRemove, onClose, onPlaced, onLogin }) {
  const [f, setF] = useState({ name: displayName(user), email: user?.email || "", phone: "", date: "", notes: "" });
  const [travellers, setTravellers] = useState(2);
  const [code, setCode] = useState("");
  const [coupon, setCoupon] = useState(null);
  const [cMsg, setCMsg] = useState({ type: "", text: "" });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState(null);

  useEffect(() => {
    if (user) setF((x) => ({ ...x, name: x.name || displayName(user), email: x.email || user.email || "" }));
  }, [user]);

  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const totals = useMemo(() => calcTotals(items, travellers, coupon, settings.taxPercent), [items, travellers, coupon, settings.taxPercent]);
  const problem = coupon ? couponProblem(coupon, totals.subtotal) : null;
  const today = new Date().toISOString().slice(0, 10);

  const apply = async () => {
    setCMsg({ type: "", text: "" });
    try {
      const c = await fetchCoupon(code);
      const p = couponProblem(c, totals.subtotal);
      if (p) { setCoupon(null); setCMsg({ type: "err", text: p }); return; }
      setCoupon(c);
      setCode("");
      setCMsg({ type: "ok", text: `${c.code} applied.` });
    } catch (e) {
      setCoupon(null);
      setCMsg({ type: "err", text: e.message });
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    setBusy(true);
    try {
      const res = await placeBooking({ form: f, items, travellers, coupon, totals, uid: user?.uid });
      setDone({ ...res, total: Math.round(totals.total) });
      onPlaced();
    } catch (ex) {
      setErr(ex.code === "PERMISSION_DENIED" || /permission/i.test(ex.message)
        ? "Could not save your booking. The database rules may not be published yet (see README)."
        : ex.message || "Could not place the booking. Please try again.");
    }
    setBusy(false);
  };

  if (done) {
    return (
      <Drawer title="Booking received" icon="check" onClose={onClose}>
        <div className="done-box">
          <span className="soon-icon"><Icon name="check" size={34} /></span>
          <h3>Thank you, {f.name.split(" ")[0]}!</h3>
          <p>Your booking request <strong>{done.refNo}</strong> for {inr(done.total)} has been received. Our team will call or email you shortly to confirm availability.</p>
          <Payment booking={done} onQuery={() => onQuery(done.refNo)} />
          {!user && <p className="small">Tip: create an account to track your bookings.</p>}
          <button className="btn-pill solid block" onClick={onClose}>Close</button>
        </div>
      </Drawer>
    );
  }

  return (
    <Drawer title="Checkout" icon="cart" onClose={onClose}>
      {items.length === 0 ? (
        <p className="empty">Your cart is empty. Add a holiday package to continue.</p>
      ) : (
        <form onSubmit={submit}>
          {items.map((p) => (
            <div className="line-item" key={p.id}>
              <div className="thumb" style={{ backgroundImage: `url(${p.img})` }} />
              <div className="li-info">
                <strong>{p.name}</strong>
                <span>{p.days} · {inr(p.price)} per person</span>
                <button type="button" className="link-btn danger" onClick={() => onRemove(p.id)}>Remove</button>
              </div>
            </div>
          ))}

          <h4 className="drawer-sub">Your details</h4>
          {!user && <p className="small">Have an account? <button type="button" className="link-btn inline" onClick={onLogin}>Login</button> to save this booking to your profile.</p>}
          <div className="dform">
            <label>Full name<input required value={f.name} onChange={set("name")} autoComplete="name" /></label>
            <label>Phone<input required type="tel" inputMode="tel" pattern="[0-9+\- ]{8,15}" title="Enter a valid phone number" value={f.phone} onChange={set("phone")} autoComplete="tel" /></label>
            <label className="full">Email<input required type="email" value={f.email} onChange={set("email")} autoComplete="email" /></label>
            <label>Travel date<input required type="date" min={today} value={f.date} onChange={set("date")} /></label>
            <label>Travellers
              <select value={travellers} onChange={(e) => setTravellers(Number(e.target.value))}>
                {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
            <label className="full">Notes (optional)<textarea rows="2" value={f.notes} onChange={set("notes")} placeholder="Special requests, pickup city, etc." /></label>
          </div>

          <h4 className="drawer-sub">Coupon</h4>
          {coupon ? (
            <div className="applied">
              <span><Icon name="tag" size={14} /> <b>{coupon.code}</b> {problem ? "" : `saves ${inr(totals.discount)}`}</span>
              <button type="button" className="link-btn danger" onClick={() => { setCoupon(null); setCMsg({}); }}>Remove</button>
            </div>
          ) : (
            <div className="coupon-row">
              <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Enter coupon code" aria-label="Coupon code" />
              <button type="button" className="btn-pill solid sm" onClick={apply} disabled={!code.trim()}>Apply</button>
            </div>
          )}
          {problem && <p className="form-msg err">{problem}</p>}
          {cMsg.text && !problem && <p className={"form-msg " + cMsg.type}>{cMsg.text}</p>}

          <div className="summary">
            <div><span>Subtotal ({travellers} × {inr(items.reduce((s, p) => s + p.price, 0))})</span><span>{inr(totals.subtotal)}</span></div>
            {totals.discount > 0 && <div className="disc"><span>Discount ({coupon.code})</span><span>− {inr(totals.discount)}</span></div>}
            <div><span>Taxes &amp; fees ({Number(settings.taxPercent) || 0}%)</span><span>{inr(totals.taxes)}</span></div>
            <div className="total"><span>Total</span><strong>{inr(totals.total)}</strong></div>
          </div>
          {err && <p className="form-msg err">{err}</p>}
          <button className="btn-pill solid block" disabled={busy}>{busy ? "Placing booking…" : "Continue to online payment"}</button>
          <button className="btn-pill block" type="button" disabled={busy} onClick={() => onQuery(items.map(p => p.name).join(", "))}>Ask a query instead</button>
          <p className="small center">You’ll receive a booking reference before opening your UPI app.</p>
        </form>
      )}
    </Drawer>
  );
}

/* ---------- my bookings ---------- */
const STATUS_LABEL = { new: "Received", contacted: "Contacted", confirmed: "Confirmed", paid: "Paid", completed: "Completed", cancelled: "Cancelled" };

export function BookingsDrawer({ onQuery, user, onClose, onLogin }) {
  const { list, ready } = useMyBookings(user?.uid);
  return (
    <Drawer title="My bookings" icon="map" onClose={onClose}>
      {!user ? (
        <div className="done-box">
          <p>Login to see the bookings you made with your account.</p>
          <button className="btn-pill solid block" onClick={onLogin}>Login</button>
        </div>
      ) : !ready ? (
        <p className="empty">Loading…</p>
      ) : list.length === 0 ? (
        <p className="empty">No bookings yet. When you place a booking while logged in, it will show up here.</p>
      ) : (
        list.map((b) => (
          <div className="bk" key={b.id}>
            <div className="bk-top">
              <strong>{b.refNo}</strong>
              <span className={"pill st-" + b.status}>{STATUS_LABEL[b.status] || b.status}</span>
            </div>
            <p>{(b.items || []).map((i) => i.name).join(", ")}</p>
            <small>Travel {b.travelDate} · {b.travellers} traveller{b.travellers > 1 ? "s" : ""} · {inr(b.total)}</small>
            {b.status === "confirmed" && <Payment booking={b} onQuery={() => onQuery(b.refNo)}/>}
            {b.couponCode && <small>Coupon {b.couponCode} (− {inr(b.discount)})</small>}
          </div>
        ))
      )}
    </Drawer>
  );
}
