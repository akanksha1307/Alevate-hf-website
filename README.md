# Alevate HF Website — Final Source Package

Responsive Alevate HF website with the supplied logo, anatomical human-heart illustration, all requested content sections, and a working server-side contact form.

## Contact form email delivery

When a visitor submits the Contact form, the Node.js server sends the enquiry to:

**alevatehf@gmail.com**

The email includes the visitor's name, email address, subject and message. The visitor's email is set as `Reply-To`, so the Alevate HF team can reply directly.

### Important: SMTP setup is required

The browser cannot securely send email directly through a Gmail account. This project uses a small Node.js/Express backend and Nodemailer. SMTP credentials are stored in a private `.env` file on the server and are never exposed in the website's browser code.

For Gmail SMTP:
1. Sign in to the Google account `alevatehf@gmail.com`.
2. Enable 2-Step Verification.
3. Create a Google App Password from the Google Account security settings (if App Passwords are available for this account).
4. Copy `.env.example` to a new file named `.env`.
5. Paste the 16-character App Password into `SMTP_PASS`. Do not use the normal Gmail password.
6. Keep `.env` private. Never upload it to a public repository or share it.

Example `.env`:
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=alevatehf@gmail.com
SMTP_PASS=your-16-character-app-password
PORT=3000
```

## Run the website locally
Requires Node.js 18 or later.

1. Extract this ZIP.
2. Open a terminal in the extracted project folder.
3. Install dependencies:
   ```bash
   npm install
   ```
4. Create `.env` as described above.
5. Start the website:
   ```bash
   npm start
   ```
6. Open `http://localhost:3000`.

The contact form posts to `/api/contact`; the server sends the email to the fixed recipient `alevatehf@gmail.com`.

## Deploying online
Deploy the entire project (including `server.js` and `package.json`) to a Node.js hosting provider that supports persistent Node applications and environment variables. Configure the SMTP variables in the host's private environment-variable settings. Use HTTPS. Do not deploy this as static-only hosting, because static hosting cannot run the email backend. Test the contact form after deployment.

## Included
- `index.html` — complete page structure and content sections
- `styles.css` — responsive visual styling
- `script.js` — navigation, archive filters and contact form submission
- `server.js` — secure server-side contact email endpoint
- `package.json` — Node.js dependencies and start script
- `.env.example` — SMTP configuration template
- `.gitignore` — excludes `.env` and dependencies
- `assets/elevate-hf-logo.jpg` — original supplied logo artwork (unchanged)
- `assets/human-heart.svg` — local anatomical human-heart illustration

## Before launch
- Add final approved committee/faculty details, partner logo, brochure, agenda, event photos, video links, Instagram profile and legal pages.
- Configure SMTP credentials privately on the server.
- Consider adding CAPTCHA or an email verification workflow if the site receives spam.
- Do not collect or send confidential patient/medical information through this general contact form.
