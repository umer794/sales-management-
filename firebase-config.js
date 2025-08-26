
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBfyGovveb6hGxEsIhey63E7XEOw0sMNTY",
  authDomain: "class-b0b78.firebaseapp.com",
  projectId: "class-b0b78",
  storageBucket: "class-b0b78.appspot.com",
  messagingSenderId: "783046565885",
  appId: "1:783046565885:web:bdc57f80c40c1507e98394",
  measurementId: "G-XJGYQEW2VP"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app); 

export { app, auth, db };


