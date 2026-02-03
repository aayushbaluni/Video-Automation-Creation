# Video Automation API + MCP Server Architecture

## Current State Analysis

The existing system is a CLI-based TypeScript application with these services:
- **Perplexity** - Script generation
- **TTS** - Audio generation (Google Cloud)
- **Pexels** - Stock video fetching
- **Pollinations** - AI image generation (free)
- **FFmpeg** - Video rendering
- **YouTube** - Video upload
- **Sheets** - Logging

Each service is already well-encapsulated as a class. The `PipelineOrchestrator` (`src/pipeline/orchestrator.ts`) coordinates them.

---

## Architecture Overview

```mermaid
graph TB
    subgraph clients [Clients]
        CLI[CLI]
        HTTP[HTTP Clients]
        AI[AI Agents via MCP]
    end
    
    subgraph api [API Layer]
        Express[Express Server]
        MCP[MCP Server]
        Auth[API Key Auth]
    end
    
    subgraph services [Service Layer]
        Script[Script Service]
        Audio[Audio Service]
        Media[Media Service]
        Render[Render Service]
        Upload[Upload Service]
        Pipeline[Pipeline Orchestrator]
    end
    
    CLI --> Express
    HTTP --> Express
    AI --> MCP
    
    Express --> Auth
    MCP --> Auth
    Auth --> Pipeline
    Auth --> Script
    Auth --> Audio
    Auth --> Media
    Auth --> Render
    Auth --> Upload
```

---

## Implementation Plan

### Phase 1: API Foundation

#### 1.1 Create Express Server with API Key Authentication

New file structure:
```
src/
  api/
    index.ts           # Express app setup
    middleware/
      auth.ts          # API key validation
      rateLimit.ts     # Rate limiting
      errorHandler.ts  # Global error handler
    routes/
      index.ts         # Route aggregator
      pipeline.ts      # Full pipeline endpoints
      script.ts        # Script generation only
      audio.ts         # TTS endpoints
      media.ts         # Pexels + Pollinations
      video.ts         # FFmpeg render
      youtube.ts       # Upload endpoints
      health.ts        # Health checks
    types/
      requests.ts      # Request/response schemas
      api-keys.ts      # API key types
```

API key management approach:
- Store keys in environment variable `API_KEYS` as comma-separated list
- Optional: SQLite/JSON file for key storage with permissions
- Each key can have scopes: `pipeline`, `script`, `audio`, `media`, `render`, `upload`, `admin`

#### 1.2 API Endpoints Design

| Endpoint | Method | Scope | Description |
|----------|--------|-------|-------------|
| `/api/v1/health` | GET | public | Health check |
| `/api/v1/pipeline/generate` | POST | pipeline | Full video generation |
| `/api/v1/pipeline/status/:id` | GET | pipeline | Job status |
| `/api/v1/script/generate` | POST | script | Generate script only |
| `/api/v1/audio/generate` | POST | audio | Generate TTS audio |
| `/api/v1/media/image` | POST | media | Generate AI image |
| `/api/v1/media/video` | POST | media | Fetch stock video |
| `/api/v1/video/render` | POST | render | Render video from assets |
| `/api/v1/youtube/upload` | POST | upload | Upload to YouTube |
| `/api/v1/youtube/videos` | GET | upload | List uploaded videos |
| `/api/v1/keys` | GET/POST/DELETE | admin | Manage API keys |

---

### Phase 2: Job Queue System

For long-running operations (full pipeline ~2-5 minutes):

#### 2.1 In-Memory Job Queue (Simple)

Create `src/api/queue/jobQueue.ts`:
- Track jobs with unique IDs
- Store status: `pending` | `running` | `completed` | `failed`
- Store results/errors
- Emit events for real-time updates

#### 2.2 Webhook Support

Allow clients to receive callbacks when jobs complete:
```typescript
interface PipelineRequest {
  topic: string;
  webhookUrl?: string;  // POST callback when done
  webhookSecret?: string; // HMAC signature
}
```

---

### Phase 3: MCP Server Implementation

#### 3.1 MCP Server Setup

New file: `src/mcp/index.ts`

Following the MCP specification, expose tools for AI agents:

