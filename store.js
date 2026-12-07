import { repairLegacyLocation } from "./admin/legacy-location.js";
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { get, onValue, push, ref, runTransaction, update } from "firebase/database";
import { auth, db } from "./firebase.js";
import {
  SEED_PACKAGES, SEED_GEMS, SEED_OFFERS, SEED_TESTIMONIALS, DEFAULT_SETTINGS,
} from "./data.js";

/* ---------- small helpers ---------- */
export const toArr = (v) => (Array.isArray(v) ? v.filter((x) => x != null) : v && typeof v === "object" ? Object.values(v) : []);
const num = (v) => (v === "" || v == null || Number.isNaN(Number(v)) ? null : Number(v));
const listOf = (v) => (v && typeof v === "object" ? Object.entries(v).map(([id, x]) => ({ ...x, id })) : []);
const byOrder = (a, b) => (a.order ?? 1e9) - (b.order ?? 1e9) || (a.createdAt || 0) - (b.createdAt || 0);

export const normPackage = (source) => {
  const p = repairLegacyLocation(source);
  return {
  ...p,
  price: Number(p.price) || 0,
  originalPrice: num(p.originalPrice),
  trips: toArr(p.trips),
  itinerary: toArr(p.itinerary),
  inclusions: toArr(p.inclusions),
  exclusions: toArr(p.exclusions),
  lat: num(p.lat),
  lng: num(p.lng),
  category: p.category || "other",
  };
};
export const normGem = (source) => {
  const g = repairLegacyLocation(source);
  return { ...g, trips: toArr(g.trips), lat: num(g.lat), lng: num(g.lng), crowd: Math.min(5, Math.max(1, Number(g.crowd) || 1)) };
};

/* ---------- one realtime node ---------- */
function useNode(path, enabled = true) {
  const [s, setS] = useState({ value: undefined, ready: false, error: null });
  useEffect(() => {
    if (!enabled) { setS({ value: undefined, ready: false, error: null }); return undefined; }
    return onValue(
      ref(db, path),
      (snap) => setS({ value: snap.val(), ready: true, error: null }),
      (error) => setS({ value: null, ready: true, error })
    );
  }, [path, enabled]);
  return s;
}

/*
  All public site content.
  - Until the admin saves anything (or if Firebase can't be reached) the
    built-in sample data is shown, so the site is never empty.
  - After that, only live Firebase data is shown.
*/
export function useSiteData() {
  const pk = useNode("packages");
  const gm = useNode("gems");
  const of = useNode("offers");
  const ts = useNode("testimonials");
  const st = useNode("settings");
  const meta = useNode("meta/seeded");
  const [timedOut, setTimedOut] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setTimedOut(true), 6000);
    return () => clearTimeout(t);
  }, []);

  const nodes = [pk, gm, of, ts, st, meta];
  const ready = nodes.every((n) => n.ready) || timedOut;
  const seeded = meta.value === true;

  const pick = (node, seeds, norm, filter = (x) => x.active !== false) => {
    if (!ready) return [];
    const live = listOf(node.value);
    if (node.error || (!live.length && !seeded)) return seeds.map(norm);
    return live.filter(filter).map(norm).sort(byOrder);
  };
  const id = (x) => x;

  return {
    ready,
    offline: nodes.some((n) => n.error),
    packages: pick(pk, SEED_PACKAGES, normPackage),
    gems: pick(gm, SEED_GEMS, normGem),
    offers: pick(of, SEED_OFFERS.map((o) => ({ ...o, id: o.code })), id, (o) => o.active !== false && o.showOnSite !== false && (!o.expiresAt || o.expiresAt >= new Date().toISOString().slice(0, 10))),
    testimonials: pick(ts, SEED_TESTIMONIALS.map((t, i) => ({ ...t, id: `t${i}` })), id),
    settings: { ...DEFAULT_SETTINGS, ...(st.value || {}) },
  };
}

/* ---------- auth ---------- */
export function useAuthUser() {
  const [user, setUser] = useState(undefined); // undefined = still checking
  useEffect(() => onAuthStateChanged(auth, (u) => setUser(u)), []);
  return user;
}
export const displayName = (u) => (u ? u.displayName || (u.email || "").split("@")[0] || "Account" : "");

