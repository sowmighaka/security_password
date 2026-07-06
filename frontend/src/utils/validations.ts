import { z } from 'zod';

const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

// 1. User Registration Form
export const registrationSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Invalid email address'),
  username: z.string().min(3, 'Username must be at least 3 characters'),
  mobileNumber: z.string().regex(/^\+?[\d\s-]{10,}$/, 'Invalid mobile number'),
  masterPassword: z.string().regex(passwordRegex, 'Password must contain uppercase, lowercase, number, and special character (min 8 chars)'),
  confirmPassword: z.string(),
  securityQuestion: z.string().min(5, 'Select a security question'),
  securityAnswer: z.string().min(2, 'Security answer is required'),
  acceptTerms: z.literal(true, {
    errorMap: () => ({ message: "You must accept the terms and conditions" })
  })
}).refine((data) => data.masterPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

// 2. Login Form
export const loginSchema = z.object({
  identifier: z.string().min(3, 'Email or username is required'),
  masterPassword: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().optional(),
  mfaOtp: z.string().optional()
});

// 3. Password Vault Entry Form
export const vaultEntrySchema = z.object({
  appName: z.string().min(1, 'Application name is required'),
  url: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  username: z.string().optional(),
  password: z.string().optional(),
  category: z.string().min(1, 'Category is required'),
  tags: z.string().optional(),
  notes: z.string().optional(),
  isFavorite: z.boolean().default(false)
});

// 4. Password Generator Form
export const passwordGeneratorSchema = z.object({
  length: z.number().min(8).max(128),
  uppercase: z.boolean(),
  lowercase: z.boolean(),
  numbers: z.boolean(),
  symbols: z.boolean(),
  excludeSimilar: z.boolean()
});

// 5. Secure Notes Form
export const secureNoteSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  content: z.string().min(1, 'Note content cannot be empty'),
  category: z.string().optional(),
  tags: z.string().optional()
});

// 6. Credit Card Storage Form
export const creditCardSchema = z.object({
  cardHolderName: z.string().min(2, 'Card holder name is required'),
  cardNumber: z.string().regex(/^[\d\s-]{15,19}$/, 'Invalid card number'),
  expiryDate: z.string().regex(/^(0[1-9]|1[0-2])\/?([0-9]{4}|[0-9]{2})$/, 'Format MM/YY'),
  cvv: z.string().regex(/^\d{3,4}$/, 'Invalid CVV'),
  bankName: z.string().optional(),
  notes: z.string().optional()
});

// 7. Bank Account Storage Form
export const bankAccountSchema = z.object({
  bankName: z.string().min(2, 'Bank name is required'),
  accountHolderName: z.string().min(2, 'Account holder name is required'),
  accountNumber: z.string().min(5, 'Invalid account number'),
  routingNumber: z.string().optional(), // IFSC/SWIFT
  branchName: z.string().optional()
});

// 8. API Key Storage Form
export const apiKeySchema = z.object({
  serviceName: z.string().min(1, 'Service name is required'),
  apiKey: z.string().min(1, 'API key is required'),
  secretKey: z.string().optional(),
  description: z.string().optional()
});

// 9. Password Sharing Form
export const shareSchema = z.object({
  recipientEmail: z.string().email('Invalid email address'),
  itemId: z.string().min(1, 'Select an item to share'),
  permissionType: z.enum(['VIEW', 'EDIT', 'FULL']),
  expirationDate: z.string().optional()
});

// 10. Enterprise User Creation Form
export const enterpriseUserSchema = z.object({
  employeeName: z.string().min(2, 'Employee name is required'),
  employeeEmail: z.string().email('Invalid email address'),
  department: z.string().min(2, 'Department is required'),
  role: z.enum(['ADMIN', 'MANAGER', 'USER']),
  accessLevel: z.enum(['STANDARD', 'ELEVATED', 'RESTRICTED'])
});

// 11. Profile Settings Form
export const profileSettingsSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  mobileNumber: z.string().optional(),
  mfaEnabled: z.boolean(),
  currentPassword: z.string().optional(),
  newPassword: z.string().optional()
});
