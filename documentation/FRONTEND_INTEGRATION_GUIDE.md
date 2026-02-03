# Frontend Integration Guide

Complete guide for integrating with the AI Video Automation API.

## Table of Contents

1. [Quick Start](#quick-start)
2. [Authentication](#authentication)
3. [API Endpoints](#api-endpoints)
   - [Auth Routes](#auth-routes)
   - [User Routes](#user-routes)
   - [API Key Routes](#api-key-routes)
   - [Video Generation Routes](#video-generation-routes)
   - [Usage & Analytics Routes](#usage--analytics-routes)
4. [MCP Integration Guide](#mcp-integration-guide)
5. [Error Handling](#error-handling)
6. [Rate Limiting](#rate-limiting)
7. [Webhooks](#webhooks)
8. [S3 Video Storage](#s3-video-storage)

---

## Quick Start

### Base URL
```
Development: http://localhost:3000/api/v1
Production: https://your-domain.com/api/v1
```

### Authentication Methods

| Method | Use Case | Header |
|--------|----------|--------|
| **JWT Session** | Frontend web apps | `Authorization: Bearer <access_token>` |
| **API Key** | External integrations, MCP | `X-API-Key: <api_key>` |

### Minimal Frontend Setup

```typescript
// api-client.ts
const API_BASE = 'http://localhost:3000/api/v1';

class ApiClient {
  private accessToken: string | null = null;

  setAccessToken(token: string) {
    this.accessToken = token;
  }

  async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...options.headers as Record<string, string>,
    };

    if (this.accessToken) {
      headers['Authorization'] = `Bearer ${this.accessToken}`;
    }

    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new ApiError(data.error, data.code, response.status);
    }

    return data;
  }
}

export const api = new ApiClient();
```

---

## Authentication

### Register New User

```http
POST /auth/register
```

**Request Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `email` | string | ✅ Yes | Valid email address |
| `password` | string | ✅ Yes | Min 8 characters |
| `name` | string | ❌ No | Display name |

```json
{
  "email": "user@example.com",
  "password": "securePassword123",
  "name": "John Doe"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "usr_abc123",
      "email": "user@example.com",
      "name": "John Doe",
      "role": "user",
      "email_verified": false,
      "created_at": "2026-01-11T10:00:00.000Z"
    },
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIs...",
      "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
      "expiresIn": 900
    }
  },
  "message": "Registration successful. Please verify your email."
}
```

---

### Login

```http
POST /auth/login
```

**Request Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `email` | string | ✅ Yes | Registered email |
| `password` | string | ✅ Yes | Account password |

```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "usr_abc123",
      "email": "user@example.com",
      "name": "John Doe",
      "role": "user",
      "email_verified": true,
      "created_at": "2026-01-11T10:00:00.000Z"
    },
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIs...",
      "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
      "expiresIn": 900
    }
  }
}
```

**Frontend Implementation:**
```typescript
async function login(email: string, password: string) {
  const response = await api.request<LoginResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  
  // Store tokens
  localStorage.setItem('accessToken', response.data.tokens.accessToken);
  localStorage.setItem('refreshToken', response.data.tokens.refreshToken);
  
  // Set token in API client
  api.setAccessToken(response.data.tokens.accessToken);
  
  return response.data.user;
}
```

---

### Refresh Token

```http
POST /auth/refresh
```

**Request Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `refreshToken` | string | ✅ Yes | Valid refresh token |

```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
    "expiresIn": 900
  }
}
```

**Auto-Refresh Implementation:**
```typescript
class ApiClient {
  private refreshPromise: Promise<void> | null = null;

  async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    try {
      return await this.doRequest(endpoint, options);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        await this.refreshTokens();
        return await this.doRequest(endpoint, options);
      }
      throw error;
    }
  }

  private async refreshTokens(): Promise<void> {
    if (this.refreshPromise) return this.refreshPromise;

    this.refreshPromise = (async () => {
      const refreshToken = localStorage.getItem('refreshToken');
      if (!refreshToken) throw new Error('No refresh token');

      const response = await fetch(`${API_BASE}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error('Refresh failed');

      localStorage.setItem('accessToken', data.data.accessToken);
      localStorage.setItem('refreshToken', data.data.refreshToken);
      this.accessToken = data.data.accessToken;
    })();

    try {
      await this.refreshPromise;
    } finally {
      this.refreshPromise = null;
    }
  }
}
```

---

### Verify Email

```http
POST /auth/verify-email
```

**Request Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `token` | string | ✅ Yes | Token from email link |

```json
{
  "token": "verification_token_from_email"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Email verified successfully"
}
```

---

### Resend Verification Email

```http
POST /auth/resend-verification
```

**Headers Required:** `Authorization: Bearer <access_token>`

**Request Body:** None required

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Verification email sent"
}
```

---

### Forgot Password

```http
POST /auth/forgot-password
```

**Request Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `email` | string | ✅ Yes | Registered email |

```json
{
  "email": "user@example.com"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "If the email exists, a reset link has been sent"
}
```

---

### Reset Password

```http
POST /auth/reset-password
```

**Request Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `token` | string | ✅ Yes | Token from email link |
| `password` | string | ✅ Yes | New password (min 8 chars) |

```json
{
  "token": "reset_token_from_email",
  "password": "newSecurePassword123"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Password reset successfully"
}
```

---

### Change Password

```http
POST /auth/change-password
```

**Headers Required:** `Authorization: Bearer <access_token>`

**Request Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `currentPassword` | string | ✅ Yes | Current password |
| `newPassword` | string | ✅ Yes | New password (min 8 chars) |

```json
{
  "currentPassword": "oldPassword123",
  "newPassword": "newSecurePassword123"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Password changed successfully"
}
```

---

### Get Current User

```http
GET /auth/me
```

**Headers Required:** `Authorization: Bearer <access_token>`

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "usr_abc123",
      "email": "user@example.com",
      "name": "John Doe",
      "role": "user",
      "email_verified": true,
      "is_active": true,
      "created_at": "2026-01-11T10:00:00.000Z",
      "updated_at": "2026-01-11T10:00:00.000Z"
    }
  }
}
```

---

## User Routes

### Get User Profile

```http
GET /users/profile
```

**Headers Required:** `Authorization: Bearer <access_token>`

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "usr_abc123",
      "email": "user@example.com",
      "name": "John Doe",
      "role": "user",
      "email_verified": true,
      "created_at": "2026-01-11T10:00:00.000Z"
    },
    "stats": {
      "videos": {
        "total": 25,
        "completed": 20,
        "failed": 3,
        "pending": 2,
        "total_duration": 1180,
        "total_cost": 12.50
      },
      "usage": {
        "total_requests": 150,
        "avg_response_time": 245,
        "endpoints": {
          "/pipeline/generate": 25,
          "/script/generate": 50,
          "/audio/generate": 75
        }
      }
    }
  }
}
```

---

### Update User Profile

```http
PATCH /users/profile
```

**Headers Required:** `Authorization: Bearer <access_token>`

**Request Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | ❌ No | New display name |
| `email` | string | ❌ No | New email (requires re-verification) |

```json
{
  "name": "John Smith"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "usr_abc123",
      "email": "user@example.com",
      "name": "John Smith",
      "role": "user",
      "email_verified": true,
      "created_at": "2026-01-11T10:00:00.000Z"
    }
  }
}
```

---

### Delete Account

```http
DELETE /users/account
```

**Headers Required:** `Authorization: Bearer <access_token>`

**Request Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `password` | string | ✅ Yes | Current password for confirmation |

```json
{
  "password": "currentPassword123"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Account deleted successfully"
}
```

---

## API Key Routes

### Create API Key

```http
POST /keys
```

**Headers Required:** `Authorization: Bearer <access_token>`

**Request Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | ✅ Yes | Friendly name for the key |
| `scopes` | string[] | ❌ No | Permissions (default: all) |
| `rate_limit` | number | ❌ No | Requests per minute (default: 100) |

**Available Scopes:**
- `admin` - Full access to all endpoints
- `pipeline` - Full video generation pipeline
- `script` - Script generation only
- `audio` - TTS audio generation only
- `media` - Image/video fetching only
- `render` - Video rendering only
- `upload` - YouTube upload only
- `read` - Read-only access (usage, status)

```json
{
  "name": "Production API Key",
  "scopes": ["pipeline", "upload"],
  "rate_limit": 50
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "key": {
      "id": "key_abc123",
      "name": "Production API Key",
      "key": "sk_live_abc123def456...",
      "key_preview": "sk_live_abc...xyz",
      "scopes": ["pipeline", "upload"],
      "rate_limit": 50,
      "is_active": true,
      "created_at": "2026-01-11T10:00:00.000Z"
    }
  },
  "message": "API key created. Save the key now - it won't be shown again!"
}
```

> ⚠️ **Important:** The full API key is only shown once at creation. Store it securely!

**Frontend Implementation:**
```typescript
interface CreateKeyRequest {
  name: string;
  scopes?: string[];
  rate_limit?: number;
}

async function createApiKey(data: CreateKeyRequest) {
  const response = await api.request<CreateKeyResponse>('/keys', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  
  // Show the key to user and prompt to save it
  showKeyModal(response.data.key.key);
  
  return response.data.key;
}
```

---

### List API Keys

```http
GET /keys
```

**Headers Required:** `Authorization: Bearer <access_token>`

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "keys": [
      {
        "id": "key_abc123",
        "name": "Production API Key",
        "key_preview": "sk_live_abc...xyz",
        "scopes": ["pipeline", "upload"],
        "rate_limit": 50,
        "is_active": true,
        "last_used_at": "2026-01-11T15:30:00.000Z",
        "created_at": "2026-01-11T10:00:00.000Z"
      },
      {
        "id": "key_def456",
        "name": "Development Key",
        "key_preview": "sk_test_def...uvw",
        "scopes": ["admin"],
        "rate_limit": 100,
        "is_active": true,
        "last_used_at": null,
        "created_at": "2026-01-10T08:00:00.000Z"
      }
    ]
  }
}
```

---

### Get API Key Details

```http
GET /keys/:keyId
```

**Headers Required:** `Authorization: Bearer <access_token>`

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "key": {
      "id": "key_abc123",
      "name": "Production API Key",
      "key_preview": "sk_live_abc...xyz",
      "scopes": ["pipeline", "upload"],
      "rate_limit": 50,
      "is_active": true,
      "last_used_at": "2026-01-11T15:30:00.000Z",
      "created_at": "2026-01-11T10:00:00.000Z"
    },
    "usage": {
      "total_requests": 150,
      "requests_today": 25,
      "avg_response_time": 1250
    }
  }
}
```

---

### Update API Key

```http
PATCH /keys/:keyId
```

**Headers Required:** `Authorization: Bearer <access_token>`

**Request Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | ❌ No | New name |
| `scopes` | string[] | ❌ No | New scopes |
| `rate_limit` | number | ❌ No | New rate limit |
| `is_active` | boolean | ❌ No | Enable/disable key |

```json
{
  "name": "Updated Key Name",
  "is_active": false
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "key": {
      "id": "key_abc123",
      "name": "Updated Key Name",
      "key_preview": "sk_live_abc...xyz",
      "scopes": ["pipeline", "upload"],
      "rate_limit": 50,
      "is_active": false,
      "created_at": "2026-01-11T10:00:00.000Z"
    }
  }
}
```

---

### Delete API Key

```http
DELETE /keys/:keyId
```

**Headers Required:** `Authorization: Bearer <access_token>`

**Response (200 OK):**
```json
{
  "success": true,
  "message": "API key deleted successfully"
}
```

---

## Video Generation Routes

### Generate Full Video (Async)

```http
POST /pipeline/generate
```

**Headers Required:** `Authorization: Bearer <token>` OR `X-API-Key: <api_key>`

**Request Body:**

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `topic` | string | ✅ Yes | - | Video topic/subject (max 500 chars) |
| `title` | string | ❌ No | Auto-generated | Custom video title (max 100 chars) |
| `description` | string | ❌ No | Auto-generated | Custom description (max 5000 chars) |
| `tags` | string[] | ❌ No | Auto-generated | Video tags (max 50 tags, 30 chars each) |

**Voice/TTS Options:**
| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `voice` | string | ❌ No | `en-US-Neural2-J` | Google TTS voice ID |
| `speakingRate` | number | ❌ No | `0.95` | Speech speed (0.5-2.0) |
| `pitch` | number | ❌ No | `-1` | Voice pitch (-20 to 20) |

**Caption Options:**
| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `enableCaptions` | boolean | ❌ No | `true` | Enable captions overlay |
| `captionStyle` | string | ❌ No | `karaoke` | Style: `karaoke`, `bounce`, `emoji`, `simple` |
| `captionPosition` | string | ❌ No | `center` | Position: `top`, `center`, `bottom` |

**Media Options:**
| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `preferAiImages` | boolean | ❌ No | `false` | Prefer AI-generated images over stock footage |
| `imageRacing` | boolean | ❌ No | Server config | Override multi-provider image racing for this run |
| `imageCache` | boolean | ❌ No | Server config | Override AI image caching for this run |

**YouTube Options:**
| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `uploadToYouTube` | boolean | ❌ No | `false` | Auto-upload to YouTube |
| `privacyStatus` | string | ❌ No | `private` | Privacy: `private`, `unlisted`, `public` |

**Logging Options:**
| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `logToSheets` | boolean | ❌ No | `false` | Log to Google Sheets |

**Webhook Options:**
| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `webhookUrl` | string | ❌ No | - | URL for completion notification |
| `webhookSecret` | string | ❌ No | - | Secret for webhook signature |

**Example Request:**
```json
{
  "topic": "How AI is changing healthcare in 2026",
  "title": "AI in Healthcare 2026 #Shorts",
  "voice": "en-US-Neural2-J",
  "speakingRate": 0.95,
  "pitch": -1,
  "enableCaptions": true,
  "captionStyle": "karaoke",
  "captionPosition": "center",
  "preferAiImages": false,
  "imageRacing": true,
  "imageCache": true,
  "uploadToYouTube": false,
  "webhookUrl": "https://your-app.com/webhooks/video-complete"
}
```

**Response (202 Accepted):**
```json
{
  "success": true,
  "data": {
    "jobId": "job_abc123def456",
    "status": "queued",
    "message": "Video generation started",
    "estimatedTime": 120,
    "statusUrl": "/api/v1/pipeline/status/job_abc123def456"
  }
}
```

---

### Check Job Status (with Progress Polling)

```http
GET /pipeline/status/:jobId
```

**Headers Required:** `Authorization: Bearer <token>` OR `X-API-Key: <api_key>`

**Response Fields:**
| Field | Type | Description |
|-------|------|-------------|
| `jobId` | string | Unique job identifier |
| `status` | string | `pending` \| `running` \| `completed` \| `failed` |
| `progress` | object | Detailed progress information |
| `progress.percent` | number | Overall progress 0-100 |
| `progress.step` | number | Current step number (1-5) |
| `progress.totalSteps` | number | Total steps in pipeline |
| `progress.currentStep` | string | Human-readable step name |
| `progress.message` | string | Detailed progress message |
| `estimatedTimeRemaining` | number | Seconds remaining (when running) |
| `polling` | object | Recommended polling intervals |
| `polling.recommended` | number | Recommended poll interval (ms) |
| `polling.min` | number | Minimum poll interval (ms) |
| `polling.max` | number | Maximum poll interval (ms) |
| `result` | object | Final result (when completed) |
| `error` | object | Error details (when failed) |

**Pipeline Steps:**
| Step | Name | Weight | Description |
|------|------|--------|-------------|
| 1 | Script Generation | 15% | AI generates video script |
| 2 | Audio Generation | 20% | Text-to-speech voiceover |
| 3 | Media Fetching | 25% | Stock videos + AI images |
| 4 | Video Rendering | 30% | FFmpeg compositing |
| 5 | YouTube Upload | 10% | Upload (if enabled) |

**Response (200 OK) - Pending:**
```json
{
  "success": true,
  "data": {
    "jobId": "job_abc123def456",
    "status": "pending",
    "progress": {
      "percent": 0,
      "step": 0,
      "totalSteps": 5,
      "currentStep": "Queued",
      "message": "Waiting to start..."
    },
    "createdAt": "2026-01-11T10:00:00.000Z",
    "statusUrl": "/api/v1/pipeline/status/job_abc123def456",
    "polling": {
      "recommended": 5000,
      "min": 1000,
      "max": 10000
    }
  }
}
```

**Response (200 OK) - Running:**
```json
{
  "success": true,
  "data": {
    "jobId": "job_abc123def456",
    "status": "running",
    "progress": {
      "percent": 35,
      "step": 2,
      "totalSteps": 5,
      "currentStep": "Audio Generation",
      "message": "Creating voiceover with Google TTS..."
    },
    "estimatedTimeRemaining": 78,
    "createdAt": "2026-01-11T10:00:00.000Z",
    "startedAt": "2026-01-11T10:00:05.000Z",
    "statusUrl": "/api/v1/pipeline/status/job_abc123def456",
    "polling": {
      "recommended": 3000,
      "min": 1000,
      "max": 10000
    }
  }
}
```

**Response (200 OK) - Completed:**
```json
{
  "success": true,
  "data": {
    "jobId": "job_abc123def456",
    "status": "completed",
    "progress": {
      "percent": 100,
      "step": 5,
      "totalSteps": 5,
      "currentStep": "Complete",
      "message": "Video generation complete!"
    },
    "result": {
      "assetId": "asset_xyz789",
      "videoId": "dQw4w9WgXcQ",
      "videoPath": "/output/video_abc123.mp4",
      "videoUrl": "https://your-bucket.s3.us-east-1.amazonaws.com/videos/video_1234567890_abc123.mp4",
      "s3Key": "videos/video_1234567890_abc123.mp4",
      "title": "How AI is Changing Healthcare in 2026 #Shorts",
      "description": "Discover how artificial intelligence...",
      "duration": 58,
      "watchUrl": "https://youtube.com/shorts/dQw4w9WgXcQ",
      "cost": {
        "perplexity": 0.02,
        "tts": 0.01,
        "stabilityAI": 0.00,
        "total": 0.03
      },
      "metrics": {
        "scriptGenerationTime": 3500,
        "audioGenerationTime": 8200,
        "mediaFetchTime": 25000,
        "renderTime": 45000,
        "s3UploadTime": 5000,
        "uploadTime": 12000,
        "totalTime": 98700
      }
    },
    "createdAt": "2026-01-11T10:00:00.000Z",
    "startedAt": "2026-01-11T10:00:05.000Z",
    "completedAt": "2026-01-11T10:01:38.000Z",
    "statusUrl": "/api/v1/pipeline/status/job_abc123def456",
    "polling": {
      "recommended": 10000,
      "min": 1000,
      "max": 10000
    }
  }
}
```

> **Note:** The `videoUrl` and `s3Key` fields are only present when S3 uploads are enabled. This URL is permanent and can be shared directly.


**Response (200 OK) - Failed:**
```json
{
  "success": true,
  "data": {
    "jobId": "job_abc123def456",
    "status": "failed",
    "progress": {
      "percent": 35,
      "step": 2,
      "totalSteps": 5,
      "currentStep": "Audio Generation",
      "message": "Failed at audio generation"
    },
    "error": {
      "code": "TTS_ERROR",
      "message": "Failed to generate audio: API rate limit exceeded"
    },
    "createdAt": "2026-01-11T10:00:00.000Z",
    "startedAt": "2026-01-11T10:00:05.000Z",
    "completedAt": "2026-01-11T10:00:45.000Z",
    "statusUrl": "/api/v1/pipeline/status/job_abc123def456"
  }
}
```

---

### Get Job Result

```http
GET /pipeline/result/:jobId
```

**Headers Required:** `Authorization: Bearer <token>` OR `X-API-Key: <api_key>`

Returns the complete result data for a completed job, including video URLs and storage information.

**Response Fields:**
| Field | Type | Description |
|-------|------|-------------|
| `video.title` | string | Generated video title |
| `video.description` | string | Generated description |
| `video.duration` | number | Video duration in seconds |
| `video.localPath` | string | Local filesystem path |
| `video.downloadUrl` | string | API download endpoint (temporary) |
| `video.publicUrl` | string | **S3 public URL (permanent)** |
| `video.s3Key` | string | S3 object key |
| `video.expiresAt` | string | Asset expiration time (for local) |
| `youtube` | object \| null | YouTube info (if uploaded) |
| `storage` | object \| null | S3 storage info (if enabled) |
| `cost` | object | Cost breakdown |
| `metrics` | object | Processing time metrics |

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "jobId": "job_abc123def456",
    "status": "completed",
    "video": {
      "title": "How AI is Changing Healthcare in 2026 #Shorts",
      "description": "Discover how artificial intelligence is revolutionizing healthcare...",
      "duration": 58,
      "localPath": "/output/How_AI_is_Changing_Healthcare_Shorts_1234567890_abc123.mp4",
      "downloadUrl": "/api/v1/assets/asset_xyz789/download",
      "expiresAt": "2026-01-11T12:00:00.000Z",
      "publicUrl": "https://your-bucket.s3.us-east-1.amazonaws.com/videos/user_123/How_AI_Healthcare_1234567890_abc123.mp4",
      "s3Key": "videos/user_123/How_AI_Healthcare_1234567890_abc123.mp4"
    },
    "youtube": {
      "videoId": "dQw4w9WgXcQ",
      "watchUrl": "https://youtube.com/shorts/dQw4w9WgXcQ",
      "embedUrl": "https://www.youtube.com/embed/dQw4w9WgXcQ"
    },
    "storage": {
      "provider": "s3",
      "url": "https://your-bucket.s3.us-east-1.amazonaws.com/videos/user_123/How_AI_Healthcare_1234567890_abc123.mp4",
      "key": "videos/user_123/How_AI_Healthcare_1234567890_abc123.mp4"
    },
    "cost": {
      "perplexity": 0.02,
      "tts": 0.01,
      "stabilityAI": 0.00,
      "total": 0.03
    },
    "metrics": {
      "scriptGenerationTime": 3500,
      "audioGenerationTime": 8200,
      "mediaFetchTime": 25000,
      "renderTime": 45000,
      "s3UploadTime": 5000,
      "uploadTime": 12000,
      "totalTime": 98700
    },
    "createdAt": "2026-01-11T10:00:00.000Z",
    "completedAt": "2026-01-11T10:01:38.000Z"
  }
}
```

> **Important:** 
> - `video.publicUrl` is the permanent S3 URL that can be shared directly (only present if S3 enabled)
> - `video.downloadUrl` is a temporary API endpoint that expires (see `expiresAt`)
> - `youtube` is null if YouTube upload was disabled
> - `storage` is null if S3 upload is not configured

**Error Response (404) - Job Not Found:**
```json
{
  "success": false,
  "error": {
    "code": "JOB_NOT_FOUND",
    "message": "Job not found: job_invalid123"
  }
}
```

**Error Response (409) - Job Not Completed:**
```json
{
  "success": false,
  "error": {
    "code": "JOB_NOT_COMPLETED",
    "message": "Job job_abc123 is not yet completed. Current status: running"
  }
}
```

---

### Download Generated Video

```http
GET /pipeline/jobs/:jobId/download
```

**Headers Required:** `Authorization: Bearer <token>` OR `X-API-Key: <api_key>`

Downloads the generated video file directly.

**Response (200 OK):**
- Content-Type: `video/mp4`
- Content-Disposition: `attachment; filename="Video_Title.mp4"`
- Body: Binary video file

**Error Response (404) - Job Not Found:**
```json
{
  "success": false,
  "error": {
    "code": "JOB_NOT_FOUND",
    "message": "Job not found: job_invalid123"
  }
}
```

**Error Response (409) - Job Not Completed or No Asset:**
```json
{
  "success": false,
  "error": {
    "code": "JOB_NOT_COMPLETED_OR_NO_ASSET",
    "message": "Job job_abc123 is not completed or has no downloadable asset."
  }
}
```

---

### Frontend Polling Implementation (Complete Example)

```typescript
// Types
interface JobProgress {
  percent: number;
  step: number;
  totalSteps: number;
  currentStep: string;
  message: string;
}

interface JobStatusResponse {
  jobId: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  progress: JobProgress;
  result?: JobResult;
  error?: { code: string; message: string };
  estimatedTimeRemaining?: number;
  polling?: { recommended: number; min: number; max: number };
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
}

interface JobResult {
  assetId: string;
  videoId?: string;
  videoPath: string;
  title: string;
  description: string;
  duration: number;
  watchUrl?: string;
  cost: { perplexity: number; tts: number; stabilityAI: number; total: number };
  metrics: Record<string, number>;
}

// Polling function with adaptive intervals
async function pollJobStatus(
  jobId: string, 
  onProgress: (status: JobStatusResponse) => void,
  maxDurationMs: number = 600000 // 10 minutes default
): Promise<JobResult> {
  const startTime = Date.now();
  let pollInterval = 3000; // Start with 3 seconds

  while (Date.now() - startTime < maxDurationMs) {
    try {
      const response = await fetch(`/api/v1/pipeline/status/${jobId}`, {
        headers: {
          'Authorization': `Bearer ${getAccessToken()}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.error?.message || 'Failed to get job status');
      }

      const status = data.data as JobStatusResponse;
      onProgress(status);

      // Update poll interval based on server recommendation
      if (status.polling?.recommended) {
        pollInterval = status.polling.recommended;
      }

      // Check terminal states
      if (status.status === 'completed') {
        return status.result!;
      }

      if (status.status === 'failed') {
        throw new Error(status.error?.message || 'Job failed');
      }

      // Wait before next poll
      await new Promise(resolve => setTimeout(resolve, pollInterval));

    } catch (error) {
      console.error('Polling error:', error);
      // On error, wait a bit longer before retrying
      await new Promise(resolve => setTimeout(resolve, 5000));
    }
  }

  throw new Error('Job timed out - exceeded maximum wait time');
}

// React Hook Example
function useVideoGeneration() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState<JobProgress | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<JobResult | null>(null);

  const generateVideo = async (options: VideoGenerationOptions) => {
    setIsGenerating(true);
    setError(null);
    setProgress({ percent: 0, step: 0, totalSteps: 5, currentStep: 'Starting', message: 'Initializing...' });

    try {
      // Start generation
      const startResponse = await fetch('/api/v1/pipeline/generate', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${getAccessToken()}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(options)
      });

      const startData = await startResponse.json();
      if (!startData.success) {
        throw new Error(startData.error?.message || 'Failed to start generation');
      }

      const jobId = startData.data.jobId;

      // Poll for completion
      const finalResult = await pollJobStatus(jobId, (status) => {
        setProgress(status.progress);
      });

      setResult(finalResult);
      return finalResult;

    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setError(message);
      throw err;
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadVideo = async (jobId: string): Promise<Blob> => {
    const response = await fetch(`/api/v1/pipeline/jobs/${jobId}/download`, {
      headers: {
        'Authorization': `Bearer ${getAccessToken()}`
      }
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Download failed');
    }

    return response.blob();
  };

  return { generateVideo, downloadVideo, isGenerating, progress, error, result };
}

// Usage in React component
function VideoGenerator() {
  const { generateVideo, downloadVideo, isGenerating, progress, error, result } = useVideoGeneration();

  const handleGenerate = async () => {
    try {
      const result = await generateVideo({
        topic: "5 Amazing Facts About Space",
        enableCaptions: true,
        captionStyle: "karaoke",
        captionPosition: "center",
        voice: "en-US-Neural2-J",
        speakingRate: 0.95
      });
      
      console.log('Video generated:', result);
    } catch (error) {
      console.error('Generation failed:', error);
    }
  };

  return (
    <div>
      <button onClick={handleGenerate} disabled={isGenerating}>
        {isGenerating ? 'Generating...' : 'Generate Video'}
      </button>

      {progress && (
        <div className="progress-container">
          <div className="progress-bar" style={{ width: `${progress.percent}%` }} />
          <p>{progress.currentStep} ({progress.step}/{progress.totalSteps})</p>
          <p>{progress.message}</p>
          <p>{progress.percent}% complete</p>
        </div>
      )}

      {error && <p className="error">{error}</p>}

      {result && (
        <div className="result">
          <h3>Video Generated!</h3>
          <p>Title: {result.title}</p>
          <p>Duration: {result.duration}s</p>
          <p>Cost: ${result.cost.total.toFixed(2)}</p>
          {result.watchUrl && (
            <a href={result.watchUrl} target="_blank">Watch on YouTube</a>
          )}
          <button onClick={() => downloadVideo(result.assetId)}>
            Download Video
          </button>
        </div>
      )}
    </div>
  );
}
```

---

### Progress Bar CSS Example

```css
.progress-container {
  width: 100%;
  max-width: 400px;
  margin: 20px 0;
}

.progress-track {
  width: 100%;
  height: 8px;
  background: #e0e0e0;
  border-radius: 4px;
  overflow: hidden;
}

.progress-bar {
  height: 100%;
  background: linear-gradient(90deg, #4f46e5, #7c3aed);
  border-radius: 4px;
  transition: width 0.3s ease-out;
}

.progress-steps {
  display: flex;
  justify-content: space-between;
  margin-top: 8px;
}

.progress-step {
  font-size: 12px;
  color: #666;
}

.progress-step.active {
  color: #4f46e5;
  font-weight: bold;
}

.progress-step.completed {
  color: #10b981;
}

.progress-message {
  text-align: center;
  margin-top: 12px;
  font-size: 14px;
  color: #374151;
}

.progress-percent {
  text-align: center;
  font-size: 24px;
  font-weight: bold;
  color: #4f46e5;
}

.eta {
  text-align: center;
  font-size: 12px;
  color: #6b7280;
  margin-top: 4px;
}
```

---

### Vue.js Composable Example

```typescript
// useVideoGeneration.ts
import { ref, computed } from 'vue';

export function useVideoGeneration() {
  const isGenerating = ref(false);
  const progress = ref<JobProgress | null>(null);
  const error = ref<string | null>(null);
  const result = ref<JobResult | null>(null);
  const jobId = ref<string | null>(null);

  const progressPercent = computed(() => progress.value?.percent ?? 0);
  const currentStep = computed(() => progress.value?.currentStep ?? 'Idle');

  async function generate(options: VideoGenerationOptions) {
    isGenerating.value = true;
    error.value = null;
    progress.value = { percent: 0, step: 0, totalSteps: 5, currentStep: 'Starting', message: 'Initializing...' };

    try {
      const response = await $fetch('/api/v1/pipeline/generate', {
        method: 'POST',
        body: options
      });

      jobId.value = response.data.jobId;
      
      // Poll for completion
      result.value = await pollJobStatus(jobId.value, (status) => {
        progress.value = status.progress;
      });

      return result.value;
    } catch (err: any) {
      error.value = err.message || 'Generation failed';
      throw err;
    } finally {
      isGenerating.value = false;
    }
  }

  async function download() {
    if (!jobId.value) throw new Error('No job to download');
    
    const response = await fetch(`/api/v1/pipeline/jobs/${jobId.value}/download`);
    const blob = await response.blob();
    
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${result.value?.title || 'video'}.mp4`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return {
    generate,
    download,
    isGenerating,
    progress,
    progressPercent,
    currentStep,
    error,
    result,
    jobId
  };
}
```

---

### Generate Script Only

```http
POST /script/generate
```

**Headers Required:** `Authorization: Bearer <token>` OR `X-API-Key: <api_key>`

**Request Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `topic` | string | ✅ Yes | Video topic |

```json
{
  "topic": "5 mind-blowing facts about black holes"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "script": {
      "title": "5 Mind-Blowing Facts About Black Holes #Shorts",
      "description": "Discover the most incredible secrets...",
      "fullText": "Yo, what if I told you that black holes...",
      "scenes": [
        {
          "text": "Yo, what if I told you that black holes can literally stop time?",
          "visual": "Dramatic visualization of a black hole warping spacetime",
          "duration": 8
        },
        {
          "text": "Near the event horizon, gravity is so intense that time slows down to almost nothing.",
          "visual": "Clock melting near a black hole with gravitational waves",
          "duration": 10
        }
      ],
      "totalDuration": 55,
      "wordCount": 145
    },
    "cost": 0.02
  }
}
```

---

### Generate Audio Only

```http
POST /audio/generate
```

**Headers Required:** `Authorization: Bearer <token>` OR `X-API-Key: <api_key>`

**Request Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `text` | string | ✅ Yes | Text to convert to speech |
| `voice` | string | ❌ No | Voice ID (default: en-US-Neural2-J) |
| `speakingRate` | number | ❌ No | Speed 0.5-2.0 (default: 0.95) |
| `pitch` | number | ❌ No | Pitch -20 to 20 (default: -1) |

```json
{
  "text": "Welcome to our channel! Today we're exploring...",
  "voice": "en-US-Neural2-J",
  "speakingRate": 1.0,
  "pitch": 0
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "audioUrl": "/api/v1/assets/asset_audio123/download",
    "assetId": "asset_audio123",
    "duration": 12.5,
    "format": "mp3",
    "sampleRate": 24000,
    "expiresAt": "2026-01-11T12:00:00.000Z"
  }
}
```

---

### Generate AI Image

```http
POST /media/image
```

**Headers Required:** `Authorization: Bearer <token>` OR `X-API-Key: <api_key>`

**Request Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `prompt` | string | ✅ Yes | Image description |
| `width` | number | ❌ No | Width in pixels (default: 1080) |
| `height` | number | ❌ No | Height in pixels (default: 1920) |

```json
{
  "prompt": "Futuristic AI robot helping a doctor in a high-tech hospital, cinematic lighting, 8k quality",
  "width": 1080,
  "height": 1920
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "imageUrl": "/api/v1/assets/asset_img456/download",
    "assetId": "asset_img456",
    "width": 1080,
    "height": 1920,
    "prompt": "Futuristic AI robot helping a doctor...",
    "expiresAt": "2026-01-11T12:00:00.000Z"
  }
}
```

---

### Fetch Stock Video

```http
POST /media/pexels
```

**Headers Required:** `Authorization: Bearer <token>` OR `X-API-Key: <api_key>`

**Request Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `query` | string | ✅ Yes | Search query |
| `orientation` | string | ❌ No | "portrait", "landscape", "square" |
| `size` | string | ❌ No | "small", "medium", "large" |

```json
{
  "query": "technology innovation",
  "orientation": "portrait",
  "size": "medium"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "videos": [
      {
        "id": 12345,
        "url": "https://videos.pexels.com/...",
        "width": 1080,
        "height": 1920,
        "duration": 15,
        "thumbnail": "https://images.pexels.com/..."
      }
    ],
    "totalResults": 150,
    "page": 1
  }
}
```

---

### Upload to YouTube

```http
POST /youtube/upload
```

**Headers Required:** `Authorization: Bearer <token>` OR `X-API-Key: <api_key>`

**Request Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `videoPath` | string | ✅ Yes | Path to video file or asset ID |
| `title` | string | ✅ Yes | Video title (max 100 chars) |
| `description` | string | ✅ Yes | Video description |
| `tags` | string[] | ❌ No | Video tags |
| `privacy` | string | ❌ No | "public", "private", "unlisted" |
| `madeForKids` | boolean | ❌ No | Made for kids (default: false) |

```json
{
  "videoPath": "asset_video789",
  "title": "How AI is Changing Healthcare #Shorts",
  "description": "Discover the amazing ways AI is revolutionizing medicine!",
  "tags": ["AI", "healthcare", "technology", "shorts"],
  "privacy": "public",
  "madeForKids": false
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "videoId": "dQw4w9WgXcQ",
    "url": "https://youtube.com/shorts/dQw4w9WgXcQ",
    "status": "uploaded",
    "privacy": "public"
  }
}
```

---

## Usage & Analytics Routes

### Get My Usage Stats

```http
GET /usage/me
```

**Headers Required:** `Authorization: Bearer <access_token>` OR `X-API-Key: <api_key>`

**Query Parameters:**
| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `period` | string | ❌ No | `month` | `day`, `week`, `month`, `all` |
| `includeJobs` | boolean | ❌ No | `true` | Include recent jobs in response |
| `jobLimit` | number | ❌ No | `10` | Number of recent jobs (max 50) |

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "period": "month",
    "usage": {
      "total_requests": 450,
      "total_cost": 15.75,
      "avg_response_time": 1250,
      "requests_by_endpoint": {
        "/pipeline/generate": 35,
        "/script/generate": 150,
        "/audio/generate": 180
      },
      "requests_by_day": [
        { "date": "2026-01-11T00:00:00.000Z", "count": 45 },
        { "date": "2026-01-10T00:00:00.000Z", "count": 52 }
      ]
    },
    "videos": {
      "total": 35,
      "completed": 28,
      "failed": 2,
      "pending": 5,
      "total_duration": 1850.5,
      "total_cost": 15.75
    },
    "recentJobs": {
      "jobs": [
        {
          "id": "vid_abc123",
          "jobId": "job_xyz789",
          "topic": "How AI is changing healthcare",
          "title": "AI in Healthcare 2026 #Shorts",
          "status": "completed",
          "videoPath": "/output/AI_Healthcare_2026_Shorts_1234567890.mp4",
          "youtubeId": "dQw4w9WgXcQ",
          "youtubeUrl": "https://youtube.com/shorts/dQw4w9WgXcQ",
          "duration": 58.5,
          "cost": 0.23,
          "createdAt": "2026-01-11T10:00:00.000Z",
          "completedAt": "2026-01-11T10:02:15.000Z"
        },
        {
          "id": "vid_def456",
          "jobId": "job_uvw123",
          "topic": "5 facts about black holes",
          "title": "Black Hole Facts #Shorts",
          "status": "completed",
          "videoPath": "/output/Black_Hole_Facts_Shorts_1234567891.mp4",
          "youtubeId": null,
          "youtubeUrl": null,
          "duration": 45.2,
          "cost": 0.21,
          "createdAt": "2026-01-11T09:30:00.000Z",
          "completedAt": "2026-01-11T09:32:00.000Z"
        }
      ],
      "total": 35
    }
  }
}
```

### Job Object Fields

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Video record ID |
| `jobId` | string | Pipeline job ID |
| `topic` | string | Original topic |
| `title` | string \| null | Video title |
| `status` | string | `pending`, `running`, `completed`, `failed` |
| `videoPath` | string \| null | Local file path |
| `youtubeId` | string \| null | YouTube video ID |
| `youtubeUrl` | string \| null | YouTube shorts URL |
| `duration` | number \| null | Video duration in seconds |
| `cost` | number \| null | Generation cost |
| `createdAt` | string | When job was created |
| `completedAt` | string \| null | When job completed |

---

### Get Overall Usage (Admin)

```http
GET /usage
```

**Headers Required:** `Authorization: Bearer <admin_access_token>`

**Query Parameters:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `period` | string | ❌ No | "day", "week", "month", "all" |
| `userId` | string | ❌ No | Filter by user ID |

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "period": "month",
    "totals": {
      "users": 150,
      "active_users": 45,
      "total_requests": 12500,
      "total_cost": 325.50,
      "videos_generated": 850
    },
    "top_users": [
      {
        "userId": "usr_abc123",
        "email": "power.user@example.com",
        "requests": 450,
        "cost": 15.75
      }
    ]
  }
}
```

---

## Asset Management

### Download Asset

```http
GET /assets/:assetId/download
```

**Headers Required:** `Authorization: Bearer <token>` OR `X-API-Key: <api_key>`

**Response:** Binary file download with appropriate Content-Type header

---

### Get Asset Info

```http
GET /assets/:assetId
```

**Headers Required:** `Authorization: Bearer <token>` OR `X-API-Key: <api_key>`

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "asset_abc123",
    "type": "video",
    "filename": "video_xyz.mp4",
    "size": 15728640,
    "mimeType": "video/mp4",
    "createdAt": "2026-01-11T10:00:00.000Z",
    "expiresAt": "2026-01-11T12:00:00.000Z"
  }
}
```

