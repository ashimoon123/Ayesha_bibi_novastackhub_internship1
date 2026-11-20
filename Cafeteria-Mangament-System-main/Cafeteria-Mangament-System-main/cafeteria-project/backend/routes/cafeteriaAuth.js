const express = require('express');
const bcrypt = require('bcryptjs'); // standardizing bcrypt plugin
const jwt = require('jsonwebtoken');
const supabase = require('../database');
const { isAccountLocked, recordFailedLogin, recordSuccessfulLogin } = require('../utils/loginRateLimiter');
const router = express.Router();

// POST /api/cafeteria/login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required.' });
        }

        const lockCheck = isAccountLocked('cafeteria', email);
        if (lockCheck.locked) {
            return res.status(429).json({
                message: `Account is temporarily locked due to 5 consecutive failed login attempts. Please try again in ${lockCheck.remainingMinutes} minute(s).`,
                code: 'ACCOUNT_LOCKED',
                remainingMinutes: lockCheck.remainingMinutes,
            });
        }

        const { data: cafeteria, error } = await supabase
            .from('cafeterias')
            .select('*')
            .eq('email', email)
            .maybeSingle();

        if (error) return res.status(500).json({ message: 'Database error.' });
        if (!cafeteria) {
            const failInfo = recordFailedLogin('cafeteria', email);
            if (failInfo.locked) {
                return res.status(429).json({ message: failInfo.message, code: 'ACCOUNT_LOCKED', remainingMinutes: failInfo.remainingMinutes });
            }
            return res.status(401).json({ message: failInfo.message });
        }

        const isMatch = await bcrypt.compare(password, cafeteria.password);
        if (!isMatch) {
            const failInfo = recordFailedLogin('cafeteria', email);
            if (failInfo.locked) {
                return res.status(429).json({ message: failInfo.message, code: 'ACCOUNT_LOCKED', remainingMinutes: failInfo.remainingMinutes });
            }
            return res.status(401).json({ message: failInfo.message });
        }

        // Successful login
        recordSuccessfulLogin('cafeteria', email);

        const token = jwt.sign(
            { id: cafeteria.id, email: cafeteria.email, role: 'cafeteria' },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            token,
            cafeteria: {
                id: cafeteria.id,
                name: cafeteria.name,
                email: cafeteria.email,
                location: cafeteria.location,
                contact: cafeteria.contact,
                role: 'cafeteria'
            }
        });
    } catch (err) {
        console.error('Cafeteria login error:', err);
        res.status(500).json({ message: 'Server error.' });
    }
});

module.exports = router;
