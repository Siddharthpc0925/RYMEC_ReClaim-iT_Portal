const jwt = require('jsonwebtoken');
const { db } = require('../lib/db');

const JWT_SECRET = process.env.JWT_SECRET || 'rymec-reclaim-it-super-secret-jwt-token-key-2026';

async function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required. Please log in.' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    // 1. Try finding by email (most accurate and unique)
    let user = null;
    if (decoded.email) {
      user = await db.findUser(decoded.email);
    }

    // 2. Try finding by database ID
    if (!user && decoded.id) {
      user = await db.findUser(String(decoded.id));
    }

    // 3. Try finding by roll_no / USN
    if (!user && decoded.roll_no) {
      user = await db.findUser(decoded.roll_no);
    }

    // 4. In-memory fallback
    if (!user) {
      user = db.profiles.find(p =>
        (decoded.email && p.email && p.email.toLowerCase() === decoded.email.toLowerCase()) ||
        String(p.id) === String(decoded.id) ||
        (decoded.roll_no && p.roll_no && p.roll_no.toUpperCase() === decoded.roll_no.toUpperCase())
      );
    }

    if (!user) {
      return res.status(401).json({ error: 'User account not found.' });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token.' });
  }
}

async function optionalAuthenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      let user = null;
      if (decoded.email) {
        user = await db.findUser(decoded.email);
      }
      if (!user && decoded.id) {
        user = await db.findUser(String(decoded.id));
      }
      if (!user && decoded.roll_no) {
        user = await db.findUser(decoded.roll_no);
      }
      if (!user) {
        user = db.profiles.find(p =>
          (decoded.email && p.email && p.email.toLowerCase() === decoded.email.toLowerCase()) ||
          String(p.id) === String(decoded.id)
        );
      }
      req.user = user || null;
    } catch (err) {
      req.user = null;
    }
  } else {
    req.user = null;
  }
  next();
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Access denied: Admin credentials required.' });
  }
  next();
}

module.exports = {
  authenticate,
  optionalAuthenticate,
  requireAdmin,
  JWT_SECRET
};
