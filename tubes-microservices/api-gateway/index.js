// api-gateway/index.js
const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
app.use(cors()); // Allow frontend access

// Load Public Key
const PUBLIC_KEY = fs.readFileSync(path.join(__dirname, 'keys', 'public.key'), 'utf8');

// Middleware Auth
const verifyToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) return res.sendStatus(401);

    // Verifikasi menggunakan Public Key
    jwt.verify(token, PUBLIC_KEY, { algorithms: ['RS256'] }, (err, user) => {
        if (err) {
            console.error("Token invalid:", err.message);
            return res.sendStatus(403);
        }
        req.user = user;
        next();
    });
};

// Public Route: Auth (User Service)
app.use('/auth', createProxyMiddleware({ 
    target: 'http://user-service:3001', 
    changeOrigin: true 
}));

// Protected Route: GraphQL (Task Service)
// Kita cek token dulu sebelum proxy ke task service
app.use('/graphql', verifyToken, createProxyMiddleware({ 
    target: 'http://task-service:3002', 
    changeOrigin: true,
    ws: true // Enable WebSocket proxying for subscriptions
}));

app.listen(8080, () => {
    console.log('API Gateway running on port 8080');
});