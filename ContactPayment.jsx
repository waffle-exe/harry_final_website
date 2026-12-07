import React, { useState } from "react";
import { saveRequest } from "./store.js";
import { inr } from "./ui.jsx";

export function Enquiry({ subject = "", user }) {
  const [state, setState] = useState("idle");
  async function submit(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setState("sending");
    try {
      await saveRequest("holiday", { ...fields, message: [subject, fields.message].filter(Boolean).join(" — ") }, user?.uid);
      setState("sent");
    } catch {
      setState("error");
    }
  }
  if (state === "sent") return <p role="status">Your query has reached customer care. The team will call the number you provided.</p>;
  return <form className="dform enquiry" onSubmit={submit}>
    {subject && <p className="full">{subject}</p>}
    <label>Your name<input name="name" required autoComplete="name" defaultValue={user?.displayName || ""}/></label>
    <label>Callback number<input name="phone" type="tel" autoComplete="tel" required pattern="[+0-9 \-]{8,20}" /></label>
    <label className="full">How can we help?<textarea name="message" rows="3" required maxLength={1800}/></label>
    {state === "error" && <p role="alert" className="full">Your query could not be sent. Please try again.</p>}
    <button className="btn-pill solid full" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Send query"}</button>
  </form>;
}

export function Payment({ booking, onQuery }) {
  const params = new URLSearchParams({ pa:"7888996830-3@ibl", pn:"AKSHIT  SHARMA", mc:"0000", mode:"02", purpose:"00", am:Number(booking.total).toFixed(2), cu:"INR", tn:booking.refNo });
  return <section className="payment-box">
    <h3>Pay {inr(booking.total)} by UPI</h3>
    <p>Once the team confirms availability, open your UPI app or scan the QR. Check the payee is Akshit Sharma.</p>
    <img src="/yatra-upi.png" alt="UPI payment QR for Akshit Sharma" width="190" height="190"/>
    <p>Scanning? Enter {inr(booking.total)} and add <strong>{booking.refNo}</strong> as the payment note.</p>
    <a className="btn-pill solid block" href={'upi://pay?' + params.toString().replaceAll('+','%20')}>Open UPI app</a>
    <button type="button" className="link-btn" onClick={onQuery}>Share transaction reference with customer care</button>
    <p className="small">Keep your transaction reference. The team checks the transfer before marking the booking paid.</p>
  </section>;
}
