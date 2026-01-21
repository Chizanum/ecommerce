import express from 'express';
import path from 'path';
import { clerkMiddleware } from '@clerk/express'
import { serve } from 'inngest/express'
import { functions, inngest } from './config/inngest.js';
import { ENV } from './config/env.js';
import { connectDB } from './config/db.js';
import adminRoutes from './routes/admin.route.js';
import userRoutes from './routes/user.route.js';
import orderRoutes from './routes/order.route.js';
import reviewRoutes from './routes/review.route.js';
import productRoutes from './routes/product.route.js';
import cartRoutes from './routes/cart.route.js';
import categoryRoutes from './routes/category.route.js';
import paymentRoutes from './routes/payment.route.js';
import webhookRoutes from './routes/webhook.route.js';
import configRoutes from './routes/config.route.js';
import cors from 'cors';


const app = express();

// Webhook must be before express.json() to handle raw body
app.use('/api/webhooks', webhookRoutes);

// Parse JSON request bodies
app.use(express.json());
// Initialize Clerk middleware
if (!ENV.CLERK_SECRET_KEY) {
  throw new Error('CLERK_SECRET_KEY environment variable is required');// eslint-disable-line
}
app.use(cors({ origin: ENV.CLIENT_URL, credentials: true }));
app.use(clerkMiddleware());

app.use(
  "/api/inngest",
  serve({
    client: inngest,
    functions,
  })
);

app.use('/api/admin', adminRoutes);
app.use('/api/users', userRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/config', configRoutes);




// Get __dirname in ES module
const __dirname = path.resolve();

app.get("/api/health", (req, res) => {
  res.status(200).json({ message: "API is healthy" });
});

const adminDistPath = path.join(__dirname, '../admin', 'dist');
//make our app ready for deployment
if (ENV.NODE_ENV === 'production') {
  app.use(express.static(adminDistPath));

  app.get('/{*any}', (req, res) => {
    res.sendFile(path.join(adminDistPath, 'index.html'));
  });
}

connectDB()
  .then(() => {
    app.listen(ENV.PORT, () => {
      console.log(`Server is running on port ${ENV.PORT} ..`);
    }).on('error', (err) => {
      console.error('Failed to start server:', err);
      process.exit(1);
    });
  })
  .catch((err) => {
    console.error('Failed to connect to database:', err);
    process.exit(1);
  });