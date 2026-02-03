# Smart Wardrobe

A digital wardrobe management application inspired by Whering, built to help you organize your closet, plan outfits, and discover your personal style.

## 👥 Team Workflow (VERY IMPORTANT)

**IMPORTANT:** For Devs / Friends , Who are going to work on this project ! , Direct pushes to `main` are discouraged. Please use the branch  for all active development.


We use a role-based branching strategy. Please check out the branch corresponding to your role (`frontend` or `backend`), work there, and push to that specific branch. Use the `dev` branch only for integration.

**💡 Tip:** Always stay updated! Before starting your work, run:
```bash
git checkout dev
git pull origin dev
```

### 🎨 Frontend Member
```bash
git checkout frontend
git merge dev
# Work only on UI / React files
git add .
git commit -m "UI: <description of changes>"
git push origin frontend
```

### ⚙️ Backend Member
```bash
git checkout backend
git merge dev
# Work only on API / Server logic
git add .
git commit -m "API: <description of changes>"
git push origin backend
```

**Note:**
Create a `.env.local` file in the root directory. Copy the keys which sent from whatsapp and fill in your Supabase credentials:
```env
NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
NEXT_PUBLIC_ML_API_URL=http://localhost:8000
```

## 🚀 Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Styling:** Tailwind CSS v4 (Migrated to CSS Variables)
- **Animation:** Framer Motion
- **Languages:** TypeScript
- **Backend:** Supabase (Auth & Database)
- **State Management:** React Context & Hooks

## 🔄 Latest Updates

- **🎨 Monochrome UI**: Complete design overhaul with a minimalist Black & White aesthetic, premium typography, and micro-interactions.
- **⚡ Tailwind CSS v4**: Fully migrated project configuration to the latest Tailwind engine for better performance and modern CSS variable usage.
- **📅 Visual Planner**: Drag-and-drop outfit scheduling on a calendar grid with real image previews.
- **🤖 VALLUGE Stylist**: "Chat with your wardrobe" interface powered by Gemini. Supports multimodal (text+image) context.
- **📊 Real Data Integration**: 
  - **Profile**: Fetches accurate counts for Items, Outfits, and Wears from Supabase.
  - **Wardrobe**: Dynamic fetching of items and clothes.
- **🔐 Enhanced Auth**: Polished Login/Register pages with monochrome styling and secure OTP flows.

## 🛠️ Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## 📝 Roadmap

- [x] Project Setup & Architecture
- [x] Secured Auth with OTP Verification
- [x] Monochrome UI Redesign
- [x] Interactive Visual Planner
- [x] Supabase Database & Auth Integration
- [x] Profile Stats & Real-time Data
- [x] AI-Powered Styling Logic (Backend)
- [x] Image Background Removal Feature
- [ ] Advanced Analytics (Cost-Per-Wear)
- [ ] 🌤️ **Weather Integration**: Suggest outfits based on real-time local weather.
- [ ] 👗 **Virtual Try-On (VTO)**: Visualize clothes on a user avatar.
- [ ] 🌍 **Community & Social Sharing**: Share outfits and get feedback from friends.
- [ ] ♻️ **Sustainability Score**: Track the eco-impact of your wardrobe.
- [ ] 📱 **Mobile App**: Native mobile experience (React Native).
