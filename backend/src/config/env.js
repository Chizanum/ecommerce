import dotenv from 'dotenv';

dotenv.config();

export const ENV = {
    NODE_ENV: process.env.NODE_ENV,
   PORT: process.env.PORT || 5000,
    DB_URL: process.env.DB_URL,
}

// Validate required variables
if (!ENV.DB_URL && ENV.NODE_ENV === 'production') {
  throw new Error('DB_URL environment variable is required in production');
}