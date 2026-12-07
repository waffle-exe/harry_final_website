import React, {useEffect, useRef, useState} from "react";
import L from "leaflet";
import {createMap} from "./mapBase.js";
import {useMyBookings} from "./store.js";

export default function TripTracker({user,onLogin}) {
  const host=useRef(null), map=useRef(null);
  const [watching,setWatching]=useState(false);
  const [own,setOwn]=useState(null);
  const [message,setMessage]=useState("");
  const [bookingId,setBookingId]=useState("");
  const {list,ready,error}=useMyBookings(user?.uid);
  const booking=list.find(b=>b.id===bookingId);
  const point=bookingId ? booking?.location : own;
  const lat=point?.lat, lng=point?.lng;

  useEffect(()=>{
    map.current=createMap(host.current);
    return ()=>{map.current.remove();map.current=null;};
  },[]);
  useEffect(()=>{
    if (!watching) return;
    if (!navigator.geolocation) {setMessage("Location is unavailable in this browser.");setWatching(false);return;}
    let active=true;
    const watch=navigator.geolocation.watchPosition(pos=>{
      if (!active) return;
      setOwn({lat:pos.coords.latitude,lng:pos.coords.longitude,updatedAt:pos.timestamp});
      setMessage("");
    },err=>{
      if (!active) return;
      setMessage(err.code===1 ? "Location permission is off. Allow location in your browser and try again." : "Couldn’t get a location update. Try again outdoors or check device location settings.");
      setWatching(false);
    },{enableHighAccuracy:true,timeout:15000,maximumAge:5000});
    return ()=>{active=false;navigator.geolocation.clearWatch(watch);};
  },[watching]);
  useEffect(()=>{
    if (!Number.isFinite(lat)||!Number.isFinite(lng)||Math.abs(lat)>90||Math.abs(lng)>180) {map.current.setView([23,80],5);return;}
    const marker=L.circleMarker([lat,lng],{radius:9,color:"#fff",weight:3,fillColor:"#15715e",fillOpacity:1}).addTo(map.current)
      .bindTooltip(bookingId ? "Shared trip location":"Your location");
    map.current.setView([lat,lng],14);
    return ()=>{marker.remove();};
  },[lat,lng,bookingId]);
  return <div className="tracker-layout">
    <div className="map-box"><div ref={host} className="leaflet-host" aria-label="Live location map"/></div>
    <div className="track-panel">
      <h3>{bookingId ? "Trip location" : "My location"}</h3>
      <p>Use your device’s location on this map. Your location stays in this browser.</p>
      <button className="btn-pill solid sm" onClick={()=>{setBookingId("");setMessage(watching ? "Location updates stopped." : "Finding your location…");setWatching(!watching);}}>{watching ? "Stop live location" : "Use my live location"}</button>
      <p role="status">{message}</p>
      {user ? <label>Track a booking<select value={bookingId} onChange={e=>{setWatching(false);setMessage("");setBookingId(e.target.value);}}>
        <option value="">My location</option>{list.map(b=><option key={b.id} value={b.id}>{b.refNo}</option>)}
      </select></label> : <button className="link-btn" onClick={onLogin}>Sign in to track a booking</button>}
      {user && error && <p>Couldn’t load bookings. Check your connection.</p>}
      {user && ready && !error && !list.length && <p>No bookings linked to this account yet.</p>}
      {bookingId && !point && <p>The team hasn’t shared a location for this booking yet.</p>}
      {bookingId && point?.locationLabel && <p>{point.locationLabel}</p>}
      {point && <p>Last update · {new Date(point.updatedAt).toLocaleString()}</p>}
    </div>
  </div>;
}
