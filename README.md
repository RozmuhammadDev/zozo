# Flashcard App

A modern, responsive flashcard application built with Next.js, Tailwind CSS, Shadcn/UI, and Supabase.

## Features

- **Set Management**: Create, edit, and delete flashcard sets
- **Flashcard Management**: Add, edit, and delete individual flashcards within sets
- **Interactive Study Mode**: Flip cards, track progress, and mark answers as correct/incorrect
- **Progress Tracking**: View study statistics and accuracy rates
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Modern UI**: Clean, intuitive interface with smooth animations

## Tech Stack

- **Frontend**: Next.js 14 with App Router
- **Styling**: Tailwind CSS + Shadcn/UI components
- **Database**: Supabase (PostgreSQL)
- **Icons**: Lucide React
- **Language**: JavaScript

## Getting Started

### Prerequisites

- Node.js 18+ installed
- A Supabase account and project

### Installation

1. **Clone and install dependencies**:
   ```bash
   cd d:/projects/zozo
   npm install
   ```

2. **Set up Supabase**:
   - Create a new project at [supabase.com](https://supabase.com)
   - Go to Settings > API to get your project URL and anon key
   - Copy `.env.local.example` to `.env.local` and fill in your Supabase credentials:
     ```
     NEXT_PUBLIC_SUPABASE_URL=your_supabase_url_here
     NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
     ```

3. **Set up the database**:
   - Go to your Supabase project dashboard
   - Navigate to the SQL Editor
   - Run the SQL commands from `database-schema.sql`

4. **Start the development server**:
   ```bash
   npm run dev
   ```

5. **Open your browser** and navigate to `http://localhost:3000`

## Database Schema

The app uses two main tables:

- **sets**: Stores flashcard sets with name and description
- **flashcards**: Stores individual flashcards with front/back content, linked to sets

## Usage

1. **Create a Set**: Click "Create New Set" on the homepage
2. **Add Flashcards**: Navigate to a set and click "Add Card"
3. **Study Mode**: Click "Study Mode" to practice with your flashcards
4. **Track Progress**: View your correct/incorrect answers and accuracy

## Project Structure

```
d:/projects/zozo/
├── app/
│   ├── globals.css
│   ├── layout.js
│   ├── page.js                 # Homepage with sets overview
│   └── sets/
│       └── [id]/
│           ├── page.js         # Set management page
│           └── study/
│               └── page.js     # Study mode page
├── components/
│   └── ui/                     # Shadcn/UI components
├── lib/
│   ├── supabase.js            # Supabase client
│   └── utils.js               # Utility functions
├── database-schema.sql         # Database setup
└── package.json
```

## Contributing

Feel free to submit issues and enhancement requests!

## License

This project is open source and available under the MIT License.
