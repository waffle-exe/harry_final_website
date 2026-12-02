import { initializeApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

export const firebaseConfig = {
  apiKey: "AIzaSyAzRyih1g2SxRuMm1Z-XDzj6SZzQ_L4rTE",
  authDomain: "yatraventures.firebaseapp.com",
  databaseURL: "https://yatraventures-default-rtdb.firebaseio.com",
  projectId: "yatraventures",
  storageBucket: "yatraventures.firebasestorage.app",
  messagingSenderId: "187880250165",
  appId: "1:187880250165:web:1a9c594655ca74f664ca7c",
  measurementId: "G-2ZJLX4X2JW",
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);

// Analytics only works in a real browser over http(s); ignore if unsupported.
isSupported().then((ok) => { if (ok) getAnalytics(app); }).catch(() => {});
