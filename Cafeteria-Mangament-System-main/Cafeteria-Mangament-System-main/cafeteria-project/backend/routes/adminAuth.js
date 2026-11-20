const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const supabase = require('../database');
const { isAccountLocked, recordFailedLogin, recordSuccessfulLogin } = require('../utils/loginRateLimiter');

const router = express.Router();

// Seed initial admin if it doesn't exist
const seedAdmin = async () => {
    try {
        const adminEmail = 'admin@culinary.edu';
        const adminPassword = 'adminpassword';
        
        const { data: row, error } = await supabase
            .from('users')
            .select('*')
            .eq('email', adminEmail)
            .maybeSingle();

        if (error) {
            console.error("Error checking for admin user", error);
            return;
        }

        if (!row) {
            const hashedPassword = await bcrypt.hash(adminPassword, 10);
            const { error: insertErr } = await supabase
                .from('users')
                .insert({
                    name: 'Alex Mercer',
                    email: adminEmail,
                    password: hashedPassword,
                    role: 'admin',
                    contact: '555-0199'
                });

            if (insertErr) console.error("Error seeding admin", insertErr.message);
            else console.log("Seeded default admin user: admin@culinary.edu / adminpassword");
        }
    } catch (err) {
        console.error("Unexpected error in seedAdmin", err);
    }
};

setTimeout(seedAdmin, 2000); // Give time for db to connect if needed

// Admin Login Route
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const lockCheck = isAccountLocked('admin', email);
        if (lockCheck.locked) {
            return res.status(429).json({
                message: `Account is temporarily locked due to 5 consecutive failed login attempts. Please try again in ${lockCheck.remainingMinutes} minute(s).`,
                code: 'ACCOUNT_LOCKED',
                remainingMinutes: lockCheck.remainingMinutes,
            });
        }
        
        const { data: user, error } = await supabase
            .from('users')
            .select('*')
            .eq('email', email)
            .eq('role', 'admin')
            .maybeSingle();

        if (error) return res.status(500).json({ message: "Database error" });
        if (!user) {
            const failInfo = recordFailedLogin('admin', email);
            if (failInfo.locked) {
                return res.status(429).json({ message: failInfo.message, code: 'ACCOUNT_LOCKED', remainingMinutes: failInfo.remainingMinutes });
            }
            return res.status(401).json({ message: "Invalid credentials or not an admin" });
        }
        
        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            const failInfo = recordFailedLogin('admin', email);
            if (failInfo.locked) {
                return res.status(429).json({ message: failInfo.message, code: 'ACCOUNT_LOCKED', remainingMinutes: failInfo.remainingMinutes });
            }
            return res.status(401).json({ message: failInfo.message });
        }
        
        // Successful login
        recordSuccessfulLogin('admin', email);

        const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });
        
        res.json({ token, admin: { name: user.name, email: user.email } });
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;
