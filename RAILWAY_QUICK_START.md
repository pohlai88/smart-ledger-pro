# Railway Deployment - Quick Start

## ✅ Pre-Deployment Checklist

- [x] Legacy documentation files cleaned up
- [x] Railway configuration created (`railway.json`)
- [x] Build script configured (`npm run build`)
- [x] Start script configured (`npm start`)
- [x] `serve` package added to dependencies

## 🚀 Deploy to Railway

### Step 1: Connect Repository
1. Go to [railway.app](https://railway.app)
2. Click "New Project" → "Deploy from GitHub repo"
3. Select `smart-ledger-pro` repository

### Step 2: Railway Auto-Detection
Railway will automatically:
- Detect Node.js project
- Read `railway.json` configuration
- Run `npm install`
- Run `npm run build`
- Start server with `npm start`

### Step 3: Get Your URL
Once deployed, Railway provides a URL like:
```
https://your-app-name.up.railway.app
```

## 📝 Important Notes

### No Environment Variables Needed
This is a **client-side React application** that uses Spark browser APIs. All API access happens in the browser through:
- `window.spark.llm()` - OpenAI API via Spark
- `window.spark.kv` - Spark KV storage
- `window.spark.user` - GitHub user API

**No server-side environment variables are required.**

### Build Output
- Build creates static files in `dist/` directory
- `serve` package serves these files
- Single Page Application (SPA) routing is handled by `serve -s` flag

### Custom Domain
To add a custom domain:
1. Railway Dashboard → Your Service → Settings
2. Networking → Add Custom Domain
3. Configure DNS as instructed

## 🔍 Verify Deployment

After deployment, test:
1. ✅ Application loads
2. ✅ Chart of Accounts works
3. ✅ Transaction entry works
4. ✅ Document import/OCR works
5. ✅ Reports generate
6. ✅ SST tests run

## 🐛 Troubleshooting

**Build fails?**
- Check Railway build logs
- Verify `package.json` has all dependencies
- Test build locally: `npm install && npm run build`

**App doesn't load?**
- Check Railway service logs
- Verify `dist/` directory exists after build
- Ensure `serve` package is installed

**404 errors on routes?**
- The `-s` flag in `serve -s dist` handles SPA routing
- If issues persist, check Railway networking settings

## 📚 More Info

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed deployment guide.

