# Cleanup API Endpoints

Complete documentation for storage management and cleanup operations.

## Overview

The Cleanup API provides endpoints for managing disk space, cleaning temporary files, old videos, and cached images. All endpoints require admin authentication.

**Base URL:** `http://localhost:3000/api/cleanup`

**Authentication:** JWT Bearer token (admin role required)

**Headers:**
```http
Authorization: Bearer <your-jwt-access-token>
Content-Type: application/json
```

---

## Endpoints

### 1. Get Storage Statistics

Get current disk usage across temp, output, and cache directories.

**Endpoint:** `GET /api/cleanup/stats`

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
      "files": 42,
      "size": 2147483648,
      "sizeMB": "2048.00"
    },
    "cache": {
      "files": 156,
      "size": 1073741824,
      "sizeMB": "1024.00"
    },
    "total": {
      "files": 213,
      "size": 3273654272,
      "sizeMB": "3122.00"
    }
  }
}
```

**Example:**
```bash
curl -X GET http://localhost:3000/api/cleanup/stats \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

### 2. Clean Temp Directory

Remove all temporary files (audio, processed scenes, etc.).

**Endpoint:** `POST /api/cleanup/temp`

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

**Example:**
```bash
curl -X POST http://localhost:3000/api/cleanup/temp \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Notes:**
- Temp files are safe to delete anytime
- These are intermediate processing files that are no longer needed after video generation
- Runs automatically every hour

---

### 3. Clean Output Directory

Remove old videos from the output directory based on retention policy.

**Endpoint:** `POST /api/cleanup/output`

**Request Body:**
```json
{
  "retentionHours": 24
}
```

**Parameters:**
- `retentionHours` (optional): Number of hours to keep videos. Default: 24
  - Must be a positive number
  - Videos older than this will be deleted

**Response:**
```json
{
  "success": true,
  "data": {
    "filesDeleted": 8,
    "spaceSaved": 536870912,
    "spaceSavedMB": "512.00",
    "retentionHours": 24,
    "errors": []
  },
  "message": "Cleaned 8 old videos, freed 512.00 MB"
}
```

**Example:**
```bash
# Delete videos older than 24 hours
curl -X POST http://localhost:3000/api/cleanup/output \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"retentionHours": 24}'

# Delete videos older than 7 days
curl -X POST http://localhost:3000/api/cleanup/output \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"retentionHours": 168}'
```

**Notes:**
- Log files (`.log`) are never deleted
- Only deletes files, not directories
- Runs automatically every 6 hours (with default retention)
- Useful before videos are uploaded to S3

---

### 4. Clean Image Cache

Remove expired cached images based on TTL (Time To Live).

**Endpoint:** `POST /api/cleanup/cache`

**Request Body:**
```json
{
  "maxAgeHours": 720
}
```

**Parameters:**
- `maxAgeHours` (optional): Maximum age in hours for cached images
  - Default: From config (usually 720 hours = 30 days)
  - Must be a positive number

**Response:**
```json
{
  "success": true,
  "data": {
    "filesDeleted": 45,
    "spaceSaved": 268435456,
    "spaceSavedMB": "256.00",
    "maxAgeHours": 720,
    "errors": []
  },
  "message": "Cleaned 45 cached images, freed 256.00 MB"
}
```

**Example:**
```bash
# Use default TTL from config
curl -X POST http://localhost:3000/api/cleanup/cache \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Clean images older than 7 days
curl -X POST http://localhost:3000/api/cleanup/cache \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"maxAgeHours": 168}'
```

**Notes:**
- Cached images speed up repeated prompts
- Safe to delete - will be regenerated on demand
- Runs automatically every 24 hours
- Images are cached with their prompt hash

---

### 5. Full Cleanup

Run all cleanup operations at once (temp + output + cache).

**Endpoint:** `POST /api/cleanup/all`

**Response:**
```json
{
  "success": true,
  "data": {
    "totalFilesDeleted": 68,
    "totalSpaceSaved": 857739264,
    "totalSpaceSavedMB": "818.00",
    "breakdown": {
      "temp": {
        "files": 15,
        "spaceMB": "50.00"
      },
      "output": {
        "files": 8,
        "spaceMB": "512.00"
      },
      "cache": {
        "files": 45,
        "spaceMB": "256.00"
      }
    },
    "errors": []
  },
  "message": "Full cleanup complete: 68 files deleted, 818.00 MB freed"
}
```

**Example:**
```bash
curl -X POST http://localhost:3000/api/cleanup/all \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Notes:**
- Combines all cleanup operations
- Uses default settings:
  - All temp files
  - Videos older than 24 hours
  - Images older than TTL (from config)
