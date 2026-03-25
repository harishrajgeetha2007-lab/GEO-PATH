// --- AUTH HANDLER ---
const authOverlay = document.getElementById('auth-overlay');
const appContainer = document.getElementById('app-container');
const loginForm = document.getElementById('login-form');
const authError = document.getElementById('auth-error');
const btnLogout = document.getElementById('btn-logout');

// Tab Switching Logic
window.currentAuthTab = 'user';
const tabUser = document.getElementById('tab-user');
const tabAdmin = document.getElementById('tab-admin');
const userActions = document.getElementById('user-actions');
const adminActions = document.getElementById('admin-actions');

if(tabUser && tabAdmin) {
    tabUser.addEventListener('click', () => {
        window.currentAuthTab = 'user';
        tabUser.style.background = 'var(--primary-color)';
        tabUser.style.color = 'white';
        tabAdmin.style.background = 'rgba(0,0,0,0.4)';
        tabAdmin.style.color = 'var(--text-muted)';
        userActions.classList.remove('hidden');
        adminActions.classList.add('hidden');
        authError.textContent = "";
    });
    
    tabAdmin.addEventListener('click', () => {
        window.currentAuthTab = 'admin';
        tabAdmin.style.background = 'var(--accent-color)';
        tabAdmin.style.color = '#333';
        tabUser.style.background = 'rgba(0,0,0,0.4)';
        tabUser.style.color = 'var(--text-muted)';
        adminActions.classList.remove('hidden');
        userActions.classList.add('hidden');
        authError.textContent = "";
    });
}

// Email/Password login
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    authError.textContent = "";
    
    // Assign Admin role based on active tab
    window.userRole = window.currentAuthTab;

    if (window.isMockAuth) {
        // Mock Login for demonstration without API keys
        console.log("Mock Login Success", email, "Role:", window.userRole);
        showApp();
        if(window.showToast) window.showToast(`Login Success`, `Welcome back, ${window.userRole}!`, "success");
        return;
    }

    try {
        await window.firebaseAuth.signInWithEmailAndPassword(email, password);
        showApp();
    } catch (error) {
        // Fallback to Create User if doesn't exist (Hackathon convenience)
        if(error.code === 'auth/user-not-found') {
            try {
                await window.firebaseAuth.createUserWithEmailAndPassword(email, password);
                showApp();
            } catch (err) {
                authError.textContent = err.message;
            }
        } else {
            authError.textContent = error.message;
        }
    }
});

// Dual Demo Login Buttons
const btnUserDemo = document.getElementById('btn-login-user-demo');
if(btnUserDemo) {
    btnUserDemo.addEventListener('click', () => {
        window.isMockAuth = true;
        window.userRole = 'user';
        console.log("User Demo Login Invoked");
        showApp();
        if(window.showToast) window.showToast("User Login Success", "Welcome to GEO-PATH standard tracking.", "success");
    });
}

const btnAdminDemo = document.getElementById('btn-login-admin-demo');
if(btnAdminDemo) {
    btnAdminDemo.addEventListener('click', () => {
        window.isMockAuth = true;
        window.userRole = 'admin';
        console.log("Admin Demo Login Invoked");
        showApp();
        if(window.showToast) window.showToast("Admin Login Success", "Welcome! Full fleet control unlocked.", "success");
    });
}

// Google Login
document.getElementById('btn-google-login').addEventListener('click', async () => {
    authError.textContent = "";
    window.userRole = 'user'; // Google implies standard user

    if (window.isMockAuth) {
        console.log("Mock Google Login Success");
        showApp();
        if(window.showToast) window.showToast("Google Login Success", "Welcome user!", "success");
        return;
    }

    const provider = new firebase.auth.GoogleAuthProvider();
    try {
        await window.firebaseAuth.signInWithPopup(provider);
        showApp();
    } catch (error) {
        authError.textContent = error.message;
    }
});

// Logout
btnLogout.addEventListener('click', async () => {
    if (window.isMockAuth) {
        hideApp();
        return;
    }
    
    try {
        await window.firebaseAuth.signOut();
        hideApp();
    } catch (error) {
        console.error("Logout Error", error);
    }
});

// Check Auth State on Load
if (!window.isMockAuth) {
    window.firebaseAuth.onAuthStateChanged((user) => {
        if (user) {
            showApp();
        } else {
            hideApp();
        }
    });
}

function showApp() {
    authOverlay.classList.add('hidden');
    // Reveal all UI elements over the map
    document.querySelectorAll('.ui-element').forEach(el => el.classList.remove('hidden'));
    
    // Role Authorization Logic
    const btnConductor = document.getElementById('btn-conductor');
    if(window.userRole === 'admin') {
        if(btnConductor) {
            btnConductor.style.display = 'flex'; // Card uses flex layout usually
            btnConductor.classList.remove('hidden');
        }
    } else {
        if(btnConductor) {
            btnConductor.style.display = 'none';
            btnConductor.classList.add('hidden');
        }
    }
    
    // Trigger map resize since it might have been constrained
    if(window.map) {
        window.map.invalidateSize();
    }
}

function hideApp() {
    authOverlay.classList.remove('hidden');
    // Hide UI elements to keep focus on Login Card natively overlaying the Map
    document.querySelectorAll('.ui-element').forEach(el => el.classList.add('hidden'));
}
