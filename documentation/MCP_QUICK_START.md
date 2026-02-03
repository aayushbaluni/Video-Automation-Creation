# MCP Integration - Quick Start Guide

## TL;DR

We've completed the MCP (Model Context Protocol) integration for the frontend. You now have:

1. ✅ **MCP API Endpoints** - Test MCP tools via REST API
2. ✅ **MCP Client Library** - Type-safe client for all tools
3. ✅ **MCP Playground** - Interactive UI for testing tools
4. ✅ **Full TypeScript Types** - Complete type coverage

---

## Quick Start

### 1. Access the Playground

```bash
# Start backend
cd backend && npm run dev:api

# Start frontend (in another terminal)
cd frontend && npm run dev

# Navigate to:
http://localhost:3000/dashboard/mcp-playground
```

### 2. Using the Playground

1. **Login** to the dashboard
2. **Select a tool** from the left sidebar (organized by category)
3. **Fill arguments** or click "Load Example" for sample data
4. **Click "Test Tool"** to execute
5. **View results** with execution time and full response

---

## Developer Guide

### Using MCP Client in Code

```typescript
import { mcpApi } from '@/lib/mcp-client';

// List all tools
const tools = await mcpApi.listTools();
console.log(tools.tools); // Array of McpTool

// Check server status
const status = await mcpApi.getStatus();
console.log(status.allHealthy); // boolean

// Test a tool
const result = await mcpApi.testGenerateScript({
  topic: '5 facts about quantum computing',
});
console.log(result.result);
```

### Available MCP Tools

| Tool | Scope | Description |
|------|-------|-------------|
| `generate_video` | `pipeline:execute` | Full video generation pipeline |
| `generate_script` | `script:write` | AI script generation |
| `generate_audio` | `audio:write` | Text-to-speech |
| `generate_ai_image` | `media:write` | AI image generation |
| `fetch_stock_video` | `media:write` | Download stock video |
| `search_stock_videos` | `media:read` | Search stock videos |
| `test_apis` | - | Test service connectivity |
| `list_tts_voices` | - | List available voices |

### TypeScript Types

```typescript
import type { 
  McpTool,
  GenerateVideoRequest,
  GenerateVideoResult,
  McpStatusResponse 
} from '@/types/mcp';

// Type-safe tool execution
const request: GenerateVideoRequest = {
  topic: 'AI in 2026',
  uploadToYouTube: false,
};

const response = await mcpApi.testGenerateVideo(request);
const result: GenerateVideoResult = response.result;
```

---

## API Reference

### GET /api/v1/mcp/tools
Lists all available MCP tools with their schemas.

**Auth:** None (public)  
**Response:**
```json
{
  "success": true,
  "data": {
    "tools": [...],
    "count": 9
  }
}
```

### GET /api/v1/mcp/status
Checks MCP server and service health.

**Auth:** None (public)  
**Response:**
```json
{
  "success": true,
  "data": {
    "mcpServerAvailable": true,
    "services": {
      "ffmpeg": true,
      "perplexity": true,
      ...
    },
    "allHealthy": true
  }
}
```

### POST /api/v1/mcp/test-tool
Executes an MCP tool with provided arguments.

**Auth:** API Key required  
**Request:**
```json
{
  "toolName": "generate_script",
  "arguments": {
    "topic": "Quantum computing basics"
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "tool": "generate_script",
    "result": {...},
    "metadata": {
      "executionTime": 2543,
      "timestamp": "2026-01-30T12:00:00.000Z"
    }
  }
}
```

---

## Helper Functions

### Get Example Arguments
```typescript
import { getToolExampleArgs } from '@/lib/mcp-client';

const exampleArgs = getToolExampleArgs('generate_video');
// Returns: { topic: '5 amazing facts about...', uploadToYouTube: false }
```

### Validate Arguments
```typescript
import { validateToolArgs } from '@/lib/mcp-client';

const validation = validateToolArgs('generate_script', args, schema);
if (!validation.valid) {
  console.error(validation.errors);
}
```

### Get Documentation
```typescript
import { getToolDocumentation } from '@/lib/mcp-client';

const docs = getToolDocumentation('generate_video');
console.log(docs.description);
console.log(docs.usage);
console.log(docs.examples);
```

---

## Tool Categories

Use `MCP_TOOL_CATEGORIES` to organize tools in UI:

```typescript
import { MCP_TOOL_CATEGORIES } from '@/lib/mcp-client';

// PIPELINE - Full video generation
// CONTENT - Script and audio generation
// MEDIA - Image and video sourcing
// SYSTEM - Testing and diagnostics

Object.entries(MCP_TOOL_CATEGORIES).forEach(([key, category]) => {
  console.log(category.name);      // "Pipeline"
  console.log(category.description); // "Full video generation pipeline"
  console.log(category.tools);      // ["generate_video"]
  console.log(category.icon);       // "Zap"
});
```

