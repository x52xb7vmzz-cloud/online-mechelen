import jwt from 'jsonwebtoken';

const secret = process.env.JWT_SECRET || 'change-me';

export function issueToken(payload) {
  return jwt.sign(payload, secret, { expiresIn: '12h' });
}

export function requireAdmin(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: 'Missing token' });
  }

  try {
    const decoded = jwt.verify(token, secret);
    req.admin = decoded;
    return next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}
