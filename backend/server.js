require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Resend } = require('resend'); // Import Resend

const app = express();
app.use(cors());
app.use(express.json());

const resend = new Resend(process.env.RESEND_API_KEY); // Initialize Resend

// This is a simple in-memory store for OTPs. It will reset if the server restarts.
const otpStore = {};

// Endpoint to send an OTP
app.post('/api/send-otp', async (req, res) => {
  const { email } = req.body;

  if (!email || !email.endsWith('@iitj.ac.in')) {
    return res.status(400).json({ message: 'A valid @iitj.ac.in email is required.' });
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const expiry = Date.now() + 10 * 60 * 1000; // OTP is valid for 10 minutes
  otpStore[email] = { code: otp, expiry };
  console.log(`Generated OTP for ${email}: ${otp}`);

  // --- Sending the Email using Resend ---
  try {
    const { data, error } = await resend.emails.send({
      from: 'M.Tech(DCSE)2024 <noreply@mdcse24.site>', 
      to: [email],
      subject: 'Your Login Code for IITJ M.Tech Portal',
      html: `<strong>Your one-time login code is: ${otp}</strong><p>This code will expire in 10 minutes.</p>`,
    });

    if (error) {
      console.error({error})
      return res.status(400).json(error);
    }

    res.status(200).json({ message: 'OTP sent successfully.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to send OTP.' });
  }
});

// Endpoint to verify the OTP
app.post('/api/verify-otp', (req, res) => {
    const { email, otp } = req.body;
    if (!otpStore[email] || Date.now() > otpStore[email].expiry) {
        delete otpStore[email];
        return res.status(400).json({ message: 'OTP has expired or was not requested.' });
    }
    if (otp === otpStore[email].code) {
        delete otpStore[email];
        return res.status(200).json({ success: true, message: 'Login successful!' });
    } else {
        return res.status(400).json({ message: 'Invalid OTP.' });
    }
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
});