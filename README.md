# Entero - Your Gut Health Companion

Entero is a comprehensive gut health tracking application that uses transit time (the "missing vital sign") as the foundation for personalized recommendations. Built with Next.js, shadcn/ui, and Supabase.

## Features

### 🧪 Smart Transit Testing
- Interactive guided protocols for Blue Dye and Beet tests
- Visual timer with real-time tracking
- Automatic motility scoring (Slow/Normal/Fast)
- Educational micro-facts during the waiting period

### 🍽️ High-Fidelity Data Logging
- AI Meal Impact Scanner (photo + ingredient analysis)
- Visual Bristol Stool Scale Logger (Types 1-7)
- Symptom tracking with severity levels
- Voice and text input support

### 🤖 AI Intelligence
- Contextual AI Chat with memory
- Personalized recommendations based on your motility
- "Swap This" smart diet planning
- Food Tolerance Fingerprint analysis

### 👨‍🍳 Smart Recipe Generator
- Dynamic recipes based on current motility state
- Binding Breakfast Bowl for slow motility
- Slow-It-Down Stew for fast motility
- Recipe swapping feature

### 📊 Progress Dashboard
- Visual gut health metrics
- Transit time trends
- Bristol scale history
- Symptom correlation tracking

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **UI**: React, TypeScript, Tailwind CSS, shadcn/ui
- **Animations**: Framer Motion
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **State Management**: React hooks + Supabase real-time

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Supabase account

### Installation

1. Clone the repository:
```bash
git clone <repo-url>
cd entero
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.local.example .env.local
```

Edit `.env.local` with your Supabase credentials:
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

4. Set up the database:
   - Go to your Supabase project SQL Editor
   - Run the migration file: `supabase/migrations/001_initial_schema.sql`

5. Run the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Database Schema

The application uses the following tables:

- `user_profiles` - User account information and subscription status
- `transit_tests` - Transit time test records
- `meal_logs` - Meal tracking with AI analysis
- `bristol_logs` - Bristol Stool Scale logs
- `symptom_logs` - Symptom tracking
- `chat_messages` - AI chat history
- `user_recipes` - Saved recipes

All tables have Row Level Security (RLS) enabled to ensure users can only access their own data.

## Project Structure

```
app/
├── auth/           # Authentication pages (login/signup)
├── dashboard/      # Main dashboard
├── transit-test/   # Transit testing feature
├── chat/           # AI chat interface
├── recipes/        # Recipe recommendations
├── logs/           # Meal, Bristol, and symptom logging
├── api/            # API routes
├── layout.tsx      # Root layout
├── page.tsx        # Landing page
├── globals.css     # Global styles
components/
├── ui/             # shadcn/ui components
├── navbar.tsx      # Navigation component
├── theme-provider.tsx
lib/
├── supabase/       # Supabase clients
│   ├── client.ts
│   ├── server.ts
│   └── middleware.ts
├── utils.ts        # Utility functions
types/
└── index.ts        # TypeScript type definitions
supabase/
└── migrations/     # Database migrations
```

## Key Features Explained

### Transit Time Testing
The transit time test is the core feature. Users consume blue dye or beets and track when the color appears in their stool. This gives a measure of gut motility:
- **< 12 hours**: Fast motility (may indicate malabsorption)
- **12-48 hours**: Normal motility (optimal range)
- **> 48 hours**: Slow motility (may indicate constipation)

### AI Chat Context
The AI chat has access to:
- Latest transit time results
- Recent Bristol scale trends
- Symptom history
- Meal logs

This allows for personalized responses rather than generic advice.

### Recipe Recommendations
Recipes are categorized by motility mode:
- **Slow motility**: High-fiber, hydrating foods
- **Fast motility**: Binding, low-fiber foods
- **Normal**: Balanced, diverse options

## License

MIT

## Support

For support, email support@entero.app or join our Discord community.
