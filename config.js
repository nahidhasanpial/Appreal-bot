/**
 * ============================================================
 *  config.js — Apparel Bot Configuration (Gemini Version)
 * ============================================================
 */

module.exports = {
  // ── Meta Credentials ─────────────────────────────────────
  PAGE_ACCESS_TOKEN: process.env.PAGE_ACCESS_TOKEN || "EAAUsUlWjRHIBRERHjNtKKVpVOQpE68jEFI68fyYgXNMQp8MnxxQWBhMqWMUU3HGZANi42if80bM0URO2wkhpXRxuNFWCjk0S6P9bmPy5CjXmuvacIoSZAMm7bxoAVZATae080pZAPZCTXKFgasDAkp1vT4PWO0BPBzCkut1wI0yJFaQ6PA6CnY6d250jdu9cf3BMG",
  VERIFY_TOKEN: process.env.VERIFY_TOKEN || "apparel_bot_verify_2024",

  // ── Google Gemini AI (FREE!) ──────────────────────────────
  // Get from: aistudio.google.com → Get API Key
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || "AIzaSyAaL7aB1OV5cajRL95_mlj0aYjSGR2sppM",

  // ── Your Store Info ──────────────────────────────────────
  BUSINESS_NAME: "আপনার স্টোরের নাম",

  BUSINESS_DESCRIPTION: `
    We are an online clothing store based in Dhaka, Bangladesh.
    We sell men's and women's fashion including tops, bottoms, ethnic wear,
    western wear, and accessories. We deliver all over Bangladesh.
    We accept bKash, Nagad, and cash on delivery (Dhaka only).
  `,

  // ── Force Away Mode ───────────────────────────────────────
  FORCE_AWAY: false,

  // ── Server ───────────────────────────────────────────────
  PORT: process.env.PORT || 3000,
};
