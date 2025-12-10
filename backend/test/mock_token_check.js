// This is copied from the real tokenCheck.js but with dependency injection for the tests
// You can easily see that they are equivalent
export function verifyToken(req, res, next, verify, secret='your-secret-key') {
    const token = req.cookies.token;
    if (token == null) {
      return res.status(401).json({ error: 'Access denied' });
    }
    try {
      const decrypt = verify(token, secret);
      req.userId = decrypt.userId;
      next();
    } catch (error) {
      res.status(401).json({ error: 'Invalid token' });
    }
  };