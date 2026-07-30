const Redis = require("ioredis");

class RedisClient {
    constructor() {
        this.isConnected = false;
        this.memoryStore = new Map();

        const redisHost = process.env.REDIS_HOST || "127.0.0.1";
        const redisPort = process.env.REDIS_PORT || 6379;

        this.client = new Redis({
            host: redisHost,
            port: redisPort,
            lazyConnect: true,
            maxRetriesPerRequest: 1,
            retryStrategy: () => null // Don't block if Redis server is down
        });

        this.client.on("connect", () => {
            this.isConnected = true;
            console.log("[Redis] Connected to Redis server.");
        });

        this.client.on("error", (err) => {
            if (this.isConnected) {
                console.warn("[Redis] Redis error, falling back to memory store:", err.message);
            }
            this.isConnected = false;
        });

        // Try connecting asynchronously
        this.client.connect().catch(() => {
            this.isConnected = false;
        });
    }

    async get(key) {
        if (this.isConnected) {
            try {
                return await this.client.get(key);
            } catch (err) {
                this.isConnected = false;
            }
        }
        return this.memoryStore.get(key) || null;
    }

    async incrWithExpire(key, ttlSeconds) {
        if (this.isConnected) {
            try {
                const multi = this.client.multi();
                multi.incr(key);
                multi.expire(key, ttlSeconds);
                const results = await multi.exec();
                return results[0][1];
            } catch (err) {
                this.isConnected = false;
            }
        }

        // In-memory fallback
        const now = Date.now();
        const record = this.memoryStore.get(key) || { count: 0, expiresAt: now + ttlSeconds * 1000 };
        if (now > record.expiresAt) {
            record.count = 1;
            record.expiresAt = now + ttlSeconds * 1000;
        } else {
            record.count += 1;
        }
        this.memoryStore.set(key, record);

        // Periodically cleanup memoryStore
        if (this.memoryStore.size > 5000) {
            for (const [k, v] of this.memoryStore.entries()) {
                if (now > v.expiresAt) this.memoryStore.delete(k);
            }
        }

        return record.count;
    }
}

module.exports = new RedisClient();
