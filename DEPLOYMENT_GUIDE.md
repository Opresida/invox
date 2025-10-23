# Invoice Generator - Deployment Guide

## Important: This is NOT a Static Website

This application is a **full-stack web application** that requires:
- Node.js runtime (v18 or higher)
- PostgreSQL database
- Server environment (cannot be deployed to static hosting like GitHub Pages, Netlify static, etc.)

## Recommended Deployment Options

### Option 1: Deploy with Manus (Recommended)
1. Click the "Publish" button in the Manus UI
2. Configure your domain and deployment settings
3. Manus will handle all the deployment automatically

### Option 2: Deploy to Vercel
1. Install Vercel CLI: `npm i -g vercel`
2. Run `vercel` in the project directory
3. Follow the prompts to deploy

### Option 3: Deploy to Railway/Render/Fly.io
1. Create an account on your chosen platform
2. Connect your GitHub repository or upload the code
3. Set environment variables
4. Deploy

### Option 4: Deploy to VPS (DigitalOcean, AWS, etc.)
1. Set up a Linux server with Node.js installed
2. Upload the project files
3. Install dependencies: `pnpm install`
4. Set up PostgreSQL database
5. Configure environment variables
6. Build the project: `pnpm build`
7. Run with PM2: `pm2 start ecosystem.config.js`

## Required Environment Variables

```env
# Database
DATABASE_URL=postgresql://user:password@host:port/database

# Authentication (provided by Manus)
BUILT_IN_FORGE_API_KEY=your_api_key
BUILT_IN_FORGE_API_URL=https://api.manus.im
JWT_SECRET=your_jwt_secret
OAUTH_SERVER_URL=https://api.manus.im
OWNER_NAME=your_name
OWNER_OPEN_ID=your_open_id

# App Configuration
VITE_APP_ID=your_app_id
VITE_APP_TITLE=Invoice Generator
VITE_APP_LOGO=your_logo_url
```

## Build Instructions

```bash
# Install dependencies
pnpm install

# Set up database
pnpm db:push

# Build for production
pnpm build

# Start production server
pnpm start
```

## Why Simple File Upload Doesn't Work

Traditional web hosting (like cPanel, shared hosting) expects static HTML/CSS/JS files. This application:
- Has a Node.js backend server
- Requires database connections
- Uses server-side rendering
- Needs build compilation

You cannot simply upload the files to a folder and expect it to work.

## Need Help?

For deployment assistance, please use the Manus publish feature or contact support at https://help.manus.im
