/**
 * Asset Storage System for Multi-Step Workflows
 */

import { nanoid } from 'nanoid';
import { unlink, access } from 'fs/promises';
import { constants } from 'fs';
import { logger } from '../../utils/logger.js';
import { config } from '../../config/index.js';
import { StoredAsset, AssetType } from '../types/index.js';

/**
 * Asset Store Manager
 */
class AssetStore {
  private assets: Map<string, StoredAsset> = new Map();
  private cleanupInterval: NodeJS.Timeout | null = null;

  constructor() {
    this.startCleanup();
  }

  /**
   * Store an asset
   */
  store(
    type: AssetType,
    path: string,
    metadata: Record<string, unknown> = {}
  ): StoredAsset {
    const retentionMs = config.jobs.assetRetentionHours * 60 * 60 * 1000;
    
    const asset: StoredAsset = {
      id: `asset_${nanoid(16)}`,
      type,
      path,
      metadata,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + retentionMs),
    };

    this.assets.set(asset.id, asset);
    logger.debug('Asset stored', { assetId: asset.id, type, path });

    return asset;
  }

  /**
   * Get an asset by ID
   */
  get(assetId: string): StoredAsset | undefined {
    const asset = this.assets.get(assetId);
    
    // Check if expired
    if (asset && asset.expiresAt < new Date()) {
      this.assets.delete(assetId);
      return undefined;
    }
    
    return asset;
  }

  /**
   * Check if an asset exists and is valid
   */
  async exists(assetId: string): Promise<boolean> {
    const asset = this.get(assetId);
    if (!asset) return false;

    try {
      await access(asset.path, constants.R_OK);
      return true;
    } catch {
      // File doesn't exist, remove from store
      this.assets.delete(assetId);
      return false;
    }
  }

  /**
   * List assets by type
   */
  list(type?: AssetType): StoredAsset[] {
    const now = new Date();
    const assets = Array.from(this.assets.values())
      .filter(a => a.expiresAt > now);
    
    if (type) {
      return assets.filter(a => a.type === type);
    }
    
    return assets;
  }

  /**
   * Delete an asset
   */
  async delete(assetId: string): Promise<boolean> {
    const asset = this.assets.get(assetId);
    if (!asset) return false;

    // Try to delete the file
    try {
      await unlink(asset.path);
    } catch {
      // File may already be deleted
    }

    return this.assets.delete(assetId);
  }

  /**
   * Extend asset expiration
   */
  extend(assetId: string, hoursToAdd: number): boolean {
    const asset = this.assets.get(assetId);
    if (!asset) return false;

    asset.expiresAt = new Date(asset.expiresAt.getTime() + hoursToAdd * 60 * 60 * 1000);
    return true;
  }

  /**
   * Start periodic cleanup of expired assets
   */
  private startCleanup(): void {
    // Run every 30 minutes
    this.cleanupInterval = setInterval(() => {
      this.cleanup();
    }, 30 * 60 * 1000);
  }

  /**
   * Clean up expired assets
   */
  private async cleanup(): Promise<void> {
    const now = new Date();
    let cleaned = 0;

    for (const [id, asset] of this.assets) {
      if (asset.expiresAt < now) {
        // Try to delete the file
        try {
          await unlink(asset.path);
        } catch {
          // File may already be deleted
        }
        
        this.assets.delete(id);
        cleaned++;
      }
    }

    if (cleaned > 0) {
      logger.info('Cleaned up expired assets', { count: cleaned });
    }
  }

  /**
   * Stop the cleanup interval
   */
  destroy(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
    }
  }

  /**
   * Get store statistics
   */
  stats(): {
    total: number;
    byType: Record<AssetType, number>;
  } {
    const assets = Array.from(this.assets.values());
    const byType: Record<string, number> = {};

    for (const asset of assets) {
      byType[asset.type] = (byType[asset.type] || 0) + 1;
    }

    return {
      total: assets.length,
      byType: byType as Record<AssetType, number>,
    };
  }
}

// Export singleton instance
export const assetStore = new AssetStore();

