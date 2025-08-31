# Deploy Flashcard App to Vercel

## Prerequisites
- GitHub account
- Vercel account (free)
- Your Supabase project running

## Step 1: Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit - Flashcard App"
git branch -M main
git remote add origin https://github.com/yourusername/flashcard-app.git
git push -u origin main
```

## Step 2: Deploy to Vercel
1. Go to [vercel.com](https://vercel.com) and sign in
2. Click "New Project"
3. Import your GitHub repository
4. Configure project:
   - **Framework Preset**: Next.js
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`
   - **Install Command**: `npm install`

## Step 3: Environment Variables
In Vercel dashboard, add these environment variables:
- `NEXT_PUBLIC_SUPABASE_URL` = your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` = your Supabase anon key

## Step 4: Deploy
Click "Deploy" and wait for build to complete.

## Step 5: Test
Visit your deployed URL and test:
- Create flashcard sets
- Add flashcards with images
- Study mode functionality

## Automatic Deployments
Every push to `main` branch will automatically deploy to Vercel.

## Custom Domain (Optional)
In Vercel dashboard → Settings → Domains, add your custom domain.
