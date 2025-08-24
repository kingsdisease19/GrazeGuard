// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getDatabase } from "firebase/database";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDqYaCsFpBnXXZuoUk_ErzgE1RAzzqOYhk",
  authDomain: "grazegaurd-project.firebaseapp.com",
  databaseURL: "https://grazegaurd-project-default-rtdb.firebaseio.com",
  projectId: "grazegaurd-project",
  storageBucket: "grazegaurd-project.firebasestorage.app",
  messagingSenderId: "410012371039",
  appId: "1:410012371039:web:1b89cb8095af357ad0f3ea",
  measurementId: "G-8SHRTLEDGB"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const database = getDatabase(app);

// Export the database instance
export { database };