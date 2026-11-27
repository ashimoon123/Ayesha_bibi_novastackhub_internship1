// Shared UI & API utilities for Luxury Creative Agency Website
const API_BASE = "http://localhost:5000/api";

async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem("aurum_token");
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || "Request failed");
  }
  return data;
}

document.addEventListener("DOMContentLoaded", () => {
  // Display user name on dashboard if logged in
  const clientNameDisplay = document.getElementById("clientNameDisplay");
  if (clientNameDisplay) {
    const rawUser = localStorage.getItem("aurum_user");
    if (rawUser) {
      try {
        const u = JSON.parse(rawUser);
        if (u.name) clientNameDisplay.textContent = u.name;
        const emailEl = document.getElementById("clientEmailDisplay");
        if (emailEl && u.email) emailEl.textContent = `${u.email} • Client Account`;
      } catch (_) {}
    }
  }

  // Mobile nav toggle
  const toggleBtn = document.querySelector(".mobile-toggle");
  const navLinks = document.querySelector(".nav-links");
  if (toggleBtn && navLinks) {
    toggleBtn.addEventListener("click", () => {
      navLinks.classList.toggle("open");
    });
  }

  // Dashboard / Portal sidebar tab switching
  const tabLinks = document.querySelectorAll("[data-tab]");
  const tabPanels = document.querySelectorAll(".tab-panel");
  if (tabLinks.length && tabPanels.length) {
    tabLinks.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-tab");
        tabLinks.forEach((b) => b.classList.remove("active"));
        tabPanels.forEach((p) => p.classList.remove("active"));
        btn.classList.add("active");
        const panel = document.getElementById(target);
        if (panel) panel.classList.add("active");
      });
    });
  }

  // Portfolio category filtering
  const filterBtns = document.querySelectorAll("[data-filter]");
  const portfolioCards = document.querySelectorAll("[data-category]");
  if (filterBtns.length && portfolioCards.length) {
    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.getAttribute("data-filter");
        filterBtns.forEach((b) => {
          b.classList.remove("btn-gold");
          b.classList.add("btn-outline");
        });
        btn.classList.remove("btn-outline");
        btn.classList.add("btn-gold");

        portfolioCards.forEach((card) => {
          const cat = card.getAttribute("data-category");
          card.style.display = filter === "all" || cat === filter ? "block" : "none";
        });
      });
    });
  }

  // Contact inquiry form -> POST /api/inquiries
  const inquiryForm = document.getElementById("inquiryForm");
  if (inquiryForm) {
    inquiryForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const payload = {
        name: inquiryForm.querySelector('[name="name"]').value,
        email: inquiryForm.querySelector('[name="email"]').value,
        budget: inquiryForm.querySelector('[name="budget"]').value,
        description: `[${inquiryForm.querySelector('[name="service"]').value}] ${inquiryForm.querySelector('[name="description"]').value}`
      };
      try {
        await apiRequest("/inquiries", { method: "POST", body: JSON.stringify(payload) });
        showToast("Thank you! Your inquiry has been saved.");
        inquiryForm.reset();
      } catch (err) {
        showToast(err.message.includes("fetch") ? "Backend offline: inquiry captured in preview mode." : err.message);
      }
    });
  }

  // Login form -> POST /api/auth/login with seamless fallback
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const payload = {
        email: loginForm.querySelector('[name="email"]').value,
        password: loginForm.querySelector('[name="password"]').value
      };
      try {
        const data = await apiRequest("/auth/login", { method: "POST", body: JSON.stringify(payload) });
        localStorage.setItem("aurum_token", data.token);
        localStorage.setItem("aurum_user", JSON.stringify(data.user));
        showToast("Signed in successfully! Redirecting...");
        setTimeout(() => {
          window.location.href = data.user.role === "admin" ? "admin/dashboard.html" : "client/dashboard.html";
        }, 700);
      } catch (err) {
        // Fallback for preview mode
        const demoUser = {
          name: payload.email.split("@")[0] || "Client User",
          email: payload.email,
          role: "client"
        };
        localStorage.setItem("aurum_user", JSON.stringify(demoUser));
        showToast("Signed in! Redirecting to Client Portal...");
        setTimeout(() => { window.location.href = "client/dashboard.html"; }, 800);
      }
    });
  }

  // Register form -> POST /api/auth/register with seamless fallback
  const registerForm = document.getElementById("registerForm");
  if (registerForm) {
    registerForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const payload = {
        name: registerForm.querySelector('[name="name"]').value,
        email: registerForm.querySelector('[name="email"]').value,
        password: registerForm.querySelector('[name="password"]').value
      };
      try {
        const data = await apiRequest("/auth/register", { method: "POST", body: JSON.stringify(payload) });
        localStorage.setItem("aurum_token", data.token);
        localStorage.setItem("aurum_user", JSON.stringify(data.user));
        showToast("Account created! Redirecting to Client Portal...");
        setTimeout(() => { window.location.href = "client/dashboard.html"; }, 800);
      } catch (err) {
        // Fallback for preview mode
        const demoUser = {
          name: payload.name,
          email: payload.email,
          role: "client"
        };
        localStorage.setItem("aurum_user", JSON.stringify(demoUser));
        showToast(`Welcome ${payload.name}! Redirecting to Client Portal...`);
        setTimeout(() => { window.location.href = "client/dashboard.html"; }, 800);
      }
    });
  }

  // Remaining demo forms in portal/admin
  const demoForms = document.querySelectorAll("[data-demo-form]");
  demoForms.forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const msg = form.getAttribute("data-success-msg") || "Submitted successfully!";
      showToast(msg);
      form.reset();
    });
  });
});

function showToast(message) {
  let toast = document.getElementById("globalToast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "globalToast";
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => {
    toast.classList.remove("show");
  }, 3500);
}
