/**
 * ============================================================
 *  Meta Messenger Auto-Reply Bot — Apparel Edition
 *  Online Clothing Store | English + Bangla Support
 *  Powered by Google Gemini AI (FREE!)
 * ============================================================
 */

const express = require("express");
const axios = require("axios");
const config = require("./config");
const { keywordReplies, awayMessage, welcomeMessage } = require("./replies");

const app = express();
app.use(express.json());

// Track first-time users for welcome message
const seenUsers = new Set();

// ─────────────────────────────────────────────
//  WEBHOOK VERIFICATION
// ─────────────────────────────────────────────
app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === config.VERIFY_TOKEN) {
    console.log("✅ Webhook verified by Meta!");
    return res.status(200).send(challenge);
  }
  console.error("❌ Webhook verification failed.");
  res.sendStatus(403);
});

// ─────────────────────────────────────────────
//  RECEIVE MESSAGES FROM META
// ─────────────────────────────────────────────
app.post("/webhook", async (req, res) => {
  const body = req.body;
  if (body.object !== "page") return res.sendStatus(404);

  for (const entry of body.entry || []) {
    for (const event of entry.messaging || []) {
      if (event.message && !event.message.is_echo) {
        await handleMessage(event);
      }
    }
  }

  res.status(200).send("EVENT_RECEIVED");
});

// ─────────────────────────────────────────────
//  CORE MESSAGE HANDLER
// ─────────────────────────────────────────────
async function handleMessage(event) {
  const senderId = event.sender.id;
  const messageText = (event.message.text || "").trim();

  console.log(`📩 From ${senderId}: "${messageText}"`);

  try {
    // 1️⃣ Welcome message for new users
    if (!seenUsers.has(senderId)) {
      seenUsers.add(senderId);
      await sendMessage(senderId, welcomeMessage);
      await sleep(1500);
    }

    // 2️⃣ Away / offline mode
    if (isAwayTime()) {
      await sendMessage(senderId, awayMessage);
      return;
    }

    // 3️⃣ Keyword match
    const keywordReply = matchKeyword(messageText);
    if (keywordReply) {
      await sendTypingIndicator(senderId);
      await sleep(humanDelay(keywordReply));
      await sendMessage(senderId, keywordReply);
      return;
    }

    // 4️⃣ Gemini AI smart reply
    await sendTypingIndicator(senderId);
    const aiReply = await generateAIReply(messageText);
    await sleep(humanDelay(aiReply));
    await sendMessage(senderId, aiReply);

  } catch (err) {
    console.error("❌ Error:", err.message);
  }
}

// ─────────────────────────────────────────────
//  KEYWORD MATCHING
// ─────────────────────────────────────────────
function matchKeyword(text) {
  const lower = text.toLowerCase();
  for (const { keywords, reply } of keywordReplies) {
    if (keywords.some((kw) => lower.includes(kw.toLowerCase()))) {
      return reply;
    }
  }
  return null;
}

// ─────────────────────────────────────────────
//  AI REPLY — Google Gemini (FREE)
// ─────────────────────────────────────────────
async function generateAIReply(userMessage) {
  const systemPrompt = `You are a friendly, knowledgeable customer service representative for "${config.BUSINESS_NAME}", an online clothing store based in Bangladesh.

YOUR PERSONALITY:
- Warm, helpful, and genuinely enthusiastic about fashion
- Speak naturally like a real person — not a robot
- Use light, friendly emojis occasionally (don't overdo it)
- Keep replies short: 2–4 sentences max
- Never use bullet points or formal lists

LANGUAGE RULES:
- If the customer writes in Bangla, reply in Bangla
- If the customer writes in English, reply in English
- If mixed, reply in a natural mix (Banglish is fine!)
- Use respectful tone — "আপনি" in Bangla

BUSINESS INFO:
${config.BUSINESS_DESCRIPTION}

WHAT YOU KNOW:
- Size guide: S (32-34"), M (36-38"), L (40-42"), XL (44-46"), XXL (48-50")
- Delivery: Dhaka 1-2 days, Outside Dhaka 3-5 days (via Pathao/Steadfast)
- Return policy: 3 days exchange only (unworn, tag intact)
- Payment: bKash, Nagad, bank transfer, cash on delivery (Dhaka only)
- Custom orders: available with 7-10 days lead time

If you don't know something specific, say you'll check and get back to them shortly.`;

  const response = await axios.post(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${config.GEMINI_API_KEY}`,
    {
      system_instruction: {
        parts: [{ text: systemPrompt }]
      },
      contents: [
        {
          role: "user",
          parts: [{ text: userMessage }]
        }
      ],
      generationConfig: {
        maxOutputTokens: 300,
        temperature: 0.9,
      }
    }
  );

  const reply = response.data.candidates[0].content.parts[0].text;
  return reply.trim();
}

// ─────────────────────────────────────────────
//  SEND MESSAGE
// ─────────────────────────────────────────────
async function sendMessage(recipientId, text) {
  await axios.post(
    `https://graph.facebook.com/v19.0/me/messages`,
    {
      recipient: { id: recipientId },
      message: { text },
      messaging_type: "RESPONSE",
    },
    { params: { access_token: config.PAGE_ACCESS_TOKEN } }
  );
  console.log(`✉️  Sent: "${text.substring(0, 60)}..."`);
}

// ─────────────────────────────────────────────
//  TYPING INDICATOR
// ─────────────────────────────────────────────
async function sendTypingIndicator(recipientId) {
  await axios.post(
    `https://graph.facebook.com/v19.0/me/messages`,
    {
      recipient: { id: recipientId },
      sender_action: "typing_on",
    },
    { params: { access_token: config.PAGE_ACCESS_TOKEN } }
  );
}

// ─────────────────────────────────────────────
//  AUTO AWAY MODE (10am - 9pm Bangladesh time)
// ─────────────────────────────────────────────
function isAwayTime() {
  if (config.FORCE_AWAY) return true;
  const bdHour = (new Date().getUTCHours() + 6) % 24;
  return bdHour < 10 || bdHour >= 21;
}

// ─────────────────────────────────────────────
//  HUMAN-LIKE DELAY
// ─────────────────────────────────────────────
function humanDelay(text) {
  const words = text.split(" ").length;
  const jitter = Math.random() * 500;
  return Math.min(800 + words * 65 + jitter, 4500);
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

// ─────────────────────────────────────────────
//  START SERVER
// ─────────────────────────────────────────────
const PORT = config.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n🚀 Apparel Bot running on port ${PORT}`);
  console.log(`🛍️  Store: ${config.BUSINESS_NAME}`);
  console.log(`🤖 AI: Google Gemini (Free)`);
  console.log(`📌 Webhook: https://YOUR_DOMAIN/webhook`);
  console.log(`🕐 Away mode: ${isAwayTime() ? "✅ Active" : "❌ Inactive (open)"}\n`);
});
