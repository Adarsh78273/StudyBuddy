import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { AppError } from '../lib/AppError.js';
import { asyncHandler } from '../lib/asyncHandler.js';

export const requireAuth = asyncHandler(async (request, _response, next) => {
  const token = request.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) throw new AppError(401, 'Please log in to continue.');

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new AppError(401, 'Your session is invalid or has expired. Please log in again.');
  }

  const user = await User.findById(payload.sub).select('_id name email role');
  if (!user) throw new AppError(401, 'This account no longer exists.');
  request.user = user;
  next();
});

export function requireRole(...roles) {
  return (request, _response, next) => {
    if (!request.user || !roles.includes(request.user.role)) {
      return next(new AppError(403, 'You do not have permission to access this resource.'));
    }
    next();
  };
}
