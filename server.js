require("dotenv").config();

const express = require("express");
const nodemailer = require("nodemailer");
const rateLimit = require("express-rate-limit");
const helmet = require("helmet");
const path = require("path");
const OpenAI = require("openai");


const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});
const app = express();
const PORT = Number(process.env.PORT || 3000);
const CONTACT_EMAIL = "alevatehf@gmail.com";

app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: "20kb" }));
app.use(express.static(path.join(__dirname), { index: "index.html" }));

app.use("/api/contact", rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many enquiries from this connection. Please try again later." }
}));

function cleanText(value, maxLength) {
  return String(value || "").trim().slice(0, maxLength);
}

app.post("/api/contact", async (req, res) => {
  try {
    const name = cleanText(req.body.name, 100);
    const email = cleanText(req.body.email, 254);
    const subject = cleanText(req.body.subject, 180);
    const message = cleanText(req.body.message, 5000);
    const websiteTrap = cleanText(req.body.website, 200);

    // Quietly accept honeypot submissions without sending email.
    if (websiteTrap) return res.status(200).json({ ok: true });

    if (!name || !email || !subject || !message) {
      return res.status(400).json({ message: "Please complete all required fields." });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: "Please enter a valid email address." });
    }
    if (/[\r\n]/.test(email) || /[\r\n]/.test(subject)) {
      return res.status(400).json({ message: "Invalid form input." });
    }

    const requiredEnv = ["SMTP_HOST", "SMTP_PORT", "SMTP_USER", "SMTP_PASS"];
    const missing = requiredEnv.filter((key) => !process.env[key]);
    if (missing.length) {
      console.error("Contact email is not configured. Missing:", missing.join(", "));
      return res.status(503).json({ message: "The enquiry service is temporarily unavailable. Please email alevatehf@gmail.com directly." });
    }

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),
      secure: String(process.env.SMTP_SECURE || "false") === "true",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });

    await transporter.sendMail({
      from: `"Alevate HF Website" <${process.env.SMTP_USER}>`,
      to: CONTACT_EMAIL,
      replyTo: { name, address: email },
      subject: `Website enquiry: ${subject}`,
      text: [
        "New enquiry received from the Alevate HF website.",
        "",
        `Name: ${name}`,
        `Email: ${email}`,
        `Subject: ${subject}`,
        "",
        "Message:",
        message
      ].join("\n")
    });

    return res.status(200).json({ ok: true, message: "Enquiry sent successfully." });
  } catch (error) {
    console.error("Contact form email error:", error);
    return res.status(500).json({ message: "We could not send your enquiry right now. Please try again or email alevatehf@gmail.com directly." });
  }
});

app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.post(
  "/api/chat",
  rateLimit({
    windowMs: 60 * 1000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
  }),
  async (req, res) => {
    try {
      const message = req.body?.message?.trim();

      if (!message) {
        return res.status(400).json({
          error: "Please enter a message.",
        });
      }

      if (message.length > 2000) {
        return res.status(400).json({
          error: "Message is too long. Please keep it under 2000 characters.",
        });
      }

      const response = await openai.responses.create({
        model: process.env.OPENAI_MODEL || "gpt-5.6-luna",
          instructions: `
          You are the official Alevate HF website assistant.

Your role is to help website visitors understand Alevate HF.

ABOUT ALEVATE HF:
- Alevate HF is an academic initiative focused on Heart Failure.
- Alevate HF 2026 is a scientific conference.
- The website provides information about scientific meetings,
  masterclasses, webinars, clinical workshops and educational videos.

YOUR RESPONSIBILITIES:
- Answer questions about Alevate HF.
- Explain its academic activities and educational resources.
- Guide visitors to the relevant sections of the website.
- Help visitors find video archives and contact information.

IMPORTANT RULES:
- Be friendly, professional and concise.
- Use simple language.
- Never invent event dates, faculty names, fees, registration links
  or academic program details.
- If information is unavailable, politely say that it is not
  currently available on the website.
- Do not provide medical diagnosis or treatment advice.
- Do not pretend to have access to private registration information.
- Answer unrelated questions politely and guide visitors back
  to Alevate HF.

Always represent Alevate HF professionally.
`,
        input: message,
        max_output_tokens: 350,
      });

      res.json({
        reply: response.output_text || "Sorry, I couldn't generate a response.",
      });
    } catch (error) {
  console.error("Chatbot API error:", error);
  res.status(500).json({
    error: error.message || "Something went wrong."
  });
}
  }
);

app.listen(PORT, () => {
  console.log(`Alevate HF website running at http://localhost:${PORT}`);
});
