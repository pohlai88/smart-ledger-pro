# Railway Deployment Guide

This guide will help you deploy `smart-ledger-pro` to Railway.

## Prerequisites

Before deploying, ensure you have:

1. ✅ All dependencies installed (`npm install`)
2. ✅ No TypeScript or ESLint critical errors
3. ✅ Access to required APIs:
   - Spark KV API
   - OpenAI API (via Spark)
   - GitHub user API
4. ✅ A Railway account ([railway.app](https://railway.app))

## Deployment Steps

### 1. Connect Your Repository to Railway

1. Go to [railway.app](https://railway.app) and sign in
2. Click "New Project"
3. Select "Deploy from GitHub repo"
4. Choose your `smart-ledger-pro` repository
5. Railway will automatically detect the project

### 2. Configure Environment Variables

Railway will automatically detect the build configuration from `railway.json`. However, if your application requires environment variables for Spark/OpenAI/GitHub APIs, add them in Railway:

1. Go to your project in Railway dashboard
2. Click on your service
3. Go to "Variables" tab
4. Add any required environment variables:
   - `SPARK_API_KEY` (if needed)
   - `OPENAI_API_KEY` (if needed)
   - `GITHUB_TOKEN` (if needed)
   - Any other variables your app requires

**Note:** Since this is a client-side React app using Spark's browser APIs, most API access is handled through the Spark runtime in the browser. You may not need server-side environment variables unless you have specific backend requirements.

### 3. Deploy

Railway will automatically:
1. Install dependencies (`npm install`)
2. Build the application (`npm run build`)
3. Start the server (`npm start`)

The deployment will be available at a Railway-provided URL (e.g., `https://your-app.railway.app`).

### 4. Custom Domain (Optional)

To use a custom domain:

1. Go to your service settings in Railway
2. Click "Settings" → "Networking"
3. Add your custom domain
4. Follow Railway's DNS configuration instructions

## Build Process

The deployment process follows these steps:

1. **Install**: `npm install` - Installs all dependencies
2. **Build**: `npm run build` - Compiles TypeScript and builds static assets to `dist/` directory
3. **Serve**: `npm start` - Serves the static files using `serve` package

## Post-Deployment Validation

After deployment, verify:

- ✅ Application loads at the Railway URL
- ✅ You can log in (if authentication is required)
- ✅ Chart of Accounts functionality works
- ✅ Transaction entry works
- ✅ Document import/OCR works
- ✅ Reports generate correctly
- ✅ SST tests run successfully

## Troubleshooting

### Build Fails

- Check Railway build logs for errors
- Ensure all dependencies are in `package.json`
- Verify TypeScript compilation succeeds locally first

### Application Doesn't Load

- Check that the `dist/` directory is being generated
- Verify the start command is correct
- Check Railway service logs

### API Errors

- Verify Spark KV API access
- Check OpenAI API access via Spark
- Ensure GitHub user API permissions are correct

## Local Testing

Before deploying, test the production build locally:

```bash
npm run build
npm start
```

Then visit `http://localhost:3000` (or the port shown) to verify everything works.

## Continuous Deployment

Railway automatically deploys when you push to your connected branch (usually `main` or `master`). To change this:

1. Go to your service settings
2. Configure the source branch
3. Enable/disable auto-deploy as needed

## Support

For Railway-specific issues, consult:
- [Railway Documentation](https://docs.railway.app)
- [Railway Discord](https://discord.gg/railway)

For application-specific issues, refer to the main README.md.

