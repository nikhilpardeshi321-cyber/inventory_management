const jwt = require('jsonwebtoken');

function sellerAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ status: false, message: 'Authorization header missing' });
  }

  const [, token] = authHeader.split(' ');
  if (!token) {
    return res.status(401).json({ status: false, message: 'Token missing' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret_key');

    if (!decoded.role || decoded.role.toLowerCase() !== 'seller') {
      return res
        .status(403)
        .json({ status: false, message: 'User is not allowed to access seller resources' });
    }

    req.admin = decoded; // keep same property name used elsewhere
    return next();
  } catch (err) {
    return res.status(401).json({ status: false, message: 'Invalid or expired token' });
  }
}

module.exports = sellerAuth;


