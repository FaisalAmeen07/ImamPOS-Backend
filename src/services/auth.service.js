import prisma from '../config/database.js';
import config from '../config/index.js';
import { hashPassword, comparePassword } from '../utils/password.js';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken, generateToken } from '../utils/tokens.js';
import { sendVerificationEmail, sendPasswordResetEmail } from '../utils/email.js';
import { AppError } from '../utils/apiResponse.js';
import * as uploadService from './upload.service.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const AVATAR_DIR = path.join(__dirname, '../../uploads/avatars');

const USER_INCLUDE = {
  roles: { include: { role: { include: { permissions: { include: { permission: true } } } } } },
  branch: true,
};

const sanitizeUser = (user) => {
  if (!user) return null;
  const { password, ...profile } = user;
  return profile;
};

const TOKEN_PAYLOAD = (user) => ({
  userId: user.id,
  email: user.email,
  branchId: user.branchId,
});

export const register = async ({ fullName, email, password }) => {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new AppError('Email already registered', 409);

  const hashed = await hashPassword(password);
  const user = await prisma.user.create({
    data: { fullName, email, password: hashed },
  });

  const token = generateToken();
  await prisma.emailVerificationToken.create({
    data: {
      email,
      token,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
  });

  const emailResult = await sendVerificationEmail({ to: email, name: fullName, token });

  return {
    message: 'Registration successful. Please check your email to verify your account.',
    ...(emailResult.previewUrl && { previewUrl: emailResult.previewUrl }),
  };
};

export const verifyEmail = async (token) => {
  const record = await prisma.emailVerificationToken.findUnique({ where: { token } });
  if (!record) throw new AppError('Invalid verification token', 400);
  if (record.expiresAt < new Date()) throw new AppError('Verification token expired', 400);

  await prisma.user.update({
    where: { email: record.email },
    data: { isVerified: true, emailVerifiedAt: new Date() },
  });
  await prisma.emailVerificationToken.delete({ where: { token } });

  return { message: 'Email verified successfully. You can now login.' };
};

export const login = async ({ email, password }) => {
  const user = await prisma.user.findUnique({
    where: { email },
    include: {
      roles: { include: { role: { include: { permissions: { include: { permission: true } } } } } },
      branch: true,
    },
  });

  if (!user) throw new AppError('Invalid email or password', 401);
  if (!user.isActive) throw new AppError('Account is deactivated', 403);
  if (!user.isVerified) throw new AppError('Please verify your email before logging in', 403);

  const valid = await comparePassword(password, user.password);
  if (!valid) throw new AppError('Invalid email or password', 401);

  const accessToken = generateAccessToken(TOKEN_PAYLOAD(user));
  const refreshToken = generateRefreshToken(TOKEN_PAYLOAD(user));

  await prisma.refreshToken.create({
    data: {
      token: refreshToken,
      userId: user.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  const { password: _, ...userWithoutPassword } = user;
  return { user: userWithoutPassword, accessToken, refreshToken };
};

export const refreshAccessToken = async (refreshToken) => {
  const decoded = verifyRefreshToken(refreshToken);
  const stored = await prisma.refreshToken.findUnique({ where: { token: refreshToken } });
  if (!stored || stored.expiresAt < new Date()) {
    throw new AppError('Invalid or expired refresh token', 401);
  }

  const user = await prisma.user.findUnique({ where: { id: decoded.userId } });
  if (!user?.isActive) throw new AppError('User not found', 401);

  const accessToken = generateAccessToken(TOKEN_PAYLOAD(user));
  return { accessToken };
};

export const logout = async (refreshToken) => {
  await prisma.refreshToken.deleteMany({ where: { token: refreshToken } });
  return { message: 'Logged out successfully' };
};

export const forgotPassword = async (email) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return { message: 'If the email exists, a reset link has been sent' };

  const token = generateToken();
  await prisma.passwordResetToken.create({
    data: {
      email,
      token,
      expiresAt: new Date(Date.now() + 30 * 60 * 1000),
    },
  });

  await sendPasswordResetEmail({ to: email, name: user.fullName, token });

  return { message: 'If the email exists, a reset link has been sent' };
};

export const resetPassword = async ({ token, password }) => {
  const record = await prisma.passwordResetToken.findUnique({ where: { token } });
  if (!record || record.used) throw new AppError('Invalid reset token', 400);
  if (record.expiresAt < new Date()) throw new AppError('Reset token expired', 400);

  const hashed = await hashPassword(password);
  await prisma.user.update({ where: { email: record.email }, data: { password: hashed } });
  await prisma.passwordResetToken.update({ where: { token }, data: { used: true } });
  await prisma.refreshToken.deleteMany({ where: { user: { email: record.email } } });

  return { message: 'Password reset successfully' };
};

export const changePassword = async (userId, { oldPassword, newPassword }) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  const valid = await comparePassword(oldPassword, user.password);
  if (!valid) throw new AppError('Current password is incorrect', 400);

  const hashed = await hashPassword(newPassword);
  await prisma.user.update({ where: { id: userId }, data: { password: hashed } });

  return { message: 'Password changed successfully' };
};

export const getProfile = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: USER_INCLUDE,
  });
  return sanitizeUser(user);
};

export const updateProfile = async (userId, { fullName, phone, avatar }) => {
  const data = {};
  if (fullName !== undefined) data.fullName = fullName.trim();
  if (phone !== undefined) data.phone = phone || null;
  if (avatar !== undefined) data.avatar = avatar || null;

  if (!Object.keys(data).length) {
    throw new AppError('No profile fields to update', 400);
  }

  const user = await prisma.user.update({
    where: { id: userId },
    data,
    include: USER_INCLUDE,
  });
  return sanitizeUser(user);
};

export const uploadAvatar = async (userId, file) => {
  if (!file) throw new AppError('No image file provided', 400);

  let avatarUrl;

  try {
    const uploaded = await uploadService.uploadImage(file, 'pos/avatars');
    avatarUrl = uploaded.url;
  } catch {
    if (!fs.existsSync(AVATAR_DIR)) {
      fs.mkdirSync(AVATAR_DIR, { recursive: true });
    }
    const ext = path.extname(file.originalname) || '.jpg';
    const filename = `${userId}-${Date.now()}${ext}`;
    const filepath = path.join(AVATAR_DIR, filename);
    fs.writeFileSync(filepath, file.buffer);
    avatarUrl = `/uploads/avatars/${filename}`;
  }

  const user = await prisma.user.update({
    where: { id: userId },
    data: { avatar: avatarUrl },
    include: USER_INCLUDE,
  });
  return sanitizeUser(user);
};

export const resendVerificationEmail = async (email) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return { message: 'If the email exists, a verification link has been sent' };
  if (user.isVerified) throw new AppError('Email is already verified', 400);

  await prisma.emailVerificationToken.deleteMany({ where: { email } });

  const token = generateToken();
  await prisma.emailVerificationToken.create({
    data: {
      email,
      token,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
  });

  const emailResult = await sendVerificationEmail({ to: email, name: user.fullName, token });

  return {
    message: 'Verification email sent. Please check your inbox.',
    ...(emailResult.previewUrl && { previewUrl: emailResult.previewUrl }),
  };
};