/* ---------- my bookings ---------- */
export function useMyBookings(uid) {
  const node = useNode(`userBookings/${uid || "none"}`, !!uid);
  const list = listOf(node.value).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  return { list, ready: node.ready || !uid, error: node.error };
}

/* ---------- enquiries, newsletter ---------- */
export async function saveRequest(type, data, uid) {
  const id = push(ref(db, "requests")).key;
  await update(ref(db), {
    [`requests/${id}`]: { type, ...data, uid: uid || null, status: "new", createdAt: Date.now() },
  });
  return id;
}
export async function subscribe(email) {
  const id = push(ref(db, "subscribers")).key;
  await update(ref(db), { [`subscribers/${id}`]: { email: email.trim().toLowerCase(), createdAt: Date.now() } });
}

/* ---------- coupons ---------- */
export const cleanCode = (c) => String(c || "").trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "");

/* returns a message if the coupon can't be used for this amount, otherwise null */
export function couponProblem(c, subtotal) {
  const today = new Date().toISOString().slice(0, 10);
  if (c.active === false) return "This coupon is not active.";
  if (c.startsAt && today < c.startsAt) return `This coupon starts on ${c.startsAt}.`;
  if (c.expiresAt && today > c.expiresAt) return "This coupon has expired.";
  if (c.usageLimit && (c.used || 0) >= c.usageLimit) return "This coupon has been fully used.";
  if (c.minAmount && subtotal < c.minAmount) return `Add ₹${Math.ceil(c.minAmount - subtotal).toLocaleString("en-IN")} more to use this coupon (minimum ₹${Number(c.minAmount).toLocaleString("en-IN")}).`;
  return null;
}
export function couponDiscount(c, subtotal) {
  let d = c.type === "flat" ? Number(c.value) || 0 : (subtotal * (Number(c.value) || 0)) / 100;
  if (c.type !== "flat" && c.maxDiscount) d = Math.min(d, Number(c.maxDiscount));
  return Math.max(0, Math.min(d, subtotal));
}
export async function fetchCoupon(code) {
  const key = cleanCode(code);
  if (!key) throw new Error("Enter a coupon code.");
  const snap = await get(ref(db, `coupons/${key}`));
  if (!snap.exists()) throw new Error("That coupon code is not valid.");
  return { ...snap.val(), code: key };
}

export function calcTotals(items, travellers, coupon, taxPercent) {
  const subtotal = items.reduce((s, p) => s + p.price, 0) * travellers;
  const ok = coupon && !couponProblem(coupon, subtotal);
  const discount = ok ? couponDiscount(coupon, subtotal) : 0;
  const taxes = ((subtotal - discount) * (Number(taxPercent) || 0)) / 100;
  return { subtotal, discount, taxes, total: subtotal - discount + taxes, couponOk: !!ok };
}

/* ---------- booking ---------- */
export async function placeBooking({ form, items, travellers, coupon, totals, uid }) {
  // claim one use of the coupon first (fails if the limit was reached in the meantime)
  if (coupon && totals.couponOk) {
    const res = await runTransaction(ref(db, `coupons/${coupon.code}/used`), (n) => {
      const used = n || 0;
      if (coupon.usageLimit && used >= coupon.usageLimit) return undefined; // abort
      return used + 1;
    });
    if (!res.committed) throw new Error("Sorry, that coupon has just been fully used. Remove it and try again.");
  }
  const id = push(ref(db, "bookings")).key;
  const refNo = "YV-" + Date.now().toString(36).toUpperCase().slice(-6);
  const record = {
    refNo,
    uid: uid || null,
    name: form.name.trim(),
    email: form.email.trim(),
    phone: form.phone.trim(),
    travelDate: form.date,
    travellers,
    notes: (form.notes || "").trim(),
    items: items.map((p) => ({ id: p.id, name: p.name, region: p.region || "", days: p.days || "", price: p.price })),
    subtotal: Math.round(totals.subtotal),
    discount: Math.round(totals.discount),
    couponCode: coupon && totals.couponOk ? coupon.code : null,
    taxes: Math.round(totals.taxes),
    total: Math.round(totals.total),
    status: "new",
    createdAt: Date.now(),
  };
  const updates = { [`bookings/${id}`]: record };
  if (uid) updates[`userBookings/${uid}/${id}`] = record;
  await update(ref(db), updates);
  return { id, refNo };
}
