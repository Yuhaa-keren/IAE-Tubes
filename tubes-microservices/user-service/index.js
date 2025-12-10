// user-service/index.js
const express = require('express');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const app = express();
app.use(express.json());

// Load Private Key
const PRIVATE_KEY = fs.readFileSync(path.join(__dirname, 'keys', 'private.key'), 'utf8');

// Dummy Database (In-Memory)
const users = [];

app.post('/register', async (req, res) => {
    const { username, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 8);
    users.push({ username, password: hashedPassword });
    res.status(201).json({ message: 'User created' });
});

app.post('/login', async (req, res) => {
    const { username, password } = req.body;
    const user = users.find(u => u.username === username);

    if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ username }, PRIVATE_KEY, { algorithm: 'RS256', expiresIn: '1h' });
    
    res.json({ token });
});
app.get('/users/profile', (req, res) => {
    // Endpoint internal/test
    res.json({ message: "Data user dari User Service" });
});

app.listen(3001, () => {
    console.log('User Service running on port 3001');
});