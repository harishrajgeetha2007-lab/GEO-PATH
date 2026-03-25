// Firebase Configuration Placeholder
const firebaseConfig = {
    apiKey: "YOUR_FIREBASE_API_KEY",
    authDomain: "your-project-id.firebaseapp.com",
    projectId: "your-project-id",
    storageBucket: "your-project-id.appspot.com",
    messagingSenderId: "your-messaging-id",
    appId: "your-app-id"
};

// Initialize Firebase with fallback
window.isMockAuth = false;
let app, auth, db;

try {
    if (firebaseConfig.apiKey === "YOUR_FIREBASE_API_KEY") {
        throw new Error("Default API Key detected.");
    }
    // Initialize standard Firebase
    app = firebase.initializeApp(firebaseConfig);
    auth = firebase.auth();
    db = firebase.firestore();
    console.log("Firebase initialized successfully.");
} catch (error) {
    console.warn("Firebase initialization failed or keys missing. Falling back to Mock Mode for demonstration.", error);
    window.isMockAuth = true;
}

window.firebaseApp = app;
window.firebaseAuth = auth;
window.firebaseDb = db;
