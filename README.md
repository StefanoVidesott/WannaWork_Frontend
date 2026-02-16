<div align="center">
  <h1>🎓 WannaWork - Frontend SPA</h1>

  <p>
    <img src="https://img.shields.io/badge/Vue.js-35495E?style=for-the-badge&logo=vue.js&logoColor=4FC08D" alt="Vue.js" />
    <img src="https://img.shields.io/badge/Vite-B73BFE?style=for-the-badge&logo=vite&logoColor=FFD62E" alt="Vite" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/Pinia-F6D365?style=for-the-badge&logo=vue.js&logoColor=black" alt="Pinia" />
  </p>

  <p><em>Single Page Application for the WannaWork platform - Software Engineering Course (UniTN A.Y. 2025/2026)</em></p>
</div>

---

This repository contains the frontend client for the **WannaWork** platform. It is a modern, responsive **Single Page Application (SPA)** designed to provide distinct user experiences for two types of users: **Students** (searching for jobs) and **Employers** (recruiting candidates).

The application implements a strict **Role-Based Access Control (RBAC)** system using Vue Router guards to protect private dashboards and dynamically adapt the UI.

> [!NOTE]
> This project relies on the [WannaWork Backend API](https://github.com/StefanoVidesott/WannaWork_App) to function correctly.

## 🚀 Tech Stack

* **Core Framework:** Vue.js 3 (Composition API)
* **Build Tool & Bundler:** Vite
* **Routing:** Vue Router
* **State Management:** Pinia
* **Styling:** TailwindCSS & DaisyUI (Utility-first CSS & UI Components)
* **Networking:** Axios (HTTP client for API requests)
* **Date Formatting:** date-fns

---

## 🛠️ How to run locally

### 1. Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### 2. Clone and Install
Clone the repository and install the required NPM packages:
```bash
git clone [https://github.com/StefanoVidesott/WannaWork_Frontend.git](https://github.com/StefanoVidesott/WannaWork_Frontend.git)
cd WannaWork_Frontend
npm install
```

### 3. Configure the `.env` File

Create a `.env` file in the root directory of the project. Vite requires custom environment variables to be prefixed with `VITE_`.

Define the Base URL pointing to your running backend instance:

```env
# Local Development Backend
VITE_API_BASE_URL=http://localhost:8080/api/v1
```

### 4. Start the Development Server

Launch the Vite development server with Hot-Module Replacement (HMR):

```bash
npm run dev
```

The application will be available at `http://localhost:5173`.

### 5. Build for Production

To compile and minify the application for production deployment:

```bash
npm run build
```

This will generate an optimized `dist/` folder ready to be served by Nginx or any static hosting service.

---

## 📂 Project Structure

The codebase is modularly organized to separate global configuration, reusable components, and role-specific views:

```text
WannaWork_Frontend/
├── public/               # Static assets
├── src/
│   ├── assets/           # Application images and SVG icons
│   ├── components/       # Reusable UI components (e.g., StudentNavbar, EmployerNavbar)
│   ├── router/           # Vue Router configuration & Navigation Guards (index.js)
│   ├── stores/           # Pinia global state management (auth.js)
│   ├── views/            # Main application pages
│   │   ├── auth/         # Email verification flow
│   │   ├── employer/     # Employer dashboard, offer creation, candidate screening
│   │   ├── register/     # Onboarding forms for both roles
│   │   ├── student/      # Student dashboard, applications, availability profile
│   │   ├── LoginView.vue # Main entry point
│   │   └── NotFoundView.vue # Catch-all 404 page
│   ├── App.vue           # Root component
│   ├── main.js           # Vue application initialization
│   └── style.css         # Tailwind directives and global styles
├── index.html            # Main HTML template
├── vite.config.js        # Vite bundler configuration
└── package.json
```

---

## 👥 Authors

* **Stefano Videsott**
* **Alessandro Como**
* **Thabo Biagetti**
