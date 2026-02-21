const { z } = require('zod')

/**
 * Email validation schema with Zod
 * - Valid email format
 * - Converts to lowercase for consistency
 */
const emailSchema = z
  .string()
  .email('Invalid email format')
  .toLowerCase()
  .transform((email) => email.trim())

/**
 * Password validation schema with Zod
 * Requirements:
 * - Minimum 8 characters
 * - At least 1 uppercase letter
 * - At least 1 number
 * - At least 1 special character (!@#$%^&*)
 */
const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(
    /[A-Z]/,
    'Password must contain at least one uppercase letter (A-Z)'
  )
  .regex(
    /[0-9]/,
    'Password must contain at least one number (0-9)'
  )
  .regex(
    /[!@#$%^&*]/,
    'Password must contain at least one special character (!@#$%^&*)'
  )

/**
 * OTP validation schema with Zod
 * - Exactly 6 digits
 */
const otpSchema = z
  .string()
  .length(6, 'OTP must be exactly 6 digits')
  .regex(/^\d{6}$/, 'OTP must contain only digits')

/**
 * Cart input validation schema
 */
const cartItemSchema = z.object({
  productId: z.string().min(1, 'Product ID is required'),
  quantity: z.number().min(1, 'Quantity must be at least 1').max(99, 'Quantity cannot exceed 99'),
  size: z.string().optional(),
  color: z.string().optional()
})

/**
 * Phone number validation schema
 */
const phoneSchema = z
  .string()
  .regex(
    /^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/,
    'Invalid phone number format'
  )

/**
 * Validate email input
 */
const validateEmail = (email) => {
  try {
    const result = emailSchema.parse(email)
    return { success: true, email: result }
  } catch (error) {
    return { success: false, error: error.errors[0]?.message || 'Invalid email' }
  }
}

/**
 * Validate password input
 */
const validatePassword = (password) => {
  try {
    passwordSchema.parse(password)
    return { success: true }
  } catch (error) {
    return { success: false, error: error.errors[0]?.message || 'Invalid password' }
  }
}

/**
 * Validate OTP input
 */
const validateOTP = (otp) => {
  try {
    otpSchema.parse(otp)
    return { success: true }
  } catch (error) {
    return { success: false, error: error.errors[0]?.message || 'Invalid OTP' }
  }
}

/**
 * Validate cart input
 */
const validateCartInput = (data) => {
  try {
    cartItemSchema.parse(data)
    return { success: true }
  } catch (error) {
    return { success: false, error: error.errors[0]?.message || 'Invalid cart data' }
  }
}

/**
 * Validate phone number
 */
const validatePhone = (phone) => {
  try {
    phoneSchema.parse(phone)
    return { success: true }
  } catch (error) {
    return { success: false, error: error.errors[0]?.message || 'Invalid phone number' }
  }
}

/**
 * Sanitize input string (prevent XSS)
 */
const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input
  return input
    .trim()
    .replace(/[<>]/g, '')
}

module.exports = {
  validateEmail,
  validatePassword,
  validateOTP,
  validateCartInput,
  validatePhone,
  sanitizeInput,
  emailSchema,
  passwordSchema,
  otpSchema,
  cartItemSchema,
  phoneSchema
}
