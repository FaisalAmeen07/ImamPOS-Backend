import { asyncHandler, successResponse } from '../utils/apiResponse.js';
import * as authService from '../services/auth.service.js';

export const register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.body);
  successResponse(res, result, result.message, 201);
});

export const verifyEmail = asyncHandler(async (req, res) => {
  const result = await authService.verifyEmail(req.query.token);
  successResponse(res, result, result.message);
});

export const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body);
  successResponse(res, result, 'Login successful');
});

export const refreshToken = asyncHandler(async (req, res) => {
  const result = await authService.refreshAccessToken(req.body.refreshToken);
  successResponse(res, result);
});

export const logout = asyncHandler(async (req, res) => {
  const result = await authService.logout(req.body.refreshToken);
  successResponse(res, result, result.message);
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const result = await authService.forgotPassword(req.body.email);
  successResponse(res, result, result.message);
});

export const resetPassword = asyncHandler(async (req, res) => {
  const result = await authService.resetPassword(req.body);
  successResponse(res, result, result.message);
});

export const changePassword = asyncHandler(async (req, res) => {
  const result = await authService.changePassword(req.user.id, req.body);
  successResponse(res, result, result.message);
});

export const getProfile = asyncHandler(async (req, res) => {
  const profile = await authService.getProfile(req.user.id);
  successResponse(res, profile);
});

export const updateProfile = asyncHandler(async (req, res) => {
  const profile = await authService.updateProfile(req.user.id, req.body);
  successResponse(res, profile, 'Profile updated successfully');
});

export const uploadAvatar = asyncHandler(async (req, res) => {
  const profile = await authService.uploadAvatar(req.user.id, req.file);
  successResponse(res, profile, 'Profile photo updated successfully');
});

export const resendVerification = asyncHandler(async (req, res) => {
  const result = await authService.resendVerificationEmail(req.body.email);
  successResponse(res, result, result.message);
});
