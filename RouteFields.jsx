import React from "react";

const airports = [
  "Amritsar (ATQ)", "Delhi (DEL)", "Chandigarh (IXC)", "Jammu (IXJ)",
  "Srinagar (SXR)", "Leh (IXL)", "Dharamshala (DHM)", "Jaipur (JAI)",
  "Mumbai (BOM)", "Pune (PNQ)", "Ahmedabad (AMD)", "Bengaluru (BLR)",
  "Hyderabad (HYD)", "Chennai (MAA)", "Kolkata (CCU)", "Kochi (COK)",
  "Goa Dabolim (GOI)", "Goa Mopa (GOX)", "Guwahati (GAU)", "Lucknow (LKO)"
];

export default function RouteFields({flight}) {
  const today = new Date();
  const minDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0,10);
  return <div className="fields">
    <label>{flight ? "Departure airport" : "Pickup location"}<input required name="origin" list={flight ? "airports" : undefined} placeholder={flight ? "City or airport code" : "City or address"}/></label>
    <label>{flight ? "Arrival airport" : "Drop-off location"}<input required name="destination" list={flight ? "airports" : undefined} placeholder={flight ? "City or airport code" : "City or address"}/></label>
    {flight && <datalist id="airports">{airports.map(name=><option key={name} value={name}/>)}</datalist>}
    <label>Travel date<input required name="date" type="date" min={minDate}/></label>
    {flight ? <label>Travellers<select name="travellers">{[1,2,3,4,5,6].map(n=><option key={n}>{n}</option>)}</select></label> : <label>Pickup time<input required type="time" name="time"/></label>}
  </div>;
}
