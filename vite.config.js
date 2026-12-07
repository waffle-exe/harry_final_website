import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const sharedFirebase = `
import { auth, db } from "/firebase.js";
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, sendPasswordResetEmail, updateProfile } from "firebase/auth";
import { ref, onValue, update, remove, get, push } from "firebase/database";
`;

// The standalone admin HTML also works on a separate static host. In the
// combined site, both entry points use the same config and bundled SDK.
export default defineConfig({
  plugins: [react(), {
    name: "shared-admin-firebase",
    transformIndexHtml: {
      order: "pre",
      handler(html, context) {
        if (!context.filename.endsWith("/admin/index.html")) return html;
        return html.replace(/\/\* BEGIN STANDALONE FIREBASE \*\/[\s\S]*?\/\* END STANDALONE FIREBASE \*\//, sharedFirebase);
      }
    }
  }],
  build: {rollupOptions: {input: {website:"index.html",admin:"admin/index.html"}}}
});
