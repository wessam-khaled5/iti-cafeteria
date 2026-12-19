# ☕ ITI Cafeteria Management System

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-432818?style=for-the-badge&logo=vercel&logoColor=white)](https://demo-swart-omega.vercel.app)
[![GitHub Repo](https://img.shields.io/badge/Source%20Code-GitHub-d4a373?style=for-the-badge&logo=github&logoColor=432818)](https://github.com/wessam-khaled5/iti-cafeteria)

> 🌐 **Try the Live Interactive Demo:** [https://demo-swart-omega.vercel.app](https://demo-swart-omega.vercel.app)

A full-stack **PHP & MySQL** cafeteria ordering and administration web application built with an MVC architecture — plus an **interactive client-side portfolio demo** deployed on **Vercel**.

## ✨ Key Features

### Customer Experience
- **Morning Brews Menu** with real product imagery and availability status
- **Interactive Tray (Cart)** with live totals, quantity controls, notes, and room delivery selection
- **Order History (`My Orders`)** with date filtering and order cancellation for processing orders
- **User Authentication & Profile Management** (Sign Up, Login, Forgot Password, Profile Update)

### Admin Dashboard
- **Overview Analytics** (products count, availability breakdown, recent orders, revenue)
- **Orders Queue** with real-time status progression (`processing` → `out for delivery` → `delivered`)
- **Manual Order Creation** on behalf of cafeteria customers
- **Checks & Spending Reports** filtered by date range and user
- **Products & Users CRUD** including instant availability toggling

## 🗂️ Repository Structure

```text
├── Project_PHP/       # Full-stack PHP & MySQL (MVC) application
│   ├── app/           # Controllers, Models, Middleware
│   ├── config/        # Database connection & SQL setup script
│   ├── public/        # Static assets & uploaded images
│   ├── routes/        # Application route handlers
│   └── Views/         # Customer & Admin PHP views
└── demo/              # Interactive static demo for Vercel / Portfolio / LinkedIn
```

## 🚀 Running the Full PHP + MySQL App Locally (XAMPP)
1. Copy or keep `Project_PHP/` inside `xampp/htdocs/project_php/`.
2. Start **Apache** and **MySQL** in XAMPP.
3. Open `http://localhost/project_php/Project_PHP/`.
   - The database (`cafeteria`) and seed data are automatically created from `Project_PHP/config/database_setup.sql` on first connection.
4. **Default Demo Credentials:**
   - **Admin:** `admin@gmail.com`
   - **Customer:** `user@gmail.com`

## 🌐 Deploying the Interactive Demo to Vercel
The `demo/` folder mirrors the full UI and user flows using `localStorage` so recruiters and visitors can test both the **Customer View** and **Admin Dashboard** instantly without a backend server.

- **Root Directory:** `demo`
- **Framework Preset:** `Other` (no build command needed)

---

Built with ❤️ by [wessam-khaled5](https://github.com/wessam-khaled5)
