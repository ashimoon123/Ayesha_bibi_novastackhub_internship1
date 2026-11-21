# 🍽️ COMSATS Cafeteria Management System

[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-8.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-Express_5-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Supabase](https://img.shields.io/badge/Supabase-Database_%26_Auth-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.io/)
[![Deployment](https://img.shields.io/badge/Deployment-Vercel-black?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com/)

A comprehensive, role-based campus dining and cafeteria management platform built for **COMSATS University**. Designed to streamline campus food services, eliminate lunch rush queues, manage real-time kitchen orders, and provide complete administrative oversight.

---

## 🌐 Live Demo & Credentials

🔗 **Live Deployment:** [https://comsats-cafeteria.vercel.app](https://comsats-cafeteria.vercel.app)

| Portal | Demo URL | Email / Username | Password |
| :--- | :--- | :--- | :--- |
| **🛡️ Admin Portal** | [/admin/login](https://comsats-cafeteria.vercel.app/admin/login) | `amnashakeel606@gmail.com` | `12345` |
| **🎓 Student Portal** | [/student/login](https://comsats-cafeteria.vercel.app/student/login) | `student@culinary.edu` | `12345` |
| **👨‍🍳 Cafeteria Portal** | [/cafeteria/login](https://comsats-cafeteria.vercel.app/cafeteria/login) | `cafe@culinary.edu` | `12345` |

---

## 🚀 Key Features by Portal

### 1. 🎓 Student Experience
- **Public & Authenticated Menu Browsing:** Explore items by campus cafeteria, filter by categories, live search, and view dietary badges (🌱 Vegetarian, 🥩 Non-Veg, 🌶️ Spicy, 🥜 Nut-Free).
- **Scheduled Pickup Slots:** Choose specific pickup time intervals (e.g., 12:00 PM – 12:30 PM) during checkout with real-time capacity and congestion warnings.
- **Cart & Order Management:** Add customized quantities, apply deals, and choose cash on pickup or digital payment.
- **Live Order Status Tracker:** Multi-stage visual stepper (`Placed` ➔ `Confirmed` ➔ `Preparing` ➔ `Ready` ➔ `Completed`).
- **Interactive Ratings & Feedback:** Rate dishes and leave cafeteria reviews once orders are completed.
- **Account Security:** Full password reset via secure email OTP token with rate-limiting protection.

### 2. 👨‍🍳 Cafeteria Staff Portal
- **Real-Time Order Kanban:** Instant notification and status updates for orders (`Pending`, `Accept`, `Mark Ready`, `Deliver`).
- **Slot-Wise Peak Traffic Chart:** Visual peak-hour workload distribution across pickup slots for kitchen prep optimization.
- **Menu Management:** Dynamic addition and editing of dishes, pricing, inventory stock availability, and dietary tags.
- **Daily Specials & Deals:** Schedule and promote limited-time combo offers.
- **Financial & Settlement Reports:** Daily billing records, payment status, and exportable order histories (PDF/CSV).

### 3. 🛡️ Admin & Campus Governance
- **Student & Staff User Management:** Approve pending registrations and control role permissions.
- **Cafeteria Onboarding:** Register new campus vendors, assign location points, and configure operational hours.
- **Campus Analytics Dashboard:** Campus-wide revenue, order volumes, peak cafeteria traffic, and customer ratings.

---

## 🛠️ Technology Stack

- **Frontend:**
  - React 19 with Vite
  - Tailwind CSS + `@tailwindcss/forms` + `@tailwindcss/container-queries`
  - Framer Motion (Smooth UI interactions and transitions)
  - Lucide React (Icons)
  - React Helmet Async (Dynamic SEO & Social Meta)
  - Date-fns, PapaParse, jsPDF & jsPDF-AutoTable (PDF & CSV export)

- **Backend:**
  - Node.js & Express.js (RESTful APIs with modular routes)
  - Supabase PostgreSQL (Relational schema, row-level policies, and real-time triggers)
  - JWT (JSON Web Tokens) & Bcrypt password encryption
  - Brevo (Sendinblue) API for transaction emails & OTP delivery
  - Node-Cron (Automated daily specials and cleanup routines)

---

## 📸 Screenshots Showcase

<div align="center">
  <img src="https://github.com/user-attachments/assets/3fc79cab-57e2-44de-9aed-e18f59d3cf4c" alt="Landing Page Hero" width="90%" />
</div>

<details>
<summary><b>Click to View More Screenshots</b></summary>

### Student Portal & Menu
<p align="center">
  <img src="https://github.com/user-attachments/assets/a7a725c4-d3c6-49a4-bead-1be1beff55a4" width="80%" alt="Student Portal" />
  <img src="https://github.com/user-attachments/assets/18fcd263-b5b0-4240-bb7a-f59810e090b9" width="80%" alt="Student Menu" />
</p>

### Admin Analytics & Governance
<p align="center">
  <img src="https://github.com/user-attachments/assets/cfd8f367-7b30-498c-8b2a-42e294c05547" width="80%" alt="Admin Dashboard" />
  <img src="https://github.com/user-attachments/assets/d19df104-5ab8-4bfa-942b-4d271ccf0bc1" width="80%" alt="Admin Orders" />
</p>

### Cafeteria Staff Management
<p align="center">
  <img src="https://github.com/user-attachments/assets/3642ad05-ec60-4706-8da4-21b0d7969a3e" width="80%" alt="Staff Dashboard" />
  <img src="https://github.com/user-attachments/assets/fd3529f7-dc4b-41f5-98dd-04551ed96443" width="80%" alt="Staff Menu Management" />
</p>
</details>

---

## 📂 Project Structure

```text
Cafeteria-Mangament-System/
├── Cafeteria-Mangament-System-main/
│   └── cafeteria-project/
│       ├── api/                   # Serverless endpoints (robots, sitemap)
│       ├── backend/
│       │   ├── config/            # Brevo email configuration
│       │   ├── middleware/        # JWT auth guards (student, cafeteria, admin)
│       │   ├── routes/            # REST API route handlers
│       │   ├── utils/             # Notification service, pickup slots, rate limiters
│       │   └── server.js          # Express app entry point
│       ├── src/
│       │   ├── assets/            # Logos, banners, avatars
│       │   ├── components/        # Modals, slot selectors, dietary badges, charts
│       │   ├── pages/
│       │   │   ├── admin/         # Admin dashboard, students, cafeterias, orders
│       │   │   ├── cafeteria/     # Kitchen order board, menu, deals, reports
│       │   │   └── student/       # Cart, checkout, tracking, cafeteria browse
│       │   ├── seo/               # SEO meta configurations
│       │   ├── utils/             # Dietary tag helpers and formatters
│       │   └── App.jsx            # Main route definition
│       ├── supabase/              # SQL migrations & schema
│       ├── package.json           # Frontend dependencies
│       └── vite.config.js         # Vite configuration
└── README.md                      # Project documentation
```

---

## 💻 Local Setup & Installation

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [Git](https://git-scm.com/)
- [Supabase](https://supabase.com/) account & project

### 1. Clone the Repository
```bash
git clone https://github.com/ashimoon123/Ayesha_bibi_novastackhub_internship1.git
cd Ayesha_bibi_novastackhub_internship1/Cafeteria-Mangament-System-main/Cafeteria-Mangament-System-main/cafeteria-project
```

### 2. Configure Environment Variables
Create a `.env` file in `cafeteria-project/` and `cafeteria-project/backend/`:
```env
# Supabase
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# Backend & JWT
PORT=5000
JWT_SECRET=your_jwt_secret_key
BREVO_API_KEY=your_brevo_smtp_api_key
```

### 3. Backend Setup
```bash
cd backend
npm install
npm start
```
*Backend runs on `http://localhost:5000`.*

### 4. Frontend Setup
Open a new terminal:
```bash
npm install
npm run dev
```
*Frontend runs on `http://localhost:5173`.*

---

## 🔒 Security & Optimization Highlights
- **Rate-Limited Authentication:** In-memory sliding-window protection against brute-force login attempts.
- **Secure Password Resets:** Hashed verification tokens with strict 15-minute expirations.
- **Dietary Safety:** Real-time allergen and preference badges across menus.
- **Congestion Management:** Dynamic pickup slot thresholding preventing kitchen overcrowding.

---

## 📄 License
This project is developed for educational and academic management under the **MIT License**.
