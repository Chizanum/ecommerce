import express from 'express';
import path from 'path';
import { clerkMiddleware } from '@clerk/express'
import { ENV } from './config/env.js';
import { connectDB } from './config/db.js';
const app = express();

// Parse JSON request bodies
app.use(express.json());
// Initialize Clerk middleware
app.use(clerkMiddleware());
// Get __dirname in ES module
const __dirname = path.resolve();

app.get("/api/health", (req, res) => {
  res.status(200).json({message: "API is healthy" });
});

const adminDistPath = path.join(__dirname, '../admin', 'dist');
//make our app ready for deployment
if (ENV.NODE_ENV === 'production') {
  app.use(express.static(adminDistPath));

  app.get('/{*any}', (req, res) => {
    res.sendFile(path.join(adminDistPath, 'index.html'));
  });
}

app.listen(ENV.PORT, () => {
  console.log(`Server is running on port ${ENV.PORT} ..`);
  connectDB();
}).on('error', (err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});