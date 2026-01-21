import { Router } from "express";
import { handlePaystackWebhook } from "../controllers/webhook.controller.js";
import express from 'express';

const router = Router();

// Webhook endpoint needs raw body for signature verification
router.post("/paystack", express.raw({ type: 'application/json' }), handlePaystackWebhook);

export default router;
