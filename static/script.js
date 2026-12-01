const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");
const dashboardView = document.getElementById("dashboard-view");
const toggleLink = document.getElementById("toggle-link");
const toggleText = document.getElementById("toggle-text");
const toggleFooter = document.getElementById("toggle-footer");
const formTitle = document.getElementById("form-title");
const formSubtitle = document.getElementById("form-subtitle");
const alertBox = document.getElementById("alert-box");

let isLoginMode = true;

function showAlert(message, type) {
    alertBox.textContent = message;
    alertBox.className = `alert ${type}`;
}

function clearAlert() {
    alertBox.className = "alert hidden";
}

// Toggle Login / Register views
toggleLink.addEventListener("click", (e) => {
    e.preventDefault();
    clearAlert();
    isLoginMode = !isLoginMode;

    if (isLoginMode) {
        loginForm.classList.remove("hidden");
        registerForm.classList.add("hidden");
        formTitle.textContent = "Welcome Back";
        formSubtitle.textContent = "Sign in to access your cloud workspace";
        toggleText.textContent = "Don't have an account?";
        toggleLink.textContent = "Create one";
    } else {
        loginForm.classList.add("hidden");
        registerForm.classList.remove("hidden");
        formTitle.textContent = "Create Account";
        formSubtitle.textContent = "Register to store your profile in Supabase";
        toggleText.textContent = "Already have an account?";
        toggleLink.textContent = "Sign in";
    }
});

// Show/Hide Password Eye Icon
document.querySelectorAll(".toggle-pw").forEach((icon) => {
    icon.addEventListener("click", () => {
        const input = document.getElementById(icon.dataset.target);
        if (input.type === "password") {
            input.type = "text";
            icon.classList.replace("fa-eye", "fa-eye-slash");
        } else {
            input.type = "password";
            icon.classList.replace("fa-eye-slash", "fa-eye");
        }
    });
});

// Handle Login Submit
loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearAlert();
    const email = document.getElementById("login-email").value;
    const password = document.getElementById("login-password").value;

    const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
    });
    const data = await res.json();

    if (data.success) {
        document.getElementById("logged-user").textContent = data.user;
        loginForm.classList.add("hidden");
        toggleFooter.classList.add("hidden");
        dashboardView.classList.remove("hidden");
        formTitle.textContent = "Dashboard";
        formSubtitle.textContent = "Connected to Supabase PostgreSQL";
    } else {
        showAlert(data.message, "error");
    }
});

// Handle Register Submit
registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearAlert();
    const full_name = document.getElementById("reg-name").value;
    const email = document.getElementById("reg-email").value;
    const password = document.getElementById("reg-password").value;

    const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ full_name, email, password })
    });
    const data = await res.json();

    if (data.success) {
        document.getElementById("logged-user").textContent = data.user;
        registerForm.classList.add("hidden");
        toggleFooter.classList.add("hidden");
        dashboardView.classList.remove("hidden");
        formTitle.textContent = "Dashboard";
        formSubtitle.textContent = "Account created in Supabase PostgreSQL";
    } else {
        showAlert(data.message, "error");
    }
});

// Handle Logout
document.getElementById("logout-btn").addEventListener("click", async () => {
    await fetch("/api/logout", { method: "POST" });
    dashboardView.classList.add("hidden");
    loginForm.classList.remove("hidden");
    toggleFooter.classList.remove("hidden");
    formTitle.textContent = "Welcome Back";
    formSubtitle.textContent = "Sign in to access your cloud workspace";
    showAlert("Signed out successfully.", "success");
});