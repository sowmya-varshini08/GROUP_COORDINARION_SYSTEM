# Deployment Guide for CoLLabAI

Follow these steps to deploy your application to the web using **Render** (Backend) and **Netlify** (Frontend).

---

## 1. Prerequisites
1. Create a [GitHub](https://github.com/) account if you don't have one.
2. Initialize a Git repository in your project folder and push it to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   # Create a new repo on GitHub and follow the instructions to push
   ```

---

## 2. Database (MongoDB Atlas)
Since your local MongoDB won't be accessible on the web, you need a cloud database:
1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a new **Free Cluster**.
3. Under **Network Access**, add `0.0.0.0/0` (allows access from anywhere).
4. Under **Database Access**, create a user with a username and password.
5. Click **Connect** -> **Drivers** -> Copy the `Connection String`.
   - It will look like: `mongodb+srv://<username>:<password>@cluster0.mongodb.net/collabai?retryWrites=true&w=majority`

---

## 3. Backend Deployment (Render)
1. Sign in to [Render](https://render.com/).
2. Click **New +** -> **Web Service**.
3. Connect your GitHub repository.
4. **Settings:**
   - **Name:** `collabai-api`
   - **Root Directory:** `server`
   - **Environment:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
5. **Environment Variables (Advanced):**
   - `MONGO_URI`: (Your MongoDB Atlas connection string)
   - `JWT_SECRET`: (Any long random string)
   - `PORT`: `5000`
6. Click **Deploy Web Service**. 
7. Once deployed, copy the **Service URL** (e.g., `https://collabai-api.onrender.com`).

---

## 4. Frontend Deployment (Netlify)
1. Sign in to [Netlify](https://www.netlify.com/).
2. Click **Add new site** -> **Import from existing project**.
3. Connect your GitHub repository.
4. **Settings:**
   - **Base directory:** `client`
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
5. **Environment Variables:**
   - Click **Add variable**: 
     - Key: `VITE_API_URL`
     - Value: `https://your-render-app-url.onrender.com/api` (The URL you copied from Render + `/api`)
6. Click **Deploy**.

---

## 5. Final Check
Once both are deployed:
1. Open your Netlify URL.
2. Try to Register and Login.
3. If everything is correctly connected, your app is now live!
