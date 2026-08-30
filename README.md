# ABTech Student Notes Portal

A responsive student notes website for Classes 10th, 11th and 12th.

## Features

- Class selection before viewing notes
- Chapter/note cards
- PDF online preview
- PDF download
- Admin login
- Admin can select class 10/11/12
- Admin can upload PDF + title
- Admin can delete notes
- TEST buttons are already present as a future placeholder
- MongoDB stores PDFs, so uploads are not dependent on Render's temporary filesystem
- Responsive Bootstrap UI and animations

## Default Admin Login

Username: `abtech11223344`

Password: `11223344`

For production, set these as Render environment variables and change them to a strong private password.

## Run locally

1. Install Node.js 20+
2. Create a MongoDB Atlas database.
3. Copy `.env.example` to `.env`.
4. Put your MongoDB connection string in `MONGODB_URI`.
5. Run:

```bash
npm install
npm start
```

6. Open `http://localhost:10000`

## Deploy on Render

### 1. Create MongoDB Atlas

Create a MongoDB Atlas cluster and database. Create a database user and copy the connection string.

For the first deployment, configure Atlas Network Access so Render can connect. A common setup is allowing `0.0.0.0/0` with a strong database password; for production, use tighter network/security controls where available.

### 2. Put this project on GitHub

Create a GitHub repository and upload all files/folders from this project.

Do NOT upload your `.env` file.

### 3. Create Render Web Service

On Render:
- New -> Web Service
- Connect your GitHub repository
- Runtime: Node
- Build Command: `npm install`
- Start Command: `npm start`

### 4. Add Environment Variables

In Render -> Environment, add:

`MONGODB_URI` = your MongoDB Atlas connection string

`ADMIN_USERNAME` = `abtech11223344`

`ADMIN_PASSWORD` = `11223344`

`NODE_VERSION` = `20`

You can use a stronger admin password before going live.

### 5. Deploy

Click Deploy. Render will install dependencies and start the Express server.

Your live address will be similar to:

`https://your-service-name.onrender.com`

## Important

This version stores uploaded PDF data in MongoDB. This is intentional because the local filesystem of a typical Render Web Service should not be treated as permanent storage.

For a large number of PDFs, consider object storage such as Cloudinary, AWS S3, or another persistent file-storage service.

## Future TEST section

The three TEST buttons are already in the UI. When you are ready, a test collection/API can be added to MongoDB with:
- Test title
- Class
- Subject
- Questions
- Options
- Correct answer
- Marks
- Timer
- Result
