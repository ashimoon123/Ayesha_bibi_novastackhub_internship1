const express = require('express');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const supabase = require('../database');
const { sendEmail } = require('../config/brevo');
const { passwordResetTemplate } = require('../utils/emailTemplates');

const router = express.Router();
const BASE_FRONTEND = process.env.FRONTEND_URL || 'https://comsats-cafeteria.vercel.app';

function hashToken(token) {
  return crypto.createHash('sha256').update(String(token).trim()).digest('hex');
}

// POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res) => {
  try {
    const { email, role = 'student' } = req.body;
    if (!email || !String(email).trim()) {
      return res.status(400).json({ message: 'Email address is required.' });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const cleanRole = ['student', 'cafeteria', 'admin'].includes(role) ? role : 'student';

    // 1. Locate user in the relevant table
    let userRecord = null;
    if (cleanRole === 'cafeteria') {
      const { data: cafe } = await supabase
        .from('cafeterias')
        .select('id, name, email')
        .eq('email', cleanEmail)
        .maybeSingle();
      userRecord = cafe;
    } else {
      const { data: user } = await supabase
        .from('users')
        .select('id, name, email, role')
        .eq('email', cleanEmail)
        .eq('role', cleanRole)
        .maybeSingle();
      userRecord = user;
    }

    // Always respond with success message to protect account privacy
    if (!userRecord) {
      return res.json({
        message: 'If an account exists with this email, a password reset link has been sent.',
      });
    }

    // 2. Generate secure token & hash
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashToken(rawToken);
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString(); // 1 hour

    // Invalidate prior unused tokens for this email & role
    await supabase
      .from('password_resets')
      .update({ used: true })
      .eq('email', cleanEmail)
      .eq('role', cleanRole)
      .eq('used', false);

    // Save token record
    const { error: insertErr } = await supabase.from('password_resets').insert({
      email: cleanEmail,
      role: cleanRole,
      token_hash: tokenHash,
      expires_at: expiresAt,
      used: false,
    });

    if (insertErr) {
      console.error('Password reset insert error:', insertErr);
      return res.status(500).json({ message: 'Failed to process password reset request.' });
    }

    // 3. Send email via Brevo
    const resetUrl = `${BASE_FRONTEND}/reset-password?token=${rawToken}&email=${encodeURIComponent(cleanEmail)}&role=${cleanRole}`;
    const emailData = passwordResetTemplate(userRecord.name, resetUrl, cleanRole);

    setImmediate(async () => {
      try {
        await sendEmail({
          to: { email: cleanEmail, name: userRecord.name },
          ...emailData,
        });
      } catch (err) {
        console.error('Password reset email failed:', err);
      }
    });

    res.json({
      message: 'If an account exists with this email, a password reset link has been sent.',
    });
  } catch (err) {
    console.error('Forgot password error:', err);
    res.status(500).json({ message: 'Server error processing request.' });
  }
});

// POST /api/auth/verify-reset-token
router.post('/verify-reset-token', async (req, res) => {
  try {
    const { token, email, role } = req.body;
    if (!token || !email) {
      return res.status(400).json({ valid: false, message: 'Token and email are required.' });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const tokenHash = hashToken(token);

    const { data: record, error } = await supabase
      .from('password_resets')
      .select('*')
      .eq('token_hash', tokenHash)
      .eq('email', cleanEmail)
      .eq('used', false)
      .maybeSingle();

    if (error || !record) {
      return res.status(400).json({ valid: false, message: 'Invalid or already used reset token.' });
    }

    if (new Date(record.expires_at) < new Date()) {
      return res.status(400).json({ valid: false, message: 'Password reset link has expired.' });
    }

    res.json({ valid: true, message: 'Token is valid.' });
  } catch (err) {
    res.status(500).json({ valid: false, message: 'Server error verifying token.' });
  }
});

// POST /api/auth/reset-password
router.post('/reset-password', async (req, res) => {
  try {
    const { token, email, role, newPassword } = req.body;
    if (!token || !email || !newPassword) {
      return res.status(400).json({ message: 'Token, email, and new password are required.' });
    }

    if (String(newPassword).length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long.' });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const cleanRole = ['student', 'cafeteria', 'admin'].includes(role) ? role : 'student';
    const tokenHash = hashToken(token);

    // Verify token
    const { data: record, error: fetchErr } = await supabase
      .from('password_resets')
      .select('*')
      .eq('token_hash', tokenHash)
      .eq('email', cleanEmail)
      .eq('used', false)
      .maybeSingle();

    if (fetchErr || !record) {
      return res.status(400).json({ message: 'Invalid or expired password reset link.' });
    }

    if (new Date(record.expires_at) < new Date()) {
      return res.status(400).json({ message: 'Password reset link has expired. Please request a new one.' });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password in the corresponding table
    if (cleanRole === 'cafeteria') {
      const { error: updateErr } = await supabase
        .from('cafeterias')
        .update({ password: hashedPassword })
        .eq('email', cleanEmail);

      if (updateErr) return res.status(500).json({ message: 'Failed to update password.' });
    } else {
      const { error: updateErr } = await supabase
        .from('users')
        .update({ password: hashedPassword })
        .eq('email', cleanEmail)
        .eq('role', cleanRole);

      if (updateErr) return res.status(500).json({ message: 'Failed to update password.' });
    }

    // Mark token as used
    await supabase
      .from('password_resets')
      .update({ used: true })
      .eq('id', record.id);

    res.json({ message: 'Your password has been successfully reset. You can now log in.' });
  } catch (err) {
    console.error('Password reset execution error:', err);
    res.status(500).json({ message: 'Server error resetting password.' });
  }
});

module.exports = router;
