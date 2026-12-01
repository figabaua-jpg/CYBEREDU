
  // Import the functions you need from the SDKs you need
  import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
  // TODO: Add SDKs for Firebase products that you want to use
  // https://firebase.google.com/docs/web/setup#available-libraries

  // Your web app's Firebase configuration
  const firebaseConfig = {
    apiKey: "AIzaSyBbhljyk0t_qdtnbEzFmpR3Cs2CQorPrmU",
    authDomain: "cyberedu-ac333.firebaseapp.com",
    projectId: "cyberedu-ac333",
    storageBucket: "cyberedu-ac333.firebasestorage.app",
    messagingSenderId: "331723327835",
    appId: "1:331723327835:web:d92cf94ecae5a50df9727e"
  };

  // Initialize Firebase
  
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

console.log("CYBEREDU: Firebase initialized");

