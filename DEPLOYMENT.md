# Vercel Deployment Guide

This guide will help you deploy `smart-ledger-pro` to Vercel. The application has been updated to work with Vercel by replacing Spark dependencies with Vercel-compatible alternatives.

## Prerequisites

Before deploying, ensure you have:

1. ✅ All dependencies installed (`npm install`)
2. ✅ No TypeScript or ESLint critical errors
3. ✅ OpenAI API key (for AI features)
4. ✅ A Vercel account ([vercel.com](https://vercel.com))

## What Changed for Vercel Compatibility

The application has been updated to work outside of GitHub Spark:

- ✅ **LLM API**: Now uses Vercel serverless functions (`/api/llm`) instead of `window.spark.llm`
- ✅ **Storage**: Uses `localStorage` by default (works in browser, no backend needed)
- ✅ **User API**: Returns mock user data (can be extended with real auth if needed)
- ✅ **Backward Compatible**: Still works in Spark environment if `window.spark` is available

## Deployment Steps

### 1. Connect Your Repository to Vercel

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click "Add New..." → "Project"
3. Import your Git repository (GitHub, GitLab, or Bitbucket)
4. Select your `smart-ledger-pro` repository
5. Vercel will automatically detect the Vite project

### 2. Configure Environment Variables

**⚠️ IMPORTANT**: You must set the OpenAI API key for AI features to work.

1. Go to your project in Vercel dashboard
2. Click on **Settings** → **Environment Variables**
3. Add the following variable:
   - **Name**: `OPENAI_API_KEY`
   - **Value**: Your OpenAI API key (get it from [platform.openai.com/api-keys](https://platform.openai.com/api-keys))
   - **Environment**: Select all (Production, Preview, Development)
4. Click **Save**

See [ENV_SETUP.md](./ENV_SETUP.md) for detailed instructions.

### 3. Configure Build Settings

Vercel will automatically detect the build configuration from `vercel.json`. The configuration includes:

- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Framework**: Vite
- **SPA Routing**: Configured to handle client-side routing
- **API Routes**: Serverless function for LLM API (`/api/llm`)

### 4. Deploy

Vercel will automatically:
1. Install dependencies (`npm install`)
2. Build the application (`npm run build`)
3. Deploy the static files from `dist/` directory
4. Deploy serverless functions from `api/` directory

The deployment will be available at a Vercel-provided URL (e.g., `https://your-app.vercel.app`).

**Note**: After setting environment variables, you may need to **Redeploy** for them to take effect.

### 5. Custom Domain (Optional)

To use a custom domain:

1. Go to your project settings in Vercel
2. Click "Settings" → "Domains"
3. Add your custom domain
4. Follow Vercel's DNS configuration instructions

## Build Process

The deployment process follows these steps:

1. **Install**: `npm install` - Installs all dependencies
2. **Build**: `npm run build` - Compiles TypeScript and builds static assets to `dist/` directory
3. **Deploy**: 
   - Static files served from `dist/` directory
   - Serverless functions deployed from `api/` directory

## Post-Deployment Validation

After deployment, verify:

- ✅ Application loads at the Vercel URL
- ✅ Chart of Accounts functionality works (data persists in localStorage)
- ✅ Transaction entry works
- ✅ **AI Transaction Parsing** works (requires OPENAI_API_KEY)
- ✅ **Document import/OCR** works (requires OPENAI_API_KEY)
- ✅ Reports generate correctly
- ✅ SST tests run successfully
- ✅ Client-side routing works (no 404 errors on navigation)

## Troubleshooting

### Build Fails

- Check Vercel build logs for errors
- Ensure all dependencies are in `package.json`
- Verify TypeScript compilation succeeds locally first
- Test build locally: `npm install && npm run build`

### Application Doesn't Load

- Check that the `dist/` directory is being generated
- Verify the output directory is set to `dist` in Vercel settings
- Check Vercel deployment logs

### 404 Errors on Routes

- The `rewrites` configuration in `vercel.json` handles SPA routing
- Ensure `vercel.json` is in the root directory
- If issues persist, check Vercel routing settings

### AI Features Not Working

- **Check Environment Variables**: Ensure `OPENAI_API_KEY` is set in Vercel
- **Redeploy**: After adding environment variables, redeploy the application
- **Check API Route**: Verify `/api/llm` endpoint is accessible
- **Check Browser Console**: Look for error messages
- **Check Vercel Function Logs**: Go to Vercel dashboard → Your project → Functions tab
- **Verify API Key**: Ensure your OpenAI API key is valid and has credits

### Data Not Persisting

- **localStorage**: Data is stored in browser's localStorage by default
- **Browser-specific**: Data is per-browser, not synced across devices
- **Clear Data**: Users can clear browser data, which will clear app data
- **Future Enhancement**: Can be extended to use a database backend

### "OpenAI API key not configured" Error

This means the `OPENAI_API_KEY` environment variable is not set:

1. Go to Vercel dashboard → Your project → Settings → Environment Variables
2. Add `OPENAI_API_KEY` with your OpenAI API key
3. Redeploy the application

## Local Testing

Before deploying, test the production build locally:

1. **Set up environment variables**:
   ```bash
   # Create .env.local file
   echo "OPENAI_API_KEY=sk-your-key-here" > .env.local
   ```

2. **Build and preview**:
   ```bash
   npm run build
   npm run preview
   ```

3. **Test the API route** (in another terminal):
   ```bash
   # Start Vite dev server to test API routes
   npm run dev
   ```

Then visit the preview URL (usually `http://localhost:4173`) to verify everything works.

**Note**: For local development with API routes, you may need to use `npm run dev` instead of `npm run preview` since preview mode doesn't run serverless functions.

## Architecture Overview

### How It Works

```
┌─────────────────────────────────────────┐
│         Browser (Client)                │
├─────────────────────────────────────────┤
│  React App (Vite build)                 │
│  - Uses localStorage for data          │
│  - Calls /api/llm for AI features      │
└─────────────────────────────────────────┘
              ↕ HTTP
┌─────────────────────────────────────────┐
│      Vercel Serverless Functions        │
├─────────────────────────────────────────┤
│  /api/llm.ts                            │
│  - Proxies OpenAI API calls             │
│  - Secures API key (server-side only)   │
└─────────────────────────────────────────┘
              ↕ HTTPS
┌─────────────────────────────────────────┐
│         OpenAI API                      │
└─────────────────────────────────────────┘
```

### Data Storage

- **Default**: Browser `localStorage` (no backend needed)
- **Pros**: Simple, fast, no setup required
- **Cons**: Data is browser-specific, not synced across devices
- **Future**: Can be extended to use Supabase, Firebase, or Vercel KV

### API Routes

- **Location**: `api/llm.ts`
- **Purpose**: Securely proxy OpenAI API calls
- **Security**: API key stored server-side, never exposed to client
- **Timeout**: 30 seconds (configured in `vercel.json`)

## Continuous Deployment

Vercel automatically deploys when you push to your connected branch (usually `main` or `master`). To change this:

1. Go to your project settings in Vercel
2. Click "Settings" → "Git"
3. Configure the production branch
4. Enable/disable auto-deploy as needed

## Preview Deployments

Vercel automatically creates preview deployments for:
- Pull requests
- Feature branches
- Commits to non-production branches

Each preview gets a unique URL for testing before merging.

## Support

For Vercel-specific issues, consult:
- [Vercel Documentation](https://vercel.com/docs)
- [Vercel Discord](https://vercel.com/discord)

For application-specific issues, refer to:
- [ENV_SETUP.md](./ENV_SETUP.md) - Environment variables setup
- [README.md](./README.md) - Application documentation
- [SPARK_EXPLANATION.md](./SPARK_EXPLANATION.md) - Understanding Spark vs Vercel
