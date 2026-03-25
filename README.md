# ⛳ GolfGive — Modernizing Golf Charity

GolfGive is a premium, high-end platform that combines the passion for golf with charity. Players enter their Stableford scores to support their favorite charities and compete for massive monthly prize pools.

![GolfGive Hero](/hero-golf-ball.png)

## ✨ Key Features

- **🏆 Prize Draws:** Monthly draws with prize pools calculated based on entries.
- **❤️ Charity Impact:** A percentage of every subscription goes directly to a user-selected charity.
- **🏌️‍♂️ Stableford Entry:** Simple 5-score entry system to qualify for draws.
- **🛡️ Admin Panel:** Robust management for users, charities, draws, and winners.
- **🎨 Premium UI:** Cinematic 3D visuals, "anti-gravity" animations, and glassmorphic design using Framer Motion.
- **🎒 Onboarding:** Interactive multi-step tutorial for new members.
- **🔐 Secure Auth:** Supabase-powered authentication with password visibility toggles.

## 🛠️ Tech Stack

- **Frontend:** [Next.js](https://nextjs.org/) (App Router + Turbopack)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/)
- **Animations:** [Framer Motion](https://www.framer.com/motion/)
- **Backend/Database:** [Supabase](https://supabase.com/) (PostgreSQL + RLS + Auth)
- **Deployment:** Vercel

## 🚀 Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/lokeshbomma12345-droid/GolfGive_.git
cd GolfGive
```

### 2. Install dependencies
```bash
npm install
```

### 3. Environment Variables
Create a `.env.local` file with your Supabase credentials:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

### 4. Run development server
```bash
npm run dev
```

## 📖 Deployment Instructions (Vercel)

1.  Connect your GitHub repository to [Vercel](https://vercel.com).
2.  Add the environment variables listed above in the Vercel project settings.
3.  The build command is `npm run build` and output directory is `.next`.
4.  **Important:** Ensure your Supabase RLS (Row Level Security) policies are correctly configured (see `walkthrough.md` for SQL scripts).

## 📄 License
MIT
