# Asset & Storage Cleanup System

## Overview

The Asset & Storage Cleanup System automatically manages temporary files, rendered videos, and cached images to prevent excessive storage usage as your user base grows.

## Strategy

### Default Behavior (Production Recommended)

1. **Temporary Files**: Deleted immediately after each video generation
2. **Rendered Videos**: 
   - **If S3 is enabled**: Local copy deleted after successful S3 upload
   - **If S3 is disabled**: Kept locally for the configured retention period
3. **Image Cache**: Cleaned periodically based on TTL (default: 30 days)

### Configuration

Set these environment variables in your `.env` file:

```bash
# Job Queue Settings
JOB_RETENTION_HOURS=24          # How long to keep job metadata
ASSET_RETENTION_HOURS=2         # How long to keep rendered videos locally

# Image Cache Settings
IMAGE_CACHE_ENABLED=true        # Enable/disable image caching
IMAGE_CACHE_TTL_HOURS=720       # Cache TTL (30 days default)

# S3 Upload (Recommended for production)
ENABLE_S3_UPLOAD=true           # Upload videos to S3
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret
AWS_S3_BUCKET=your_bucket
AWS_S3_REGION=us-east-1
```

## Architecture

### Automatic Cleanup

The system runs three periodic cleanup jobs:

| Job | Frequency | Action |
|-----|-----------|--------|
| Temp Cleanup | Every 1 hour | Removes all temporary processing files |
| Output Cleanup | Every 6 hours | Removes videos older than `ASSET_RETENTION_HOURS` |
| Cache Cleanup | Every 24 hours | Removes cached images older than `IMAGE_CACHE_TTL_HOURS` |

### Post-Generation Cleanup

After each video generation:

```typescript
// Orchestrator automatically cleans up
await cleanupService.cleanupAfterGeneration(
  videoPath,
  s3Uploaded,
  {
    deleteVideo: true,              // Delete local if S3 uploaded
    deleteTempFiles: true,          // Always clean temp files
    deleteCachedImages: false,      // Keep cache
    keepLocalIfS3: false,           // Don't keep local copy
  }
);
```

## Manual Cleanup API

### Endpoints

All cleanup endpoints require session authentication.

#### 1. Get Storage Statistics

```bash
GET /api/v1/cleanup/stats
Authorization: Bearer <jwt-token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "temp": {
      "files": 15,
      "size": 52428800,
      "sizeMB": "50.00"
    },
    "output": {
      "files": 10,
      "size": 524288000,
      "sizeMB": "500.00"
    },
    "cache": {
      "files": 50,
      "size": 104857600,
      "sizeMB": "100.00"
    },
    "total": {
      "files": 75,
      "size": 681574400,
      "sizeMB": "650.00"
    }
  }
}
```

#### 2. Clean Temporary Files

```bash
POST /api/v1/cleanup/temp
Authorization: Bearer <jwt-token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "filesDeleted": 15,
    "spaceSaved": 52428800,
    "spaceSavedMB": "50.00",
    "errors": []
  },
  "message": "Cleaned 15 files, freed 50.00 MB"
}
```

#### 3. Clean Output Directory

```bash
POST /api/v1/cleanup/output
Authorization: Bearer <jwt-token>
Content-Type: application/json

{
  "retentionHours": 24
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "filesDeleted": 5,
    "spaceSaved": 262144000,
    "spaceSavedMB": "250.00",
    "retentionHours": 24,
    "errors": []
  },
  "message": "Cleaned 5 old videos, freed 250.00 MB"
}
```

#### 4. Clean Image Cache

```bash
POST /api/v1/cleanup/cache
Authorization: Bearer <jwt-token>
Content-Type: application/json

{
  "maxAgeHours": 168  # Optional, defaults to IMAGE_CACHE_TTL_HOURS
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "filesDeleted": 20,
    "spaceSaved": 41943040,
    "spaceSavedMB": "40.00",
    "maxAgeHours": 168,
    "errors": []
  },
  "message": "Cleaned 20 cached images, freed 40.00 MB"
}
```

#### 5. Full Cleanup

Run all cleanup operations at once:

```bash
POST /api/v1/cleanup/all
Authorization: Bearer <jwt-token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "totalFilesDeleted": 40,
    "totalSpaceSaved": 356515840,
    "totalSpaceSavedMB": "340.00",
    "breakdown": {
      "temp": {
        "files": 15,
        "spaceMB": "50.00"
      },
      "output": {
        "files": 5,
        "spaceMB": "250.00"
      },
      "cache": {
        "files": 20,
        "spaceMB": "40.00"
      }
    },
    "errors": []
  },
  "message": "Full cleanup complete: 40 files deleted, 340.00 MB freed"
}
```

