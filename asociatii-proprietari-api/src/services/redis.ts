import Redis from 'ioredis';
import dotenv from 'dotenv';

dotenv.config();

const REDIS_HOST = process.env.REDIS_HOST || 'localhost';
const REDIS_PORT = parseInt(process.env.REDIS_PORT || '6379');

// Create Redis client
export const redis = new Redis({
  host: REDIS_HOST,
  port: REDIS_PORT,
  lazyConnect: true,
  // Disable ready check in development to avoid connection errors
  maxRetriesPerRequest: process.env.NODE_ENV === 'production' ? 3 : 1,
});

// Token blacklist service
const TOKEN_BLACKLIST_PREFIX = 'token_blacklist:';
const TOKEN_BLACKLIST_TTL = 7 * 24 * 60 * 60; // 7 days in seconds (matches JWT_EXPIRES_IN)

/**
 * Add a token to the blacklist
 * @param token - The JWT token to blacklist
 * @param expiresIn - Token expiration time in seconds
 */
export const addToBlacklist = async (token: string, expiresIn: number = TOKEN_BLACKLIST_TTL): Promise<void> => {
  try {
    // Hash the token before storing for security
    const crypto = require('crypto');
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    await redis.setex(`${TOKEN_BLACKLIST_PREFIX}${tokenHash}`, expiresIn, '1');
  } catch (error) {
    console.error('Error adding token to blacklist:', error);
    // Don't throw - blacklist is a best-effort feature
  }
};

/**
 * Check if a token is blacklisted
 * @param token - The JWT token to check
 * @returns true if token is blacklisted
 */
export const isBlacklisted = async (token: string): Promise<boolean> => {
  try {
    const crypto = require('crypto');
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const result = await redis.get(`${TOKEN_BLACKLIST_PREFIX}${tokenHash}`);
    return result === '1';
  } catch (error) {
    console.error('Error checking token blacklist:', error);
    // In case of error, assume token is valid (fail-open for availability)
    return false;
  }
};

/**
 * Clear all blacklisted tokens (useful for testing)
 */
export const clearBlacklist = async (): Promise<void> => {
  try {
    const keys = await redis.keys(`${TOKEN_BLACKLIST_PREFIX}*`);
    if (keys.length > 0) {
      await redis.del(...keys);
    }
  } catch (error) {
    console.error('Error clearing token blacklist:', error);
  }
};

export default {
  redis,
  addToBlacklist,
  isBlacklisted,
  clearBlacklist,
};
