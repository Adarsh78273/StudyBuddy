import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { AppError } from '../lib/AppError.js';
import { asyncHandler } from '../lib/asyncHandler.js';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const createToken = (user) => jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '1d' });

export const register = asyncHandler(async (request, response) => {
  const name = typeof request.body.name === 'string' ? request.body.name.trim() : '';
  const email = typeof request.body.email === 'string' ? request.body.email.trim().toLowerCase() : '';
  const password = typeof request.body.password === 'string' ? request.body.password : '';
  if (name.length < 2 || name.length > 60) throw new AppError(400, 'Name must be between 2 and 60 characters.');
  if (!emailPattern.test(email) || email.length > 254) throw new AppError(400, 'Enter a valid email address.');
  if (password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) throw new AppError(400, 'Password must be at least 8 characters and no more than 72 bytes.');
  const user = await User.create({ name, email, password, role: 'student' });
  response.status(201).json({ token: createToken(user), user: user.toJSON() });
});

export const login = asyncHandler(async (request, response) => {
  const email = typeof request.body.email === 'string' ? request.body.email.trim().toLowerCase() : '';
  const password = typeof request.body.password === 'string' ? request.body.password : '';
  if (!email || !password) throw new AppError(400, 'Email and password are required.');
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) throw new AppError(401, 'Email or password is incorrect.');
  response.json({ token: createToken(user), user: user.toJSON() });
});

export function currentUser(request, response) {
  response.json({ user: request.user });
}