```typescript
// MCP Tools to expose
const tools = [
  {
    name: "generate_video",
    description: "Generate a complete YouTube Short video from a topic",
    inputSchema: { /* JSON Schema */ }
  },
  {
    name: "generate_script",
    description: "Generate a video script with visual descriptions",
    inputSchema: { /* JSON Schema */ }
  },
  {
    name: "generate_audio",
    description: "Convert text to speech audio",
    inputSchema: { /* JSON Schema */ }
  },
  {
    name: "generate_ai_image",
    description: "Generate an AI image from a prompt",
    inputSchema: { /* JSON Schema */ }
  },
  {
    name: "fetch_stock_video",
    description: "Fetch a stock video matching a description",
    inputSchema: { /* JSON Schema */ }
  },
  {
    name: "render_video",
    description: "Render video from media assets and audio",
    inputSchema: { /* JSON Schema */ }
  },
  {
    name: "upload_to_youtube",
    description: "Upload a video to YouTube",
    inputSchema: { /* JSON Schema */ }
  },
  {
    name: "test_apis",
    description: "Test all API connections",
    inputSchema: {}
  }
];
```

#### 3.2 MCP Authentication

MCP server reads API key from environment or request context:
- Environment: `MCP_API_KEY` for default key
- Request context: API key passed in tool arguments

---

### Phase 4: Modular Step Execution

#### 4.1 Service Wrapper Pattern

Each service already has good encapsulation. Add thin API wrappers:

```typescript
// Example: src/api/routes/script.ts
router.post('/generate', authMiddleware('script'), async (req, res) => {
  const { topic } = req.body;
  const result = await perplexityService.generateScript(topic);
  
  if (!result.success) {
    return res.status(500).json({ error: result.error.message });
  }
  
  return res.json({
    success: true,
    data: result.data,
    metadata: {
      scenes: result.data.scenes.length,
      estimatedDuration: result.data.totalDuration
    }
  });
});
```

#### 4.2 Asset Management

For multi-step workflows, clients need to reference generated assets:

```typescript
// Asset storage with unique IDs
interface StoredAsset {
  id: string;
  type: 'script' | 'audio' | 'image' | 'video' | 'rendered';
  path: string;
  metadata: Record<string, unknown>;
  createdAt: Date;
  expiresAt: Date; // Auto-cleanup
}
```

---

### Phase 5: Configuration and Environment

#### 5.1 Extended Environment Variables

Add to `env.template`:
```bash
# API Server
API_PORT=3000
API_HOST=0.0.0.0

# API Authentication
API_KEYS=key1:admin,key2:pipeline,key3:script:audio:media
API_RATE_LIMIT_REQUESTS=100
API_RATE_LIMIT_WINDOW_MS=60000

# MCP Server
MCP_PORT=3001
MCP_API_KEY=mcp-default-key

# Job Queue
JOB_RETENTION_HOURS=24
ASSET_RETENTION_HOURS=2

# Webhooks
WEBHOOK_TIMEOUT_MS=30000
WEBHOOK_RETRY_COUNT=3
```

#### 5.2 API Key Format

Support scoped keys:
```
API_KEYS=sk-abc123:admin,sk-def456:pipeline:upload,sk-ghi789:script:audio
```

Format: `key:scope1:scope2:...`

---

### Phase 6: Package Structure Changes

#### 6.1 New Dependencies

Add to `package.json`:
```json
{
  "dependencies": {
    "express": "^4.21.x",
    "@modelcontextprotocol/sdk": "^1.x.x",
    "helmet": "^8.x.x",
    "cors": "^2.8.x",
    "express-rate-limit": "^7.x.x",
    "nanoid": "^5.x.x"
  }
}
```

#### 6.2 Entry Points

Update `package.json` scripts:
```json
{
  "scripts": {
    "start:api": "node dist/api/index.js",
    "start:mcp": "node dist/mcp/index.js",
    "start:cli": "node dist/cli.js",
    "dev:api": "tsx src/api/index.ts",
    "dev:mcp": "tsx src/mcp/index.ts"
  }
}
```

---

## File Changes Summary

