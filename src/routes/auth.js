import { Router } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { User } from '../models/User.js';
import { Conversation } from '../models/Conversation.js';
import { Message } from '../models/Message.js';
import { requireAuth, signToken } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimit.js';
import { asyncHandler, HttpError } from '../utils/http.js';
import { env } from '../config/env.js';
import { sendPasswordReset } from '../services/mailer.js';
import {
  signupSchema, loginSchema, forgotSchema, resetSchema,
  changePasswordSchema, deleteAccountSchema, profileSchema,
} from '../utils/validators.js';

const router = Router();
const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');
const session = (user) => ({ token: signToken(user), user: user.toPublic() });

router.post('/signup', authLimiter, asyncHandler(async (req, res) => {
  const { name, email, password } = signupSchema.parse(req.body);
  if (await User.exists({ email })) throw new HttpError(409, 'That email is already registered');
  const user = await User.create({ name, email, passwordHash: await bcrypt.hash(password, 12) });
  res.status(201).json(session(user));
}));

router.post('/login', authLimiter, asyncHandler(async (req, res) => {
  const { email, password } = loginSchema.parse(req.body);
  const user = await User.findOne({ email }).select('+passwordHash');
  const ok = user && (await bcrypt.compare(password, user.passwordHash));
  if (!ok) throw new HttpError(401, 'Incorrect email or password');
  res.json(session(user));
}));

router.post('/forgot', authLimiter, asyncHandler(async (req, res) => {
  const { email } = forgotSchema.parse(req.body);
  const user = await User.findOne({ email });
  if (user) {
    const token = crypto.randomBytes(32).toString('hex');
    user.resetTokenHash = sha256(token);
    user.resetTokenExpires = new Date(Date.now() + 30 * 60 * 1000);
    await user.save();
    await sendPasswordReset(email, `${env.clientUrl}/reset-password?token=${token}`);
  }
  // Same response either way so emails can't be enumerated.
  res.json({ message: 'If that email has an account, a reset link is on its way.' });
}));

router.post('/reset', authLimiter, asyncHandler(async (req, res) => {
  const { token, password } = resetSchema.parse(req.body);
  const user = await User.findOne({
    resetTokenHash: sha256(token),
    resetTokenExpires: { $gt: new Date() },
  }).select('+resetTokenHash +resetTokenExpires');
  if (!user) throw new HttpError(400, 'This reset link is invalid or has expired');
  user.passwordHash = await bcrypt.hash(password, 12);
  user.resetTokenHash = undefined;
  user.resetTokenExpires = undefined;
  user.tokenVersion += 1; // signs out every existing session
  await user.save();
  res.json(session(user));
}));

router.use(requireAuth);

router.get('/me', (req, res) => res.json({ user: req.user.toPublic() }));

router.patch('/me', asyncHandler(async (req, res) => {
  const { name, preferences } = profileSchema.parse(req.body);
  if (name) req.user.name = name;
  if (preferences) Object.assign(req.user.preferences, preferences);
  await req.user.save();
  res.json({ user: req.user.toPublic() });
}));

router.post('/change-password', asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = changePasswordSchema.parse(req.body);
  const user = await User.findById(req.user._id).select('+passwordHash');
  if (!(await bcrypt.compare(currentPassword, user.passwordHash))) {
    throw new HttpError(400, 'Current password is incorrect');
  }
  user.passwordHash = await bcrypt.hash(newPassword, 12);
  user.tokenVersion += 1;
  await user.save();
  res.json(session(user));
}));

router.delete('/me', asyncHandler(async (req, res) => {
  const { password } = deleteAccountSchema.parse(req.body);
  const user = await User.findById(req.user._id).select('+passwordHash');
  if (!(await bcrypt.compare(password, user.passwordHash))) throw new HttpError(400, 'Password is incorrect');
  await Message.deleteMany({ user: user._id });
  await Conversation.deleteMany({ user: user._id });
  await user.deleteOne();
  res.status(204).end();
}));

export default router;
