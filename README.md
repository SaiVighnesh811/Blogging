# BlogSphere ✨

A premium, full-stack MERN blogging platform with rich social features, dynamic interactions, and stunning visuals.

![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white) 
![Express.js](https://img.shields.io/badge/Express.js-404D59?style=for-the-badge) 
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB) 
![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white) 
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white) 
![Framer Motion](https://img.shields.io/badge/Framer_Motion-black?style=for-the-badge&logo=framer&logoColor=blue) 
![JWT](https://img.shields.io/badge/JWT-black?style=for-the-badge&logo=JSON%20web%20tokens)

---

## Table of Contents
1. [About the project](#about-the-project)
2. [Features](#features)
3. [Tech stack](#tech-stack)
4. [Project structure](#project-structure)
5. [Getting started locally](#getting-started-locally)
6. [Environment variables](#environment-variables)
7. [Deployment](#deployment)
8. [Contributing](#contributing)
9. [License](#license)
10. [Author](#author)

---

## About the project
BlogSphere is a next-generation blogging and micro-publishing platform built to foster a vibrant community of writers and readers. It solves the fragmentation of publishing tools by blending a fully-featured rich text authoring environment directly with an engaging, algorithm-free chronological social feed.

Whether you're chronicling your coding journey, writing in-depth tutorials, or sharing lifestyle stories, BlogSphere provides a sleek, modern, and high-performance canvas. 

Key differentiators include a deeply integrated social follow system, a seamless notification engine to track engagement, and a premium un-opinionated aesthetic designed to give your content the spotlight it deserves.

---

## Features

**Authentication**
- 🛡️ Secure localized JWT-based user authentication.
- 🔑 Encrypted password handling powered by bcrypt string hashing.
- 🚪 Protected endpoints and React protected routing guards.

**Posts**
- ✍️ Rich creation toolset with robust media uploading.
- 🏷️ Tagging system enabling discovery.
- 🗑️ Owner-exclusive management dashboard for editing and wiping posts.

**Social**
- ❤️ Optimistic like integration offering smooth, frictionless engagement.
- 💬 In-depth nested discussion section supporting inline management.
- 👥 Follow and unfollow ecosystem tracking relationships globally in real-time.
- 🔍 Debounced Regex global search querying user biographies and handles concurrently.

**Notifications**
- 📬 Read/unread bell tracking likes, follows, and interactions.
- 📡 Dedicated notification routing pushing real-time awareness without page reloads.

**Profile and Settings**
- 🖼️ Profile pictures and banner cover uploading integration utilizing Multer.
- ⚙️ Deep account settings allowing password cycles and biography modifications.
- ⚠️ Optional localized "Danger Zone" cascading content deletion permanently burning account assets securely.

---

## Tech stack

| Technology | Purpose |
| ----------- | ----------- |
| React (Vite) | High-performance Frontend User Interface execution |
| Express.js | Backend RESTful API infrastructure |
| MongoDB (Atlas) | Cloud NoSQL persistent Database |
| JWT (JSON Web Tokens) | Authorization string token security handling |
| Multer | Robust multipart/form-data media file parser |
| Framer Motion | Smooth interface micro-animations and physics routing |
| Context API | Synchronous global state propagation mapping notifications and Follows |

---

## Project structure

```text
BlogSphere/
├── client/                     # Frontend React Application
│   ├── public/                 # Static Assets
│   ├── src/
│   │   ├── api/                # Axios API instances & Interceptors
│   │   ├── components/         # Reusable UI Blocks (Navbar, Cards)
│   │   ├── context/            # React Contexts (AuthContext)
│   │   ├── pages/              # Primary Route Views (Home, Profile)
│   │   ├── App.jsx             # React Application Root Router
│   │   └── main.jsx            # DOM Entry Point
│   ├── tailwind.config.js      # Utility CSS framework configuration
│   └── vite.config.js          # Build tool configuration
│
└── server/                     # Node.js API Backend
    ├── config/                 # Startup Bootstraps (DB logic)
    ├── controllers/            # Route Processing Logic Maps
    ├── middleware/             # Gatekeepers (Auth guards, uploaders)
    ├── models/                 # Mongoose Data Schemas (User, Post)
    ├── routes/                 # Express Router Endpoints
    ├── uploads/                # Local runtime persistent media storage
    ├── utils/                  # Universal helper tools (Notifications)
    └── server.js               # Primary Runtime Bootstraps
```

---

## Getting started locally

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/BlogSphere.git
   cd BlogSphere
   ```

2. **Install Backend Dependencies:**
   ```bash
   cd server
   npm install
   ```

3. **Install Frontend Dependencies:**
   ```bash
   cd ../client
   npm install
   ```

4. **Environment Variables Initialization:**
   In the `/server` directory, create a `.env` file referencing the specific variables listed in the Environment Table section below.

5. **Start the Backend server:**
   ```bash
   npm run dev
   ```

6. **Start the Frontend development server:**
   Open a new terminal window:
   ```bash
   cd client
   npm run dev
   ```

7. **Launch the application:**
   Navigate your browser to `http://localhost:5173`. Make sure both servers must be running at the same time locally in parallel.

---

## Environment variables

| Variable Name | Description | Example Value |
| --- | --- | --- |
| `NODE_ENV` | Application lifecycle environment string | `development` |
| `PORT` | API execution networking port | `5000` |
| `MONGO_URI` | MongoDB Connection authentication string | `mongodb+srv://user:pass@cluster0.abc.mongodb.net/Blogging` |
| `JWT_SECRET` | Secret cipher key utilized to secure Authentication Tokens | `super_secret_key_123` |
| `JWT_EXPIRE` | Expiration span allocated logically against tokens | `30d` |

---

## Deployment

### Sub-section A — Deploy backend to Render
1. Create a free account on [Render](https://render.com).
2. Click **New** and choose **Web Service**.
3. Connect the GitHub repository containing the Codebase.
4. Set the **Root directory** to `server`.
5. Set the **Build command** strictly to `npm install`.
6. Set the **Start command** to `node server.js`.
7. Add all environment variables from your localized `.env` file under the Dashboard's **Environment** tab.
8. Copy the live URL that Render gives after deployment. This URL will be the backend API base URL.

### Sub-section B — Deploy frontend to Vercel
1. Create a free account on [Vercel](https://vercel.com).
2. Click **New Project** and actively import your linked GitHub repository.
3. Set the **Root directory** strictly to `client`.
4. Define the **Build command** as `npm run build`.
5. Ensure the **Output directory** is set to `dist`.
6. Before deploying, update the Axios base URL in the frontend from `localhost:5000` to the live Render backend URL obtained above.
7. Add a `vercel.json` file in the `client` folder that rewrites all routes to `index.html` so that React Router works correctly on page refresh:
   ```json
   {
     "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
   }
   ```
8. Deploy and copy the live Vercel URL.

### Sub-section C — Deploy database on MongoDB Atlas
The database is already on Atlas. Remember to go to MongoDB Atlas, open the cluster's Network Access settings, and add `0.0.0.0/0` to the IP whitelist so that Render can connect to it. Without this step the deployed backend will fail to connect to the database.

> **Note on Deployment Order:**
> First ensure MongoDB Atlas IP whitelist is open, then deploy backend to Render and copy its URL, then update the frontend Axios base URL, then deploy frontend to Vercel.

---

## Contributing
We welcome contributions!

1. Fork the project.
2. Create your Feature Branch (`git checkout -b feature/NewFeature`).
3. Commit your Changes (`git commit -m 'Added NewFeature'`).
4. Push to the Branch (`git push origin feature/NewFeature`).
5. Open a Pull Request.

---

## License
This project is licensed under the MIT License.

---

## Author
**sai_vighnesh_0907**

Built with passion using the MERN stack.