| File | Action | Description |
|------|--------|-------------|
| `src/api/index.ts` | Create | Express server entry point |
| `src/api/middleware/auth.ts` | Create | API key authentication |
| `src/api/middleware/rateLimit.ts` | Create | Rate limiting |
| `src/api/middleware/errorHandler.ts` | Create | Global error handler |
| `src/api/routes/*.ts` | Create | All route handlers |
| `src/api/queue/jobQueue.ts` | Create | Job queue management |
| `src/api/types/requests.ts` | Create | Request/response types |
| `src/mcp/index.ts` | Create | MCP server entry point |
| `src/mcp/tools/*.ts` | Create | MCP tool definitions |
| `src/config/index.ts` | Modify | Add API/MCP config |
| `package.json` | Modify | Add dependencies |
| `env.template` | Modify | Add new variables |
| `README.md` | Modify | Add API documentation |

---

## API Response Format

Standardized response structure:

```typescript
// Success
{
  "success": true,
  "data": { /* result */ },
  "metadata": {
    "requestId": "req_abc123",
    "processingTimeMs": 1234
  }
}

// Error
{
  "success": false,
  "error": {
    "code": "SCRIPT_GENERATION_FAILED",
    "message": "Failed to generate script",
    "details": { /* optional */ }
  }
}

// Async Job
{
  "success": true,
  "jobId": "job_xyz789",
  "status": "pending",
  "statusUrl": "/api/v1/pipeline/status/job_xyz789"
}
```

---

## Security Considerations

1. **API Key Hashing**: Store hashed keys, compare with timing-safe equality
2. **Rate Limiting**: Per-key limits to prevent abuse
3. **Input Validation**: Zod schemas for all request bodies
4. **CORS**: Configurable allowed origins
5. **Helmet**: Security headers
6. **File Upload Limits**: Max file size for video uploads
7. **Secrets**: Never expose internal API keys in responses

---

## Usage Examples

### HTTP API

```bash
# Generate full video
curl -X POST http://localhost:3000/api/v1/pipeline/generate \
  -H "Authorization: Bearer sk-abc123" \
  -H "Content-Type: application/json" \
  -d '{"topic": "How AI is changing healthcare in 2026"}'

# Generate script only
curl -X POST http://localhost:3000/api/v1/script/generate \
  -H "Authorization: Bearer sk-abc123" \
  -H "Content-Type: application/json" \
  -d '{"topic": "Quantum computing explained"}'

# Generate AI image
curl -X POST http://localhost:3000/api/v1/media/image \
  -H "Authorization: Bearer sk-abc123" \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Futuristic AI brain with neural connections", "width": 1080, "height": 1920}'

# Fetch stock video
curl -X POST http://localhost:3000/api/v1/media/video \
  -H "Authorization: Bearer sk-abc123" \
  -H "Content-Type: application/json" \
  -d '{"query": "technology office people working", "duration": 10}'

# Check job status
curl http://localhost:3000/api/v1/pipeline/status/job_xyz789 \
  -H "Authorization: Bearer sk-abc123"
```

### MCP Integration

```json
{
  "jsonrpc": "2.0",
  "method": "tools/call",
  "params": {
    "name": "generate_script",
    "arguments": {
      "topic": "The future of autonomous vehicles"
    }
  },
  "id": 1
}
```

### MCP Tool Response

```json
{
  "jsonrpc": "2.0",
  "result": {
    "content": [
      {
        "type": "text",
        "text": "{\"title\":\"The Future Of Autonomous Vehicles #Shorts\",\"scenes\":[...]}"
      }
    ]
  },
  "id": 1
}
```

---

## Implementation Todos

- [ ] **Phase 1**: Create Express server with middleware (auth, rate-limit, error handling)
- [ ] **Phase 1**: Implement all API route handlers for each service
- [ ] **Phase 2**: Implement job queue system for async pipeline operations
- [ ] **Phase 2**: Add webhook support for job completion notifications
- [ ] **Phase 3**: Create MCP server with tool definitions for all services
- [ ] **Phase 4**: Implement asset storage system for multi-step workflows
- [ ] **Phase 5**: Extend configuration for API keys, ports, and limits
- [ ] **Phase 6**: Update README with API documentation and examples

---

## Next Steps

1. Confirm this plan meets your requirements
2. Begin implementation starting with Phase 1 (Express server foundation)
3. Iterate through phases, testing each component
4. Deploy API and MCP servers alongside existing CLI

