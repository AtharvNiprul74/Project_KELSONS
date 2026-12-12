import rateLimit from 'express-rate-limit'

// Max 5 enquiries per IP every 15 minutes (stops spam bots).
// Requests that fail validation (4xx) are not counted, so a typo doesn't use up an attempt.
export const enquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipFailedRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many enquiries. Please try again after some time.' },
})
