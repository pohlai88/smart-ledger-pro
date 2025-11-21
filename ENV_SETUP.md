# Environment Variables Setup

This document explains how to configure environment variables for deploying to Vercel.

## Required Environment Variables

### OPENAI_API_KEY

**Required for**: AI features (transaction parsing, OCR, account mapping)

**How to get it**:
1. Go to [OpenAI Platform](https://platform.openai.com/api-keys)
2. Sign in or create an account
3. Click "Create new secret key"
4. Copy the key (starts with `sk-`)

**How to set in Vercel**:
1. Go to your project in Vercel dashboard
2. Navigate to **Settings** → **Environment Variables**
3. Add a new variable:
   - **Name**: `OPENAI_API_KEY`
   - **Value**: Your OpenAI API key (e.g., `sk-...`)
   - **Environment**: Select all (Production, Preview, Development)
4. Click **Save**

**Note**: After adding the environment variable, you need to redeploy your application for the changes to take effect.

## Optional Environment Variables

### VITE_USE_BACKEND_STORAGE

**Default**: `false` (uses localStorage)

**Purpose**: If set to `true`, the app will attempt to use a backend API for data persistence instead of localStorage.

**How to set**: Not typically needed. The app works with localStorage by default.

### VITE_BACKEND_URL

**Default**: Empty (not used)

**Purpose**: URL of your backend API if using backend storage.

**How to set**: Only needed if `VITE_USE_BACKEND_STORAGE=true`

## Local Development

For local development, create a `.env.local` file in the root directory:

```bash
OPENAI_API_KEY=sk-your-key-here
```

**Important**: Never commit `.env.local` to git. It's already in `.gitignore`.

## Testing Environment Variables

After setting environment variables in Vercel:

1. Go to your project dashboard
2. Click on the latest deployment
3. Click **Redeploy** to apply new environment variables
4. Or push a new commit to trigger automatic deployment

## Security Notes

- ✅ Environment variables in Vercel are encrypted at rest
- ✅ They are only available to serverless functions (not exposed to client)
- ✅ Never commit API keys to git
- ✅ Use different keys for development and production if needed

## Troubleshooting

### "OpenAI API key not configured" error

- Check that `OPENAI_API_KEY` is set in Vercel environment variables
- Ensure you've redeployed after adding the variable
- Verify the key is correct (starts with `sk-`)
- Check that the variable is enabled for the correct environment (Production/Preview/Development)

### AI features not working

- Verify `OPENAI_API_KEY` is set correctly
- Check browser console for errors
- Check Vercel function logs for API errors
- Ensure your OpenAI account has credits/quota available

