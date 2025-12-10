import jwt from 'jsonwebtoken';

export function verifyToken(req, res, next, secret='your-secret-key') {
  const token = req.cookies.token;
  if (token == null) {
    return res.status(401).json({ error: 'Access denied' });
  }
  try {
    const decrypt = jwt.verify(token, secret);
    req.userId = decrypt.userId;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};