---

## Error Handling

```typescript
import { ApiError } from '@/lib/api-client';

try {
  const result = await mcpApi.testGenerateVideo({
    topic: 'AI in 2026',
  });
} catch (error) {
  if (error instanceof ApiError) {
    console.error(error.message);  // User-friendly message
    console.error(error.code);     // Error code (e.g., "TOOL_NOT_FOUND")
    console.error(error.status);   // HTTP status code
    console.error(error.details);  // Additional error details
  }
}
```

---

## Common Use Cases

### 1. Test Script Generation
```typescript
const response = await mcpApi.testGenerateScript({
  topic: '5 mind-blowing facts about space exploration',
});

if (response.result.success) {
  const script = response.result.script;
  console.log(script.title);
  console.log(script.scenes);
}
```

### 2. Check Service Health
```typescript
const status = await mcpApi.getStatus();

if (!status.allHealthy) {
  console.warn('Some services are down:');
  Object.entries(status.services).forEach(([service, healthy]) => {
    if (!healthy) console.error(`${service} is unavailable`);
  });
}
```

### 3. Generate AI Image
```typescript
const response = await mcpApi.testGenerateAiImage({
  prompt: 'Futuristic city skyline at sunset',
  width: 1080,
  height: 1920,
  model: 'flux',
});

if (response.result.success) {
  console.log(response.result.image?.path);
}
```

### 4. List TTS Voices
```typescript
const response = await mcpApi.listVoices();

if (response.result.success) {
  console.log('Available voices:', response.result.voices.length);
  console.log('Recommended voices:', response.result.recommended);
}
```

---

## File Structure

```
backend/
  src/
    api/
      routes/
        mcp.ts                 # ← MCP API endpoints
        index.ts               # ← Route registration
    mcp/
      index.ts                 # ← Original MCP server (for AI agents)

frontend/
  src/
    app/
      (dashboard)/
        dashboard/
          mcp-playground/
            page.tsx           # ← Playground UI
          mcp-guide/
            page.tsx           # ← Setup guide (existing)
      docs/
        features/
          mcp/
            page.tsx           # ← Documentation (enhanced)
    lib/
      mcp-client.ts            # ← MCP client library
      api-client.ts            # ← Base API client
    types/
      mcp.ts                   # ← MCP type definitions
    components/
      layout/
        sidebar.tsx            # ← Navigation (updated)
```

---

## Testing

### Manual Testing Checklist

- [ ] Navigate to `/dashboard/mcp-playground`
- [ ] Select "generate_script" tool
- [ ] Click "Load Example"
- [ ] Click "Test Tool"
- [ ] Verify result displays correctly
- [ ] Try different tools (audio, image, etc.)
- [ ] Test error handling with invalid arguments
- [ ] Check service status badge
- [ ] Verify copy-to-clipboard works
- [ ] Test on mobile/tablet screen sizes

### Integration Testing

```typescript
// Example: Test tool execution flow
test('MCP tool execution', async () => {
  // 1. List tools
  const tools = await mcpApi.listTools();
  expect(tools.tools.length).toBe(9);
  
  // 2. Check status
  const status = await mcpApi.getStatus();
  expect(status.mcpServerAvailable).toBe(true);
  
  // 3. Execute tool
  const result = await mcpApi.testGenerateScript({
    topic: 'Test topic',
  });
  expect(result.tool).toBe('generate_script');
  expect(result.metadata.executionTime).toBeGreaterThan(0);
});
```

---

## Troubleshooting

### Issue: "Tool not found"
**Solution:** Check tool name is correct and MCP server is running.

### Issue: "Authentication required"
**Solution:** Ensure you're logged in and have an active API key.

### Issue: Playground not loading
**Solution:** Clear cache, check console for errors, verify backend is running.

### Issue: Service shows unhealthy
**Solution:** Check API keys in backend `.env`, verify service connectivity.

---

## Next Steps

1. **Try the Playground** - Test all tools interactively
2. **Read Full Documentation** - See `MCP_IMPLEMENTATION_COMPLETE.md`
3. **Integrate into Your Code** - Use `mcpApi` in your components
4. **Configure Claude Desktop** - Use MCP server for AI agent integration
5. **Build Custom Tools** - Extend the MCP API with new tools

---

## Links

- **Playground:** `/dashboard/mcp-playground`
- **Setup Guide:** `/dashboard/mcp-guide`
- **Documentation:** `/docs/features/mcp`
- **Full Spec:** `documentation/MCP_IMPLEMENTATION_COMPLETE.md`
- **API Plan:** `documentation/API_MCP_PLAN.md`

---

**Questions?** Check the full documentation or review the source code in the files listed above.

**Ready to use!** 🚀



