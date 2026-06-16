import * as yup from 'yup';

export const registerSchema = yup.object({
  body: yup.object({
    fullName: yup.string().required('Full name is required').min(2).max(100),
    email: yup.string().email('Invalid email').required('Email is required'),
    password: yup.string().required('Password is required').min(8, 'Password must be at least 8 characters'),
    confirmPassword: yup.string()
      .required('Confirm password is required')
      .oneOf([yup.ref('password')], 'Passwords must match'),
  }),
});

export const loginSchema = yup.object({
  body: yup.object({
    email: yup.string().email().required('Email is required'),
    password: yup.string().required('Password is required'),
  }),
});

export const forgotPasswordSchema = yup.object({
  body: yup.object({
    email: yup.string().email().required('Email is required'),
  }),
});

export const resendVerificationSchema = yup.object({
  body: yup.object({
    email: yup.string().email().required('Email is required'),
  }),
});

export const resetPasswordSchema = yup.object({
  body: yup.object({
    token: yup.string().required('Token is required'),
    password: yup.string().required().min(8),
    confirmPassword: yup.string().oneOf([yup.ref('password')], 'Passwords must match'),
  }),
});

export const changePasswordSchema = yup.object({
  body: yup.object({
    oldPassword: yup.string().required('Current password is required'),
    newPassword: yup.string().required().min(8),
    confirmPassword: yup.string().oneOf([yup.ref('newPassword')], 'Passwords must match'),
  }),
});

export const refreshTokenSchema = yup.object({
  body: yup.object({
    refreshToken: yup.string().required('Refresh token is required'),
  }),
});

export const updateProfileSchema = yup.object({
  body: yup.object({
    fullName: yup.string().min(2).max(100).optional(),
    phone: yup.string().max(20).nullable().optional(),
    avatar: yup.string().max(2000).nullable().optional(),
  }),
});