## Production Recommendations

### Small Scale (< 100 users)

```bash
# S3 not required, use local storage
ENABLE_S3_UPLOAD=false
ASSET_RETENTION_HOURS=24        # Keep videos for 1 day
IMAGE_CACHE_ENABLED=true
IMAGE_CACHE_TTL_HOURS=168       # 7 days
```

### Medium Scale (100-1000 users)

```bash
# Enable S3 for permanent storage
ENABLE_S3_UPLOAD=true
ASSET_RETENTION_HOURS=2         # Delete local copy after 2 hours
IMAGE_CACHE_ENABLED=true
IMAGE_CACHE_TTL_HOURS=720       # 30 days
```

### Large Scale (1000+ users)

```bash
# S3 required, aggressive local cleanup
ENABLE_S3_UPLOAD=true
ASSET_RETENTION_HOURS=1         # Delete local copy after 1 hour
IMAGE_CACHE_ENABLED=true
IMAGE_CACHE_TTL_HOURS=336       # 14 days (more frequent regeneration)
```

## Monitoring

### Check Storage Usage

```bash
# Via API
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:3000/api/v1/cleanup/stats
```

### Monitor Logs

The cleanup service logs all operations:

```bash
# Watch cleanup logs
tail -f output/combined.log | grep -i cleanup
```

Example log output:
```
[INFO] Post-generation cleanup complete: 8 files deleted, 45.2 MB freed
[INFO] Cleaned temp directory: 15 files, 50.00 MB
[INFO] Cleaned output directory: 5 old videos, 250.00 MB freed
[INFO] Cleaned image cache: 20 old images, 40.00 MB freed
```

## Storage Lifecycle

### Video Generation Flow

1. **Generate Video** → Creates temp files (audio, processed scenes, etc.)
2. **Render Video** → Creates final video in `output/`
3. **Upload to S3** (if enabled) → Uploads to S3, gets public URL
4. **Cleanup**:
   - Delete all temp files
   - Delete local video if S3 upload successful
   - Keep database record with S3 URL
5. **Periodic Cleanup** → Removes any remaining old files

### Asset Types

| Type | Location | Cleanup Strategy |
|------|----------|------------------|
| Temp Files | `temp/` | Immediate after generation |
| Rendered Videos | `output/` | Based on retention or S3 status |
| Cached Images | `cache/images/` | TTL-based periodic cleanup |
| Audio Assets | `temp/` | Immediate after generation |
| Database Records | PostgreSQL | Kept permanently (metadata only) |

## Troubleshooting

### Storage Still Growing

1. **Check S3 is enabled** if you expect videos to be deleted:
   ```bash
   curl http://localhost:3000/api/v1/health
   # Look for s3.enabled: true
   ```

2. **Check cleanup is running**:
   ```bash
   grep "cleanup jobs" output/combined.log
   # Should see: "Periodic cleanup jobs started"
   ```

3. **Manually trigger cleanup**:
   ```bash
   curl -X POST -H "Authorization: Bearer $TOKEN" \
     http://localhost:3000/api/v1/cleanup/all
   ```

### Files Not Being Deleted

1. **Check file permissions**:
   ```bash
   ls -la output/ temp/ cache/
   ```

2. **Check retention settings**:
   ```bash
   echo $ASSET_RETENTION_HOURS
   ```

3. **Review error logs**:
   ```bash
   tail -f output/error.log | grep -i cleanup
   ```

## Best Practices

1. **Always enable S3 in production** to avoid local storage issues
2. **Monitor storage usage** regularly via the stats endpoint
3. **Set appropriate retention periods** based on your use case
4. **Keep image cache enabled** for better performance
5. **Use CloudFront** with S3 for optimal video delivery

## Cost Optimization

### S3 Storage Costs

- **Standard S3**: $0.023/GB/month
- **Intelligent-Tiering**: Automatic cost optimization
- **Lifecycle Policies**: Auto-delete videos after X days

### Recommended S3 Lifecycle

```json
{
  "Rules": [
    {
      "Id": "DeleteOldVideos",
      "Status": "Enabled",
      "ExpirationInDays": 90,
      "Prefix": "videos/"
    }
  ]
}
```

This automatically deletes videos from S3 after 90 days, keeping only metadata in the database.

## Summary

The cleanup system ensures your server storage remains manageable as your user base grows by:

1. ✅ Automatically cleaning temporary files after each generation
2. ✅ Removing local videos when uploaded to S3
3. ✅ Periodic cleanup of old files based on retention policies
4. ✅ Manual cleanup API for administrative control
5. ✅ Detailed logging and monitoring capabilities

For production deployments with multiple users, **always enable S3 uploads** to prevent local storage exhaustion.




