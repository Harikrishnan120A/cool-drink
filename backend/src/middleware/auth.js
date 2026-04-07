const { User } = require('../models/User');
const { verifyAuthToken } = require('../utils/jwt');

const getTokenFromHeader = (headerValue) => {
  if (!headerValue) {
    return null;
  }

  const [type, token] = headerValue.split(' ');

  if (type !== 'Bearer' || !token) {
    return null;
  }

  return token;
};

const authenticate = async (request, response, next) => {
  try {
    const token = getTokenFromHeader(request.headers.authorization);

    if (!token) {
      response.status(401).json({ message: 'Authentication required.' });
      return;
    }

    const payload = verifyAuthToken(token);
    const user = await User.findById(payload.userId).select('name email role isActive');

    if (!user || !user.isActive) {
      response.status(401).json({ message: 'Invalid or inactive user.' });
      return;
    }

    request.user = {
      userId: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    };

    next();
  } catch (_error) {
    response.status(401).json({ message: 'Invalid or expired token.' });
  }
};

const authorizeRoles = (...allowedRoles) => {
  return (request, response, next) => {
    if (!request.user) {
      response.status(401).json({ message: 'Authentication required.' });
      return;
    }

    if (!allowedRoles.includes(request.user.role)) {
      response.status(403).json({ message: 'You do not have permission to perform this action.' });
      return;
    }

    next();
  };
};

module.exports = {
  authenticate,
  authorizeRoles,
};
