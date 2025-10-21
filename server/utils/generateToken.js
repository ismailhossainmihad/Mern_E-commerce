import jwt from 'jsonwebtoken';

/**
 * Generate a JSON Web Token for the provided user id. The token
 * expires after 30 days. Tokens are used for authenticating API
 * requests. The JWT secret must be provided via the environment.
 *
 * @param {string} id MongoDB user identifier
 */
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

export default generateToken;