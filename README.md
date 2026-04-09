# Video QC - Quality Control for Video Content

A full-stack web application for analyzing and quality-checking YouTube video content. Built with React 18, TypeScript, Tailwind CSS, shadcn/ui, and Supabase.

## Features

- **AI-Powered Analysis** - Submit YouTube URLs for automated quality control analysis
- **Comprehensive Reports** - Categorized findings across Fact Accuracy, Audio, Visual, Content, and Compliance
- **Score Gauges** - Visual circular gauge components for each category score
- **Severity Tracking** - Critical/Warning/Info severity levels with color-coded badges
- **Action Items** - Checklist-style tracking with database persistence
- **Export** - Download reports as PDF or Markdown
- **Dark/Light Mode** - Toggle between themes
- **Auth** - Supabase email/password authentication with Row Level Security

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui, Radix UI
- **Backend**: Supabase (Auth, PostgreSQL, RLS)
- **Export**: html2pdf.js for PDF generation

## Getting Started

### 1. Install Dependencies

```bash
cd client && npm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to the SQL Editor and run the migration file:

```bash
# Copy and paste the contents of supabase/migrations/001_create_tables.sql
# into the Supabase SQL Editor and execute it
```

3. Enable email/password auth in Authentication > Providers

### 3. Environment Variables

Create a `.env` file in the `client/` directory:

```bash
cp client/.env.example client/.env
```

Fill in your Supabase credentials:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

You can find these in your Supabase project Settings > API.

### 4. Start Dev Server

```bash
cd client && npm run dev
```

The app will be available at `http://localhost:5173`

## Project Structure

```
├── client/                  # React frontend
│   ├── src/
│   │   ├── components/      # UI components (sidebar, topbar, gauges)
│   │   │   └── ui/          # shadcn/ui primitives
│   │   ├── contexts/        # Auth and Theme providers
│   │   ├── lib/             # Supabase client, utils, types, sample data
│   │   ├── pages/           # Dashboard, NewReport, ReportView, History, Settings
│   │   ├── App.tsx          # Root component with routing
│   │   └── main.tsx         # Entry point
│   └── ...
├── supabase/
│   └── migrations/          # SQL migrations for database setup
└── README.md
```

## Database Schema

- **reports** - Video reports with scores, status, and YouTube metadata
- **findings** - Individual QC findings categorized by type and severity
- Both tables have Row Level Security so users only see their own data

## Pages

| Route | Description |
|-------|-------------|
| `/` | Dashboard with stats and recent reports |
| `/new` | Submit new YouTube URL for analysis |
| `/reports/:id` | Detailed report view with gauges, findings, and action items |
| `/history` | Sortable table of all reports |
| `/settings` | Profile info and theme toggle |
| `/login` | Sign in |
| `/signup` | Create account |