- Useful for scheduled maintenance

---

## Error Responses

### 401 Unauthorized
Missing or invalid authentication token.

```json
{
  "success": false,
  "error": {
    "code": "AUTH_REQUIRED",
    "message": "Authentication required"
  }
}
```

### 403 Forbidden
User doesn't have admin role.

```json
{
  "success": false,
  "error": {
    "code": "FORBIDDEN",
    "message": "Insufficient permissions"
  }
}
```

### 400 Bad Request
Invalid parameters.

```json
{
  "success": false,
  "error": {
    "code": "INVALID_RETENTION",
    "message": "retentionHours must be a positive number"
  }
}
```

### 500 Internal Server Error
Cleanup operation failed.

```json
{
  "success": false,
  "error": {
    "code": "CLEANUP_ERROR",
    "message": "Failed to clean temporary directory"
  }
}
```

---

## Automatic Cleanup Schedule

The system runs automatic cleanup jobs in the background:

| Job | Frequency | Action |
|-----|-----------|--------|
| Temp cleanup | Every 1 hour | Deletes all temporary files |
| Output cleanup | Every 6 hours | Deletes videos older than retention period |
| Cache cleanup | Every 24 hours | Deletes cached images older than TTL |

To disable automatic cleanup, set `AUTO_CLEANUP_ENABLED=false` in your `.env` file.

---

## Storage Best Practices

### 1. Regular Monitoring
```bash
# Check storage daily
curl -X GET http://localhost:3000/api/cleanup/stats \
  -H "Authorization: Bearer $JWT_TOKEN"
```

### 2. Pre-Production Cleanup
Before deploying updates or maintenance:
```bash
# Full cleanup
curl -X POST http://localhost:3000/api/cleanup/all \
  -H "Authorization: Bearer $JWT_TOKEN"
```

### 3. S3 Integration
If using S3 uploads (`ENABLE_S3_UPLOAD=true`):
- Videos are automatically uploaded to S3
- Local copies can be deleted after upload
- Set shorter retention: `retentionHours: 1` (1 hour)
- Reduces local storage costs

```bash
# Clean old videos after S3 upload (keep only 1 hour)
curl -X POST http://localhost:3000/api/cleanup/output \
  -H "Authorization: Bearer $JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"retentionHours": 1}'
```

### 4. Image Cache Strategy
- **Development:** Short TTL (24-48 hours)
- **Production:** Longer TTL (30-90 days) for consistent results
- Monitor cache hit rate to optimize TTL

```bash
# Development: Clean cache weekly
curl -X POST http://localhost:3000/api/cleanup/cache \
  -H "Authorization: Bearer $JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"maxAgeHours": 168}'
```

---

## Integration Examples

### Cron Job (Linux/macOS)

Add to crontab (`crontab -e`):

```bash
# Daily full cleanup at 3 AM
0 3 * * * curl -X POST http://localhost:3000/api/cleanup/all \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Clean old videos every 4 hours
0 */4 * * * curl -X POST http://localhost:3000/api/cleanup/output \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"retentionHours": 24}'
```

### Node.js Script

