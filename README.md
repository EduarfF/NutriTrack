# 🥗 NutriTrack — AI-Powered Nutrition & Diet Tracking Web App

NutriTrack is a full-stack web application for daily nutrition monitoring, macronutrient analytics, and personalized dietary recommendations powered by the OpenAI API.

## ✨ Key Features

- **User Profile & Biometrics:** Configure personal parameters (weight, height, date of birth, gender), daily activity level, fitness goals (weight loss, maintenance, muscle gain), and food allergies or intolerances.
- **🤖 AI Meal Estimation & Feedback:** Log meals using free-text descriptions and portion weights. The OpenAI API integration estimates calories (including realistic ranges) and macronutrients (protein, fats, carbohydrates), lets users review and edit values before saving, and generates tailored dietary advice.
- **⚠️ Allergen Detection:** Automatically cross-checks logged meals against user-defined allergens in the profile and highlights potential triggers with visual alerts in the food diary.
- **📅 Interactive Food Diary & Calendar:** Browse and log meals by date with real-time circular progress indicators toward daily calorie and macro targets.
- **📊 Nutrition Analytics:** View 7-day consumption reports with daily averages and macronutrient distribution charts.
- **🌐 Multilingual UI:** Built-in localization support (`i18n`) for seamless language switching.

## 🛠️ Tech Stack

- **Frontend:** Next.js, React, TypeScript, Tailwind CSS
- **Backend & ORM:** Next.js Server Actions / API Routes, Prisma
- **Database:** PostgreSQL
- **AI Integration:** OpenAI API
- **Validation & Localization:** Zod, `next-intl`

## 📁 Project Structure

- `actions/` — Server actions for data mutations and AI integration
- `app/` — Next.js App Router pages and localized layouts
- `components/` — Reusable UI components, charts, and modals
- `data/` — Data access helpers and queries
- `i18n/` & `messages/` — Internationalization configuration and translation files
- `lib/` — Shared utilities and service clients
- `prisma/` — Database schema and migrations
- `schemas/` — Validation schemas
- `types/` — TypeScript type definitions

## 🚀 Getting Started

1. **Clone the repository:**
   git clone https://github.com/EduarfF/NutriTrack.git
   cd NutriTrack

2. **Install dependencies:**
   npm install

3. **Configure environment variables:**
   Copy `.env.sample` to `.env` and fill in your credentials (`DATABASE_URL`, `OPENAI_API_KEY`, and authentication secrets):
   cp .env.sample .env

4. **Set up the database:**
   npx prisma generate
   npx prisma db push

5. **Run the development server:**
   npm run dev

   Open `http://localhost:3000` in your browser.
