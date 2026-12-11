# Style Stack — Digital Wardrobe & Smart Outfit Planner

A responsive full-stack wardrobe planner inspired by the reference image: clean ivory screens, light peach-blush accents, large clothing imagery, rounded cards, and a minimal bottom navigation bar.

## Stack
- Frontend: React + Vite
- Backend: Node.js + Express
- Database: MongoDB + Mongoose
- Authentication: JWT + bcrypt
- Image uploads: local `uploads/` folder (easy to replace with Cloudinary later)

## Features
- Sign up / log in
- Personal digital wardrobe
- Upload clothing photos and categorize them
- Custom folders
- Outfit builder using items already in your wardrobe
- Occasion-based suggestions (Birthday, College, Party, Wedding, Travel, Casual)
- Random weekly outfit planner
- Favourite outfits
- Profile and logout

## Run locally

### 1. Requirements
Install Node.js (LTS) and MongoDB Community Server, or use a MongoDB Atlas connection string.

### 2. Backend
```bash
cd server
cp .env.example .env
npm install
npm run dev
```
Set `MONGO_URI` in `server/.env`. Backend runs at `http://localhost:5000`.

### 3. Frontend
Open another terminal:
```bash
cd client
npm install
npm run dev
```
Open the Vite URL shown in the terminal (usually `http://localhost:5173`).

The Vite dev server proxies `/api` and `/uploads` to the backend.

## Notes
- Create an account first. Each user's wardrobe and outfits are private to their account.
- Uploaded photos are stored in `server/uploads/`. For production deployment, use Cloudinary or another persistent object-storage service.
- The weekly planner and occasion suggestions use simple rules and random selection from the user's saved wardrobe; no paid AI service is required.
- This is a starter project. Before public deployment, add stronger validation, rate limiting, email verification, and cloud image storage.


## Enhancements in this version

### Profile editing and password changes
Open **Profile → Edit profile & password** to update the account name and email. To change the password, enter the current password, a new password (at least 6 characters), and its confirmation. The backend verifies the current password and hashes the new password before saving it.

### Bottom navigation selection
The currently selected destination is shown as a brown rounded tab with a white icon, white label and white outline. The active tab changes when you navigate between Home, Wardrobe, Favourites, Planner and Profile.

### Persistent clothing photos (important for deployment)
For images to remain available after backend restarts or redeployments, configure **Cloudinary** in the backend environment. The application uploads photos to the `style-stack/wardrobe` Cloudinary folder and stores the permanent HTTPS image URL in MongoDB. Deleting a wardrobe item also deletes its Cloudinary image.

Set either:
- `CLOUDINARY_URL` (the Cloudinary-provided URL), **or**
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`.

Without Cloudinary credentials, local development falls back to `server/uploads`. That local fallback is **not persistent on many cloud hosts** and must not be relied on for production.

### Deployment environment variables

**Backend**
- `MONGO_URI` — MongoDB Atlas connection string.
- `JWT_SECRET` — long random secret; never commit it.
- `CLIENT_URL` — exact frontend origin, e.g. `https://your-project.vercel.app`. Multiple origins can be comma-separated.
- Cloudinary variables listed above.

**Frontend (Vercel)**
- `VITE_API_URL` — backend origin only, e.g. `https://your-backend.example` (no `/api` suffix). The app adds `/api` itself.

After changing environment variables, redeploy the relevant service. Do not put MongoDB credentials, JWT secrets or Cloudinary API secrets in Vercel's `VITE_` variables.

## Test checklist before deployment
1. Register a test account and log in.
2. Open Profile and update the name/email.
3. Change the password using the current password, then log out and log back in with the new password.
4. Upload a clothing photo and verify it appears in the wardrobe.
5. Refresh the browser and confirm the item still appears.
6. If testing a deployed backend, verify the image URL is a Cloudinary HTTPS URL and still opens after a backend redeploy.
7. Switch between all bottom navigation tabs and verify the selected brown/white state follows the current page.