---

### Extend Asset Expiry

```http
POST /assets/:assetId/extend
```

**Headers Required:** `Authorization: Bearer <token>` OR `X-API-Key: <api_key>`

**Request Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `hours` | number | ❌ No | Hours to extend (default: 2, max: 24) |

```json
{
  "hours": 12
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "assetId": "asset_abc123",
    "newExpiresAt": "2026-01-11T22:00:00.000Z"
  }
}
```

---

## MCP Integration Guide

The Model Context Protocol (MCP) allows AI agents (like Claude, GPT, etc.) to interact with the video generation system.

### What is MCP?

MCP is an open standard that enables AI assistants to:
- Call external tools and APIs
- Access real-time data
- Execute actions on behalf of users

### Setting Up MCP Connection

#### For Claude Desktop

Add to your Claude Desktop config (`~/Library/Application Support/Claude/claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "video-automation": {
      "command": "node",
      "args": ["/path/to/automation-video/dist/mcp/index.js"],
      "env": {
        "API_KEY": "your-api-key-here"
      }
    }
  }
}
```

#### For Other MCP Clients

```json
{
  "name": "video-automation",
  "transport": {
    "type": "stdio",
    "command": "node",
    "args": ["dist/mcp/index.js"]
  },
  "authentication": {
    "type": "api_key",
    "key": "your-api-key-here"
  }
}
```

### Available MCP Tools

| Tool | Description | Required Scopes |
|------|-------------|-----------------|
| `generate_video` | Full video generation pipeline | `pipeline` |
| `generate_script` | Generate script only | `script` |
| `generate_audio` | Text-to-speech audio | `audio` |
| `generate_ai_image` | AI image generation | `media` |
| `fetch_stock_video` | Search Pexels videos | `media` |
| `search_stock_videos` | Search without download | `media` |
| `test_apis` | Check API connectivity | `read` |
| `list_tts_voices` | Available TTS voices | `read` |
| `get_job_status` | Check job progress | `read` |

### MCP Tool Examples

#### Generate Video
```json
{
  "tool": "generate_video",
  "arguments": {
    "topic": "5 amazing facts about quantum computing",
    "uploadToYouTube": false
  }
}
```

#### Generate Script
```json
{
  "tool": "generate_script",
  "arguments": {
    "topic": "How electric cars work"
  }
}
```

#### Generate Audio
```json
{
  "tool": "generate_audio",
  "arguments": {
    "text": "Welcome to this amazing video about technology!",
    "voice": "en-US-Neural2-J"
  }
}
```

### Frontend MCP Connection Guide Component

```tsx
// MCPGuide.tsx
import React from 'react';

export function MCPGuide({ apiKey }: { apiKey: string }) {
  const config = {
    mcpServers: {
      "video-automation": {
        command: "node",
        args: ["/path/to/automation-video/dist/mcp/index.js"],
        env: {
          API_KEY: apiKey
        }
      }
    }
  };

  return (
    <div className="mcp-guide">
      <h2>Connect AI Assistants via MCP</h2>
      
      <section>
        <h3>Step 1: Get Your API Key</h3>
        <p>Create an API key with the scopes you need:</p>
        <ul>
          <li><code>pipeline</code> - Full video generation</li>
          <li><code>script</code> - Script generation only</li>
          <li><code>audio</code> - Text-to-speech only</li>
          <li><code>media</code> - Image/video fetching</li>
        </ul>
      </section>

      <section>
        <h3>Step 2: Configure Your AI Assistant</h3>
        
        <h4>For Claude Desktop</h4>
        <p>Add this to your config file:</p>
        <pre>
          <code>{JSON.stringify(config, null, 2)}</code>
        </pre>
        
        <h4>Config File Location</h4>
        <ul>
          <li><strong>macOS:</strong> ~/Library/Application Support/Claude/claude_desktop_config.json</li>
          <li><strong>Windows:</strong> %APPDATA%\Claude\claude_desktop_config.json</li>
          <li><strong>Linux:</strong> ~/.config/Claude/claude_desktop_config.json</li>
        </ul>
      </section>

      <section>
        <h3>Step 3: Use in Conversation</h3>
        <p>Once connected, you can ask Claude:</p>
        <blockquote>
          "Generate a YouTube Short about the future of renewable energy"
        </blockquote>
        <p>Claude will use the MCP tools to generate the video automatically!</p>
      </section>
    </div>
  );
}
```

---

## Error Handling

### Error Response Format

All errors follow this format:

```json
{
  "success": false,
  "error": "Human readable error message",
  "code": "ERROR_CODE",
  "details": {},
  "requestId": "req_abc123"
}
```

### Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `VALIDATION_ERROR` | 400 | Invalid request body |
| `UNAUTHORIZED` | 401 | Missing or invalid auth |
| `FORBIDDEN` | 403 | Insufficient permissions |
| `NOT_FOUND` | 404 | Resource not found |
| `RATE_LIMITED` | 429 | Too many requests |
| `INTERNAL_ERROR` | 500 | Server error |
| `API_ERROR` | 502 | External API failure |
| `TIMEOUT` | 504 | Request timeout |

### Frontend Error Handler

```typescript
class ApiError extends Error {
  constructor(
    message: string,
    public code: string,
    public status: number,
    public details?: Record<string, any>
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

function handleApiError(error: ApiError) {
  switch (error.code) {
    case 'VALIDATION_ERROR':
      showValidationErrors(error.details);
      break;
    
    case 'UNAUTHORIZED':
      redirectToLogin();
      break;
    
    case 'FORBIDDEN':
      showPermissionDenied();
      break;
    
    case 'RATE_LIMITED':
      showRateLimitWarning();
      break;
    
    case 'API_ERROR':
      showExternalServiceError(error.message);
      break;
    
    default:
      showGenericError(error.message);
  }
}
```

---

## Rate Limiting

### Limits

| Tier | Requests/Minute | Concurrent Jobs |
|------|-----------------|-----------------|
| Free | 10 | 1 |
| Basic | 60 | 3 |
| Pro | 300 | 10 |
| Enterprise | Custom | Custom |

### Rate Limit Headers

Every response includes:

```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1704970800
```

### Handling Rate Limits

```typescript
async function requestWithRetry<T>(
  endpoint: string,
  options: RequestInit,
  maxRetries = 3
): Promise<T> {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await api.request<T>(endpoint, options);
    } catch (error) {
      if (error instanceof ApiError && error.code === 'RATE_LIMITED') {
        const resetTime = error.details?.resetAt;
        const waitMs = resetTime 
          ? new Date(resetTime).getTime() - Date.now()
          : 60000;
        
        await new Promise(resolve => setTimeout(resolve, waitMs));
        continue;
      }
      throw error;
    }
  }
  throw new Error('Max retries exceeded');
}
```

---

## Webhooks

### Webhook Payload

When a job completes, the webhook URL receives:

```json
{
  "event": "job.completed",
  "timestamp": "2026-01-11T10:02:15.000Z",
  "data": {
    "jobId": "job_abc123",
    "status": "completed",
    "result": {
      "videoPath": "/output/video_abc123.mp4",
      "title": "Video Title",
      "duration": 58,
      "cost": 0.03
    }
  },
  "signature": "sha256=abc123..."
}
```

### Webhook Events

| Event | Description |
|-------|-------------|
| `job.queued` | Job added to queue |
| `job.started` | Job processing started |
| `job.progress` | Job progress update |
| `job.completed` | Job finished successfully |
| `job.failed` | Job failed |

### Verifying Webhook Signatures

```typescript
import crypto from 'crypto';

function verifyWebhookSignature(
  payload: string,
  signature: string,
  secret: string
): boolean {
  const expectedSignature = 'sha256=' + crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');
  
  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  );
}

// Express middleware
app.post('/webhooks/video', express.raw({ type: 'application/json' }), (req, res) => {
  const signature = req.headers['x-webhook-signature'] as string;
  
  if (!verifyWebhookSignature(req.body.toString(), signature, WEBHOOK_SECRET)) {
    return res.status(401).send('Invalid signature');
  }
  
  const event = JSON.parse(req.body.toString());
  handleWebhookEvent(event);
  
  res.status(200).send('OK');
});
```

---

## TypeScript Types

Complete TypeScript definitions for frontend use:

```typescript
// types/api.ts

// ============ Common ============
interface ApiResponse<T> {
  success: true;
  data: T;
  message?: string;
}

interface ApiError {
  success: false;
  error: string;
  code: string;
  details?: Record<string, any>;
  requestId: string;
}

// ============ Auth ============
interface User {
  id: string;
  email: string;
  name: string | null;
  role: 'user' | 'admin' | 'superadmin';
  email_verified: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

interface LoginResponse {
  user: User;
  tokens: AuthTokens;
}

interface RegisterRequest {
  email: string;
  password: string;
  name?: string;
}

// ============ API Keys ============
interface ApiKey {
  id: string;
  name: string;
  key_preview: string;
  scopes: string[];
  rate_limit: number;
  is_active: boolean;
  last_used_at: string | null;
  created_at: string;
}

interface ApiKeyWithSecret extends ApiKey {
  key: string; // Only returned on creation
}

interface CreateApiKeyRequest {
  name: string;
  scopes?: string[];
  rate_limit?: number;
}

// ============ Video Generation ============

// Caption styles available
type CaptionStyle = 'karaoke' | 'bounce' | 'emoji' | 'simple';
type CaptionPosition = 'top' | 'center' | 'bottom';
type PrivacyStatus = 'private' | 'unlisted' | 'public';

interface GenerateVideoRequest {
  // Content (required)
  topic: string;
  
  // Content (optional)
  title?: string;
  description?: string;
  tags?: string[];
  
  // Voice/TTS options
  voice?: string;           // e.g., "en-US-Neural2-J"
  speakingRate?: number;    // 0.5-2.0, default: 0.95
  pitch?: number;           // -20 to 20, default: -1
  
  // Captions (enabled by default)
  enableCaptions?: boolean;      // default: true
  captionStyle?: CaptionStyle;   // default: 'karaoke'
  captionPosition?: CaptionPosition; // default: 'center'
  
  // Media
  preferAiImages?: boolean; // default: false
  imageRacing?: boolean;    // default: server config
  imageCache?: boolean;     // default: server config
  
  // YouTube
  uploadToYouTube?: boolean;     // default: false
  privacyStatus?: PrivacyStatus; // default: 'private'
  
  // Logging
  logToSheets?: boolean;   // default: false
  
  // Webhooks
  webhookUrl?: string;
  webhookSecret?: string;
}

interface JobProgress {
  percent: number;      // 0-100
  step: number;         // Current step number (1-5)
  totalSteps: number;   // Total steps in pipeline
  currentStep: string;  // Human-readable step name
  message: string;      // Detailed progress message
}

interface PollingRecommendation {
  recommended: number;  // Recommended interval in ms
  min: number;          // Minimum interval in ms
  max: number;          // Maximum interval in ms
}

interface JobStatus {
  jobId: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  progress: JobProgress;
  result?: JobResult;
  error?: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
  estimatedTimeRemaining?: number; // Seconds (only when running)
  statusUrl: string;
  polling?: PollingRecommendation;
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
}

interface JobMetrics {
  scriptGenerationTime: number;  // ms
  audioGenerationTime: number;   // ms
  mediaFetchTime: number;        // ms
  renderTime: number;            // ms
  uploadTime: number;            // ms
  totalTime: number;             // ms
}

interface JobResult {
  assetId: string;
  videoId?: string;       // YouTube video ID (if uploaded)
  videoPath: string;
  title: string;
  description: string;
  duration: number;       // seconds
  watchUrl?: string;      // YouTube shorts URL (if uploaded)
  cost: {
    perplexity: number;
    tts: number;
    stabilityAI: number;
    total: number;
  };
  metrics: JobMetrics;
}

// ============ Usage ============
interface UsageStats {
  period: 'day' | 'week' | 'month' | 'all';
  usage: {
    total_requests: number;
    successful_requests: number;
    failed_requests: number;
    avg_response_time_ms: number;
    total_cost: number;
    videos_generated: number;
    videos_uploaded: number;
  };
  by_endpoint: Array<{
    endpoint: string;
    count: number;
    avg_time_ms: number;
  }>;
  by_day: Array<{
    date: string;
    requests: number;
    cost: number;
  }>;
}
```

---

## S3 Video Storage

When S3 uploads are enabled, generated videos are automatically uploaded to AWS S3 and a permanent public URL is returned.

### Configuration

Set these environment variables on the backend:

```bash
# AWS Credentials
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=your-secret-key

# S3 Bucket
AWS_S3_BUCKET=your-bucket-name
AWS_S3_REGION=us-east-1

# Enable uploads
ENABLE_S3_UPLOAD=true

# Optional: CloudFront CDN
AWS_CLOUDFRONT_URL=https://d1234567890.cloudfront.net
```

### URL Types

| URL Type | Example | Permanent | Speed |
|----------|---------|-----------|-------|
| **S3 Direct** | `https://bucket.s3.region.amazonaws.com/videos/file.mp4` | ✅ Yes | Good |
| **CloudFront** | `https://d1234567890.cloudfront.net/videos/file.mp4` | ✅ Yes | Fast (CDN) |
| **API Download** | `/api/v1/pipeline/download/:jobId` | ❌ No (2hr expiry) | - |
| **API Stream** | `/api/v1/pipeline/stream/:jobId` | ❌ No (2hr expiry) | - |

### Frontend Usage

```typescript
interface VideoResult {
  // Local (expires in 2 hours)
  downloadUrl: string;
  expiresAt: string;
  
  // S3 (permanent - USE THIS!)
  publicUrl?: string;
  s3Key?: string;
}

// Get the best URL for the video
function getVideoUrl(result: VideoResult): string {
  // Prefer S3 URL (permanent)
  if (result.publicUrl) {
    return result.publicUrl;
  }
  // Fallback to temporary download URL
  return `${API_BASE}${result.downloadUrl}`;
}

// Example: Display video in player
function VideoPlayer({ result }: { result: VideoResult }) {
  const videoUrl = getVideoUrl(result);
  
  return (
    <video controls>
      <source src={videoUrl} type="video/mp4" />
    </video>
  );
}

// Example: Share video link
function shareVideo(result: VideoResult) {
  const url = result.publicUrl;
  if (url) {
    navigator.clipboard.writeText(url);
    alert('Video URL copied to clipboard!');
  } else {
    alert('S3 upload not enabled - video URL is temporary');
  }
}
```

### S3 Bucket Policy

For public video URLs, configure your S3 bucket policy:

```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": "*",
    "Action": "s3:GetObject",
    "Resource": "arn:aws:s3:::your-bucket-name/videos/*"
  }]
}
```

### Cost Considerations

- **S3 Storage**: ~$0.023/GB/month
- **S3 Transfer**: ~$0.09/GB (first 10TB)
- **CloudFront**: ~$0.085/GB (faster, global CDN)

For a 10MB video viewed 1000 times: ~$0.90/month

---

## Quick Reference

### Required Headers

| Endpoint Type | Required Header |
|---------------|-----------------|
| Auth (public) | None |
| User routes | `Authorization: Bearer <access_token>` |
| Video generation | `Authorization: Bearer <token>` OR `X-API-Key: <key>` |

### Endpoint Summary

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/register` | None | Register |
| POST | `/auth/login` | None | Login |
| POST | `/auth/refresh` | None | Refresh token |
| POST | `/auth/forgot-password` | None | Request reset |
| POST | `/auth/reset-password` | None | Reset password |
| POST | `/auth/verify-email` | None | Verify email |
| GET | `/auth/me` | JWT | Current user |
| POST | `/auth/change-password` | JWT | Change password |
| GET | `/users/profile` | JWT | Get profile |
| PATCH | `/users/profile` | JWT | Update profile |
| DELETE | `/users/account` | JWT | Delete account |
| GET | `/keys` | JWT | List API keys |
| POST | `/keys` | JWT | Create API key |
| GET | `/keys/:id` | JWT | Get API key |
| PATCH | `/keys/:id` | JWT | Update API key |
| DELETE | `/keys/:id` | JWT | Delete API key |
| POST | `/pipeline/generate` | JWT/Key | Generate video |
| GET | `/pipeline/status/:id` | JWT/Key | Job status with progress |
| GET | `/pipeline/jobs/:id/result` | JWT/Key | Get completed job result |
| GET | `/pipeline/jobs/:id/download` | JWT/Key | Download generated video |
| POST | `/script/generate` | JWT/Key | Generate script |
| POST | `/audio/generate` | JWT/Key | Generate audio |
| POST | `/media/image` | JWT/Key | Generate image |
| POST | `/media/pexels` | JWT/Key | Fetch stock video |
| POST | `/youtube/upload` | JWT/Key | Upload to YouTube |
| GET | `/usage/me` | JWT | My usage stats |
| GET | `/usage` | JWT (admin) | All usage stats |
| GET | `/health` | None | Health check |

