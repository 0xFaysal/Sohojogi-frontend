<div align="center">

# সহযোগী (SOHOJOGI)

### Your Trust, Our Promise | বিশ্বাসে মিলায় বিশ্বাস

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.0-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![GSAP](https://img.shields.io/badge/GSAP-3.13-88CE02?style=for-the-badge&logo=greensock)](https://greensock.com/gsap/)
[![Zustand](https://img.shields.io/badge/Zustand-5.0-orange?style=for-the-badge)](https://zustand-demo.pmnd.rs/)

**A Bangladeshi fintech platform that converts informal store credit ("Baki") into portable, verifiable credit scores.**

[Live Demo](#) · [Report Bug](https://github.com/0xFaysal/Sohojogi-frontend/issues) · [Request Feature](https://github.com/0xFaysal/Sohojogi-frontend/issues)

</div>

---

## 📋 Table of Contents

- [About The Project](#-about-the-project)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Getting Started](#-getting-started)
- [Project Structure](#-project-structure)
- [Available Scripts](#-available-scripts)
- [Roadmap](#-roadmap)
- [Contributing](#-contributing)
- [License](#-license)
- [Contact](#-contact)

---

## 🎯 About The Project

**SOHOJOGI (সহযোগী)** — meaning "Companion/Helper" in Bengali — is a fintech platform designed to solve a critical problem in Bangladesh's informal economy.

### The Problem

- Informal credit ("Baki") is widespread, but trust is local and non-portable
- Users with perfect repayment history at one shop are unknown at another
- Paper "khata" ledgers are prone to loss, errors, and lack analytics
- Banks lack data to serve unbanked populations

### Our Solution

SOHOJOGI transforms informal repayment behavior into a digital, portable credit profile:

- 📒 **Digital Khata** — Replace paper ledgers with structured transactions
- 📊 **Credit Score** — Generate 300-850 score from behavior-based features
- ✅ **Instant Verification** — Shops can verify customers across the network
- 💳 **Secure Payments** — Integrated payment gateway (SSL Commerz)
- 🏦 **Micro-loan Access** — Connect users with banks and MFIs

---

## ✨ Features

### 🎨 Premium UI/UX

- **Smooth Scrolling** — GSAP ScrollSmoother for buttery-smooth experience
- **Dark/Light Mode** — Beautiful themed interfaces with gradient backgrounds
- **Multi-language** — Full Bengali (বাংলা) and English support
- **Responsive Design** — Mobile-first approach

### ⚡ Performance

- **GSAP Animations** — 60fps parallax, scroll-triggered reveals
- **Optimized Loading** — Preloader with seamless transitions
- **Turbopack** — Lightning-fast development builds

### 🔐 Security Ready

- JWT authentication architecture
- Role-based access control (User, Shop, Bank, Admin)
- Secure payment integration

---

## 🛠️ Tech Stack

| Category | Technology |
|----------|------------|
| **Framework** | [Next.js 16](https://nextjs.org/) (App Router, Turbopack) |
| **Styling** | [Tailwind CSS 4](https://tailwindcss.com/) |
| **State Management** | [Zustand 5.0](https://zustand-demo.pmnd.rs/) with persist |
| **Animations** | [GSAP 3.13](https://greensock.com/) + ScrollTrigger + ScrollSmoother |
| **Language** | JavaScript (ES6+) |
| **Fonts** | Inter, Space Grotesk, Poppins |

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18.17 or later
- npm, yarn, pnpm, or bun

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/0xFaysal/Sohojogi-frontend.git
   cd Sohojogi-frontend
   ```

2. **Install dependencies**

   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

3. **Run development server**

   ```bash
   npm run dev
   ```

4. **Open in browser**

   Navigate to [http://localhost:3000](http://localhost:3000)

---

## 📁 Project Structure

```
frontend/
├── public/
│   └── bank_logos/              # Partner bank SVG logos
├── src/
│   ├── app/
│   │   ├── globals.css          # Global styles & CSS variables
│   │   ├── layout.js            # Root layout
│   │   └── page.js              # Home page
│   ├── components/
│   │   ├── common/
│   │   │   ├── AppShell.jsx     # App wrapper with preloader
│   │   │   ├── Logo.jsx         # Brand logo
│   │   │   ├── Preloader.jsx    # Animated loading screen
│   │   │   ├── SmoothScroll.jsx # GSAP smooth scroll wrapper
│   │   │   └── ThemeProvider.jsx
│   │   ├── layout/
│   │   │   ├── Hero.jsx         # Hero section with parallax
│   │   │   └── Navbar.jsx       # Responsive navigation
│   │   ├── sections/
│   │   │   └── BankPartners.jsx # Partners marquee section
│   │   └── ui/                  # Reusable UI components
│   ├── hooks/
│   │   └── useLang.js           # Translation hook
│   ├── lib/
│   │   └── translations.js      # i18n strings (EN/BN)
│   ├── services/                # API services
│   ├── store/
│   │   ├── uiStore.js           # UI state (theme, lang)
│   │   └── userStore.js         # User authentication state
│   └── utils/                   # Utility functions
├── PROGRESS.md                  # Development progress log
├── SOHOJOGI_Project_Idea.md     # Full project specification
└── package.json
```

---

## 📜 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server with Turbopack |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

---

## 🗺️ Roadmap

### Phase 1: Landing Page ✅ (Current)

- [x] Project setup & configuration
- [x] Theme system (dark/light)
- [x] Multi-language support (EN/BN)
- [x] Navbar with scroll animations
- [x] Hero section with parallax
- [x] Bank partners marquee
- [x] Premium smooth scrolling
- [ ] Features section
- [ ] How it works section
- [ ] Testimonials
- [ ] Footer

### Phase 2: Authentication

- [ ] Login/Register pages
- [ ] OTP verification
- [ ] JWT authentication
- [ ] Protected routes

### Phase 3: User Dashboard

- [ ] Credit score display
- [ ] Transaction history
- [ ] Payment interface
- [ ] Profile management

### Phase 4: Shop Portal

- [ ] Digital khata interface
- [ ] Customer verification
- [ ] Analytics dashboard

### Phase 5: Advanced Features

- [ ] Bank/MFI portal
- [ ] Loan marketplace
- [ ] Real-time chat (Socket.io)
- [ ] Admin panel

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is proprietary software. All rights reserved.

---

## 📬 Contact

**Faysal Hossain** — [@0xFaysal](https://github.com/0xFaysal)

Project Link: [https://github.com/0xFaysal/Sohojogi-frontend](https://github.com/0xFaysal/Sohojogi-frontend)

---

<div align="center">

**Built with ❤️ for Bangladesh**

*Turning everyday honesty into portable trust*

</div>
