const express = require('express');
const router = express.Router();
const User = require('../model/User');

// Return simple array of usernames (optional)
router.get('/', async (req, res) => {
    try {
        const users = await User.find().select('username -_id').lean();
        return res.json(users.map(u => u.username));
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
});

// Check if a username exists (case-insensitive). Query: /users/exists?user=alice
router.get('/exists', async (req, res) => {
    const { user } = req.query;
    if (!user) return res.status(400).json({ message: 'user query required' });
    try {
        const found = await User.findOne({ username: new RegExp(`^${user}$`, 'i') }).lean();
        return res.json({ exists: !!found });
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
});

module.exports = router;