```javascript
const axios = require('axios');

const JWT_TOKEN = process.env.JWT_TOKEN;
const API_URL = 'http://localhost:3000/api/cleanup';

async function cleanupStorage() {
  try {
    // Get current stats
    const stats = await axios.get(`${API_URL}/stats`, {
      headers: { Authorization: `Bearer ${JWT_TOKEN}` }
    });
    
    console.log('Current storage:', stats.data.data.total);
    
    // Run cleanup if total size > 5GB
    if (stats.data.data.total.size > 5 * 1024 * 1024 * 1024) {
      const result = await axios.post(`${API_URL}/all`, {}, {
        headers: { Authorization: `Bearer ${JWT_TOKEN}` }
      });
      
      console.log('Cleanup complete:', result.data.message);
    }
  } catch (error) {
    console.error('Cleanup failed:', error.message);
  }
}

cleanupStorage();
```

### Shell Script

```bash
#!/bin/bash

JWT_TOKEN="your-jwt-token-here"
API_URL="http://localhost:3000/api/cleanup"

# Get storage stats
echo "Checking storage..."
STATS=$(curl -s -X GET "$API_URL/stats" \
  -H "Authorization: Bearer $JWT_TOKEN")

echo "$STATS" | jq '.data.total'

# Run full cleanup
echo "Running cleanup..."
RESULT=$(curl -s -X POST "$API_URL/all" \
  -H "Authorization: Bearer $JWT_TOKEN")

echo "$RESULT" | jq '.message'
```

---

## Monitoring & Alerts

### Set Up Alerts

Monitor storage and send alerts when thresholds are exceeded:

```javascript
async function checkAndAlert() {
  const stats = await getStorageStats();
  const totalGB = stats.total.size / 1024 / 1024 / 1024;
  
  if (totalGB > 10) {
    // Send alert (email, Slack, etc.)
    await sendAlert(`Storage warning: ${totalGB.toFixed(2)} GB used`);
    
    // Auto cleanup
    await runFullCleanup();
  }
}
```

### Prometheus Metrics

Export cleanup metrics for monitoring:

```javascript
// Example: Expose metrics endpoint
app.get('/metrics', async (req, res) => {
  const stats = await cleanupService.getDiskUsage();
  
  res.send(`
# HELP storage_bytes Total storage usage in bytes
# TYPE storage_bytes gauge
storage_bytes{type="temp"} ${stats.temp.size}
storage_bytes{type="output"} ${stats.output.size}
storage_bytes{type="cache"} ${stats.cache.size}
storage_bytes{type="total"} ${stats.total.size}

# HELP storage_files Total number of files
# TYPE storage_files gauge
storage_files{type="temp"} ${stats.temp.files}
storage_files{type="output"} ${stats.output.files}
storage_files{type="cache"} ${stats.cache.files}
storage_files{type="total"} ${stats.total.files}
  `);
});
```

---

## Troubleshooting

### Issue: Permission Denied

**Error:**
```json
{
  "success": true,
  "data": {
    "errors": ["Failed to delete /path/to/file: EACCES: permission denied"]
  }
}
```

**Solution:**
```bash
# Check file permissions
ls -la /path/to/output/directory

# Fix permissions
chmod -R 755 ./output ./temp ./cache
chown -R $USER:$USER ./output ./temp ./cache
```

### Issue: Directory Not Found

**Behavior:** No files deleted, but no errors

**Solution:**
Directories are created automatically on first use. Generate a video first, then run cleanup.

### Issue: Files Still Present After Cleanup

**Causes:**
1. Files within retention period
2. Files currently in use (locked)
3. Permission issues

**Debug:**
```bash
# Check if files are within retention
stat output/video.mp4

# Check file locks (Linux)
lsof | grep output/video.mp4

# Check cleanup logs
tail -f output/combined.log | grep cleanup
```

---

## Security Considerations

1. **Admin Only:** All endpoints require admin role
2. **Rate Limiting:** Built-in rate limiting (100 req/min per user)
3. **Validation:** All inputs validated and sanitized
4. **Logging:** All cleanup operations logged with timestamps
5. **Reversibility:** Deleted files cannot be recovered - ensure backups

---

## Related Documentation

- [Cleanup System Overview](./CLEANUP_SYSTEM.md)
- [Storage Configuration](./README.md#storage-configuration)
- [API Authentication](./README.md#authentication)
- [Environment Variables](../env.template)

---

**Last Updated:** 2026-01-30  
**API Version:** 2.1.0




