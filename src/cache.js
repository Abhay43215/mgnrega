import Redis from "ioredis";
import pino from "pino";

const logger = pino({ transport: { target: "pino-pretty" } });

// In-memory fallback cache
const memoryCache = new Map();

// Flag to track if we should use Redis or in-memory cache
let useRedis = false;
let redis;

try {
  redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379", {
    maxRetriesPerRequest: 1,
    connectTimeout: 1000,
    retryStrategy: () => null // Don't retry connections
  });
  
  redis.on("connect", () => {
    useRedis = true;
    logger.info("Redis connected successfully");
  });
  
  redis.on("error", (err) => {
    if (useRedis) {
      logger.warn("Redis connection error, using in-memory cache instead:", err.message);
      useRedis = false;
    }
  });
} catch (error) {
  logger.warn("Failed to initialize Redis, using in-memory cache instead:", error.message);
  useRedis = false;
}

export const cacheGet = async (key) => {
  try {
    if (useRedis && redis && redis.status === "ready") {
      const value = await redis.get(key);
      if (value) {
        try {
          // Try to parse JSON if it's a JSON string
          return JSON.parse(value);
        } catch {
          // If it's not JSON, return as is
          return value;
        }
      }
      return null;
    }
  } catch (error) {
    logger.warn("Redis get error, using memory cache:", error.message);
    useRedis = false; // Switch to memory cache on error
  }
  
  // Fallback to memory cache
  const item = memoryCache.get(key);
  if (!item) return null;
  if (item.expiry && item.expiry < Date.now()) {
    memoryCache.delete(key);
    return null;
  }
  return item.value;
};

export const cacheSet = async (key, value, ttlSec = 3600) => {
  // Store original value to return
  const originalValue = value;
  
  // Convert to string if not already a string
  const stringValue = typeof value === "string" ? value : JSON.stringify(value);
  
  try {
    if (useRedis && redis && redis.status === "ready") {
      await redis.set(key, stringValue, "EX", ttlSec);
    }
  } catch (error) {
    logger.warn("Redis set error, using memory cache:", error.message);
    useRedis = false; // Switch to memory cache on error
  }
  
  // Always set in memory cache as backup
  const expiry = ttlSec > 0 ? Date.now() + (ttlSec * 1000) : null;
  
  // For memory cache, store parsed value if it was JSON
  let valueToStore;
  if (typeof originalValue !== "string") {
    valueToStore = originalValue; // Store the original object
  } else {
    try {
      valueToStore = JSON.parse(stringValue); // Try to parse if it's a JSON string
    } catch {
      valueToStore = stringValue; // If not JSON, store as string
    }
  }
  
  memoryCache.set(key, { value: valueToStore, expiry });
  
  return originalValue;
};

// Export a mock Redis client that will use the appropriate implementation
const redisClient = {
  get: cacheGet,
  set: (key, value, ex, ttl) => cacheSet(key, value, ttl)
};

export default redisClient;



