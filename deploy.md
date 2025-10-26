# GitHub Pages Deployment Guide

## Quick Deployment Steps

1. **Create GitHub Repository**
   - Go to GitHub and create a new repository
   - Name it `geological-terrain-app` (or any name you prefer)

2. **Upload Files**
   - Upload all files from this folder to your repository
   - Or use Git commands:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/yourusername/your-repo-name.git
   git push -u origin main
   ```

3. **Enable GitHub Pages**
   - Go to your repository on GitHub
   - Click "Settings" tab
   - Scroll down to "Pages" section
   - Under "Source", select "Deploy from a branch"
   - Choose "main" branch and "/ (root)" folder
   - Click "Save"

4. **Access Your App**
   - Your app will be available at:
   - `https://yourusername.github.io/your-repo-name`
   - GitHub Pages typically takes 1-2 minutes to deploy

## Features That Work on GitHub Pages

✅ **All Core Features**
- Interactive OpenStreetMap
- GPS location services
- Geological measurements
- Fold analysis
- Data export/import
- PWA installation

✅ **Mobile Optimization**
- Touch-friendly interface
- Responsive design
- Offline capabilities

✅ **Professional Features**
- Lithology database
- Strike/dip measurements
- Fold interpretation
- Geological symbols

## Custom Domain (Optional)

You can use a custom domain by:
1. Adding a `CNAME` file with your domain name
2. Configuring DNS settings to point to GitHub Pages
3. Enabling custom domain in repository settings

## HTTPS and Security

GitHub Pages automatically provides:
- HTTPS encryption
- Geolocation API support
- Service Worker functionality
- Secure external resource loading

## Performance

The app is optimized for GitHub Pages with:
- CDN-hosted dependencies (Leaflet.js)
- Efficient caching via service worker
- Minimal file sizes
- Fast loading times

## Support

If you encounter any issues:
1. Check browser console for errors
2. Ensure all files are uploaded correctly
3. Verify GitHub Pages is enabled
4. Check that the repository is public (required for free GitHub Pages)
