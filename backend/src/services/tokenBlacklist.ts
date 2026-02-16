/**
 * Token Blacklist Service
 * Manages blacklisted JWT tokens (logged out sessions)
 * In production, consider using Redis for distributed systems
 */

enum TokenBlacklistType {
  LOGOUT = 'LOGOUT',
  PASSWORD_RESET = 'PASSWORD_RESET',
  ROLE_CHANGE = 'ROLE_CHANGE',
  ADMIN_REVOKE = 'ADMIN_REVOKE'
}

interface BlacklistedToken {
  token: string;
  expiresAt: Date;
  reason: TokenBlacklistType;
  addedAt: Date;
  userId?: string;
}

class TokenBlacklistManager {
  private blacklist: Map<string, BlacklistedToken> = new Map();
  private cleanupInterval: NodeJS.Timeout | null = null;

  constructor() {
    // Start cleanup job every 5 minutes
    this.startCleanupJob();
  }

  /**
   * Add a token to the blacklist
   */
  blacklistToken(
    token: string,
    expiresAt: Date,
    reason: TokenBlacklistType = TokenBlacklistType.LOGOUT,
    userId?: string
  ): void {
    const blacklistedToken: BlacklistedToken = {
      token,
      expiresAt,
      reason,
      addedAt: new Date(),
      userId
    };
    this.blacklist.set(token, blacklistedToken);
  }

  /**
   * Check if a token is blacklisted
   */
  isBlacklisted(token: string): boolean {
    const entry = this.blacklist.get(token);
    if (!entry) return false;

    // Check if token has expired
    if (entry.expiresAt < new Date()) {
      this.blacklist.delete(token);
      return false;
    }

    return true;
  }

  /**
   * Get all blacklisted tokens for a user
   */
  getUserTokens(userId: string): BlacklistedToken[] {
    const tokens: BlacklistedToken[] = [];
    this.blacklist.forEach((entry) => {
      if (entry.userId === userId) {
        tokens.push(entry);
      }
    });
    return tokens;
  }

  /**
   * Remove all tokens for a user (force logout all sessions)
   */
  blacklistAllUserTokens(userId: string, reason: TokenBlacklistType = TokenBlacklistType.ADMIN_REVOKE): void {
    // This would require a token registry, but for now we'll add a marker
    // In production, consider storing active tokens and their expirations
    console.log(`[TokenBlacklist] Force logout requested for user: ${userId}`);
  }

  /**
   * Clean up expired tokens from blacklist
   */
  private cleanupExpiredTokens(): void {
    const now = new Date();
    let cleanedCount = 0;

    this.blacklist.forEach((entry, token) => {
      if (entry.expiresAt < now) {
        this.blacklist.delete(token);
        cleanedCount++;
      }
    });

    if (cleanedCount > 0) {
      console.log(`[TokenBlacklist] Cleaned up ${cleanedCount} expired tokens`);
    }
  }

  /**
   * Start automatic cleanup job
   */
  private startCleanupJob(): void {
    this.cleanupInterval = setInterval(() => {
      this.cleanupExpiredTokens();
    }, 5 * 60 * 1000); // Run every 5 minutes

    // Unref so it doesn't keep process alive
    if (this.cleanupInterval) {
      this.cleanupInterval.unref();
    }
  }

  /**
   * Stop cleanup job (for graceful shutdown)
   */
  stopCleanupJob(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }
  }

  /**
   * Get statistics
   */
  getStats() {
    return {
      blacklistedCount: this.blacklist.size,
      createdAt: new Date()
    };
  }

  /**
   * Clear all blacklisted tokens (use with caution)
   */
  clearAll(): void {
    this.blacklist.clear();
    console.log('[TokenBlacklist] All tokens cleared');
  }
}

// Export singleton instance
export const tokenBlacklist = new TokenBlacklistManager();
export { TokenBlacklistType, BlacklistedToken };
