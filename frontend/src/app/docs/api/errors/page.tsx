import React from 'react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, Shield, Clock, Ban } from '@/components/ui/icons';

export default function ErrorsPage() {
  return (
    <div className="space-y-12">
      <div className="space-y-4">
        <h1 className="text-4xl font-bold font-display tracking-tight">Error Handling</h1>
        <p className="text-lg text-muted-foreground leading-relaxed">
          All API errors follow a consistent structure. This guide explains error codes, response formats, and how to handle errors in your application.
        </p>
      </div>

      {/* Error Response Format */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Error Response Format</h2>
        
        <p className="text-muted-foreground">
          All error responses follow this standard structure:
        </p>

        <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
          <div className="p-4 font-mono text-sm">
            <pre className="text-foreground overflow-x-auto">
{`{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": {
      // Optional additional error details
    }
  },
  "metadata": {
    "requestId": "req_abc123",
    "processingTimeMs": 5,
    "timestamp": "2026-01-29T10:00:00.000Z"
  }
}`}
            </pre>
          </div>
        </div>
      </div>

      {/* Standard HTTP Status Codes */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Standard HTTP Status Codes</h2>
        
        <div className="grid gap-4">
          {/* 400 Bad Request */}
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center gap-3 mb-4">
              <AlertCircle className="w-5 h-5 text-orange-500" />
              <h3 className="text-xl font-bold font-display">400 Bad Request</h3>
              <Badge variant="outline" className="bg-orange-500/10 text-orange-500">Client Error</Badge>
            </div>
            <p className="text-muted-foreground mb-4">
              The request is malformed or contains invalid parameters.
            </p>
            
            <div className="space-y-3">
              <div>
                <h4 className="font-semibold text-sm mb-2">Error Codes:</h4>
                <div className="flex flex-wrap gap-2">
                  <code className="text-xs font-mono bg-muted px-2 py-1 rounded">BAD_REQUEST</code>
                  <code className="text-xs font-mono bg-muted px-2 py-1 rounded">VALIDATION_ERROR</code>
                </div>
              </div>
              
              <div className="rounded-lg bg-muted/30 p-4 font-mono text-sm">
                <pre className="text-foreground overflow-x-auto">
{`{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": {
      "validationErrors": {
        "topic": ["String must contain at least 1 character(s)"],
        "voice": ["Invalid enum value"]
      }
    }
  }
}`}
                </pre>
              </div>
            </div>
          </div>

          {/* 401 Unauthorized */}
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center gap-3 mb-4">
              <Shield className="w-5 h-5 text-red-500" />
              <h3 className="text-xl font-bold font-display">401 Unauthorized</h3>
              <Badge variant="error">Authentication</Badge>
            </div>
            <p className="text-muted-foreground mb-4">
              Authentication failed or credentials are missing/invalid.
            </p>
            
            <div className="space-y-3">
              <div>
                <h4 className="font-semibold text-sm mb-2">Error Codes:</h4>
                <div className="flex flex-wrap gap-2">
                  <code className="text-xs font-mono bg-muted px-2 py-1 rounded">UNAUTHORIZED</code>
                  <code className="text-xs font-mono bg-muted px-2 py-1 rounded">API_KEY_REQUIRED</code>
                  <code className="text-xs font-mono bg-mono bg-muted px-2 py-1 rounded">API_KEY_INVALID</code>
                  <code className="text-xs font-mono bg-muted px-2 py-1 rounded">USER_DISABLED</code>
                  <code className="text-xs font-mono bg-muted px-2 py-1 rounded">AUTH_REQUIRED</code>
                </div>
              </div>
              
              <div className="rounded-lg bg-muted/30 p-4 font-mono text-sm">
                <pre className="text-foreground overflow-x-auto">
{`{
  "success": false,
  "error": {
    "code": "API_KEY_INVALID",
    "message": "Invalid or expired API key"
  }
}`}
                </pre>
              </div>
            </div>
          </div>

          {/* 403 Forbidden */}
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center gap-3 mb-4">
              <Ban className="w-5 h-5 text-red-500" />
              <h3 className="text-xl font-bold font-display">403 Forbidden</h3>
              <Badge variant="error">Authorization</Badge>
            </div>
            <p className="text-muted-foreground mb-4">
              The request is authenticated but lacks required permissions or scopes.
            </p>
            
            <div className="space-y-3">
              <div>
                <h4 className="font-semibold text-sm mb-2">Error Codes:</h4>
                <div className="flex flex-wrap gap-2">
                  <code className="text-xs font-mono bg-muted px-2 py-1 rounded">FORBIDDEN</code>
                  <code className="text-xs font-mono bg-muted px-2 py-1 rounded">SCOPE_REQUIRED</code>
                </div>
              </div>
              
              <div className="rounded-lg bg-muted/30 p-4 font-mono text-sm">
                <pre className="text-foreground overflow-x-auto">
{`{
  "success": false,
  "error": {
    "code": "SCOPE_REQUIRED",
    "message": "Missing required scope: pipeline:execute",
    "required_scope": "pipeline:execute"
  }
}`}
                </pre>
              </div>
            </div>
          </div>

          {/* 404 Not Found */}
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center gap-3 mb-4">
              <AlertCircle className="w-5 h-5 text-gray-500" />
              <h3 className="text-xl font-bold font-display">404 Not Found</h3>
              <Badge variant="outline">Not Found</Badge>
            </div>
            <p className="text-muted-foreground mb-4">
              The requested resource or endpoint does not exist.
            </p>
            
            <div className="space-y-3">
              <div>
                <h4 className="font-semibold text-sm mb-2">Error Codes:</h4>
                <div className="flex flex-wrap gap-2">
                  <code className="text-xs font-mono bg-muted px-2 py-1 rounded">NOT_FOUND</code>
                  <code className="text-xs font-mono bg-muted px-2 py-1 rounded">JOB_NOT_FOUND</code>
                </div>
              </div>
              
              <div className="rounded-lg bg-muted/30 p-4 font-mono text-sm">
                <pre className="text-foreground overflow-x-auto">
{`{
  "success": false,
  "error": {
    "code": "JOB_NOT_FOUND",
    "message": "Job not found: job_abc123"
  }
}`}
                </pre>
              </div>
            </div>
          </div>

          {/* 409 Conflict */}
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center gap-3 mb-4">
              <AlertCircle className="w-5 h-5 text-orange-500" />
              <h3 className="text-xl font-bold font-display">409 Conflict</h3>
              <Badge variant="outline" className="bg-orange-500/10 text-orange-500">Conflict</Badge>
            </div>
            <p className="text-muted-foreground mb-4">
              The request conflicts with the current state of the resource.
            </p>
            
            <div className="space-y-3">
              <div>
                <h4 className="font-semibold text-sm mb-2">Error Codes:</h4>
                <div className="flex flex-wrap gap-2">
                  <code className="text-xs font-mono bg-muted px-2 py-1 rounded">CONFLICT</code>
                </div>
              </div>
            </div>
          </div>

          {/* 429 Too Many Requests */}
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center gap-3 mb-4">
              <Clock className="w-5 h-5 text-yellow-500" />
              <h3 className="text-xl font-bold font-display">429 Too Many Requests</h3>
              <Badge variant="outline" className="bg-yellow-500/10 text-yellow-500">Rate Limit</Badge>
            </div>
            <p className="text-muted-foreground mb-4">
              Rate limit exceeded. Too many requests in a given time window.
            </p>
            
            <div className="space-y-3">
              <div>
                <h4 className="font-semibold text-sm mb-2">Error Codes:</h4>
                <div className="flex flex-wrap gap-2">
                  <code className="text-xs font-mono bg-muted px-2 py-1 rounded">RATE_LIMIT_EXCEEDED</code>
                  <code className="text-xs font-mono bg-muted px-2 py-1 rounded">TOO_MANY_LOGIN_ATTEMPTS</code>
                  <code className="text-xs font-mono bg-muted px-2 py-1 rounded">TOO_MANY_REGISTRATIONS</code>
                  <code className="text-xs font-mono bg-muted px-2 py-1 rounded">TOO_MANY_RESET_REQUESTS</code>
                </div>
              </div>
              
              <div className="rounded-lg bg-muted/30 p-4 font-mono text-sm">
                <pre className="text-foreground overflow-x-auto">
{`{
  "success": false,
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Too many requests. Limit: 100 requests per 60 seconds."
  }
}`}
                </pre>
              </div>

              <div className="rounded-lg border border-info/50 bg-info/5 p-4">
                <p className="text-sm text-muted-foreground">
                  <strong className="text-info">Rate Limit Headers:</strong> Check the <code className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded">X-RateLimit-Limit</code>, <code className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded">X-RateLimit-Remaining</code>, and <code className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded">X-RateLimit-Reset</code> headers for rate limit information.
                </p>
              </div>
            </div>
          </div>

          {/* 500 Internal Server Error */}
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center gap-3 mb-4">
              <AlertCircle className="w-5 h-5 text-red-500" />
              <h3 className="text-xl font-bold font-display">500 Internal Server Error</h3>
              <Badge variant="error">Server Error</Badge>
            </div>
            <p className="text-muted-foreground mb-4">
              An unexpected server error occurred. This is usually a temporary issue.
            </p>
            
            <div className="space-y-3">
              <div>
                <h4 className="font-semibold text-sm mb-2">Error Codes:</h4>
                <div className="flex flex-wrap gap-2">
                  <code className="text-xs font-mono bg-muted px-2 py-1 rounded">INTERNAL_ERROR</code>
                  <code className="text-xs font-mono bg-muted px-2 py-1 rounded">PIPELINE_FAILED</code>
                  <code className="text-xs font-mono bg-muted px-2 py-1 rounded">PIPELINE_ERROR</code>
                </div>
              </div>
              
              <div className="rounded-lg bg-muted/30 p-4 font-mono text-sm">
                <pre className="text-foreground overflow-x-auto">
{`{
  "success": false,
  "error": {
    "code": "INTERNAL_ERROR",
    "message": "An unexpected error occurred"
  }
}`}
                </pre>
              </div>

              <div className="rounded-lg border border-info/50 bg-info/5 p-4">
                <p className="text-sm text-muted-foreground">
                  <strong className="text-info">Note:</strong> In production, error messages are generic. Include the <code className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded">requestId</code> from the response metadata when reporting issues.
                </p>
              </div>
            </div>
          </div>

          {/* 503 Service Unavailable */}
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center gap-3 mb-4">
              <AlertCircle className="w-5 h-5 text-orange-500" />
              <h3 className="text-xl font-bold font-display">503 Service Unavailable</h3>
              <Badge variant="outline" className="bg-orange-500/10 text-orange-500">Service</Badge>
            </div>
            <p className="text-muted-foreground mb-4">
              The service is temporarily unavailable, usually due to maintenance or overload.
            </p>
            
            <div className="space-y-3">
              <div>
                <h4 className="font-semibold text-sm mb-2">Error Codes:</h4>
                <div className="flex flex-wrap gap-2">
                  <code className="text-xs font-mono bg-muted px-2 py-1 rounded">SERVICE_UNAVAILABLE</code>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Job-Specific Errors */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Job-Specific Error Codes</h2>
        
        <p className="text-muted-foreground">
          Additional error codes specific to video generation jobs:
        </p>

        <div className="rounded-lg border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 border-b border-border">
              <tr>
                <th className="text-left py-3 px-4 font-semibold">Error Code</th>
                <th className="text-left py-3 px-4 font-semibold">Description</th>
                <th className="text-left py-3 px-4 font-semibold">HTTP Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              <tr>
                <td className="py-3 px-4 font-mono text-xs">JOB_NOT_FOUND</td>
                <td className="py-3 px-4 text-muted-foreground">The requested job ID does not exist</td>
                <td className="py-3 px-4">404</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-mono text-xs">JOB_NOT_COMPLETED</td>
                <td className="py-3 px-4 text-muted-foreground">Job is still in progress or failed</td>
                <td className="py-3 px-4">400</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-mono text-xs">JOB_IN_PROGRESS</td>
                <td className="py-3 px-4 text-muted-foreground">Cannot delete a job that is still running</td>
                <td className="py-3 px-4">400</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-mono text-xs">PIPELINE_FAILED</td>
                <td className="py-3 px-4 text-muted-foreground">Video generation pipeline failed</td>
                <td className="py-3 px-4">500</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-mono text-xs">PIPELINE_ERROR</td>
                <td className="py-3 px-4 text-muted-foreground">Unexpected error during pipeline execution</td>
                <td className="py-3 px-4">500</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-mono text-xs">FILE_NOT_FOUND</td>
                <td className="py-3 px-4 text-muted-foreground">Video file not found on server</td>
                <td className="py-3 px-4">404</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-mono text-xs">NO_VIDEO</td>
                <td className="py-3 px-4 text-muted-foreground">No video file associated with job</td>
                <td className="py-3 px-4">404</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Error Handling Best Practices */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Error Handling Best Practices</h2>
        
        <div className="grid gap-4">
          <div className="rounded-lg border border-border bg-card p-4">
            <h4 className="font-semibold mb-2">1. Check HTTP Status Code First</h4>
            <p className="text-sm text-muted-foreground">
              Always check the HTTP status code before parsing the response body. Status codes indicate the general category of error.
            </p>
          </div>
          
          <div className="rounded-lg border border-border bg-card p-4">
            <h4 className="font-semibold mb-2">2. Use Error Codes for Logic</h4>
            <p className="text-sm text-muted-foreground">
              Use the <code className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded">error.code</code> field for programmatic error handling. Error messages are for human readability.
            </p>
          </div>
          
          <div className="rounded-lg border border-border bg-card p-4">
            <h4 className="font-semibold mb-2">3. Implement Retry Logic</h4>
            <p className="text-sm text-muted-foreground">
              Retry 429 (rate limit) and 500 (server error) responses with exponential backoff. Don&apos;t retry 400 (bad request) or 401 (unauthorized) errors.
            </p>
          </div>
          
          <div className="rounded-lg border border-border bg-card p-4">
            <h4 className="font-semibold mb-2">4. Log Request IDs</h4>
            <p className="text-sm text-muted-foreground">
              Always log the <code className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded">requestId</code> from error metadata. This helps with debugging and support requests.
            </p>
          </div>
          
          <div className="rounded-lg border border-border bg-card p-4">
            <h4 className="font-semibold mb-2">5. Handle Rate Limits Gracefully</h4>
            <p className="text-sm text-muted-foreground">
              When receiving 429 errors, wait for the time specified in <code className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded">X-RateLimit-Reset</code> header before retrying.
            </p>
          </div>
        </div>
      </div>

      {/* Example Error Handling */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Example Error Handling</h2>
        
        <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
          <div className="flex items-center gap-3 px-4 py-3 border-b border-border/50 bg-muted/50">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-500/30" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/30" />
              <div className="w-3 h-3 rounded-full bg-green-500/30" />
            </div>
            <span className="text-xs text-muted-foreground font-medium font-mono">JavaScript/TypeScript</span>
          </div>
          <div className="p-4 font-mono text-sm">
            <pre className="text-foreground overflow-x-auto whitespace-pre-wrap">
{`async function handleApiError(response) {
  const data = await response.json();
  
  if (!response.ok) {
    const error = {
      status: response.status,
      code: data.error?.code,
      message: data.error?.message,
      requestId: data.metadata?.requestId,
    };
    
    // Handle specific error codes
    switch (error.code) {
      case 'RATE_LIMIT_EXCEEDED':
        const resetTime = response.headers.get('X-RateLimit-Reset');
        console.warn(\`Rate limit exceeded. Retry after: \${resetTime}\`);
        // Implement retry logic with backoff
        break;
        
      case 'API_KEY_INVALID':
        console.error('Invalid API key. Please check your credentials.');
        // Don't retry - fix credentials first
        break;
        
      case 'VALIDATION_ERROR':
        console.error('Request validation failed:', data.error.details);
        // Fix request parameters and retry
        break;
        
      case 'INTERNAL_ERROR':
        console.error(\`Server error. Request ID: \${error.requestId}\`);
        // Retry with exponential backoff
        break;
        
      default:
        console.error(\`API Error: \${error.message} (Code: \${error.code})\`);
    }
    
    throw error;
  }
  
  return data;
}`}
            </pre>
          </div>
        </div>
      </div>

      {/* Next Steps */}
      <div className="space-y-6 pt-8 border-t border-border/50">
        <h2 className="text-2xl font-bold font-display">Next Steps</h2>
        <div className="grid gap-4">
          <Link href="/docs/api/video" className="flex items-start gap-4 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors">
            <div>
              <h4 className="font-semibold font-display mb-1">Video Generation API</h4>
              <p className="text-sm text-muted-foreground">Start generating videos</p>
            </div>
          </Link>
          <Link href="/docs/api/webhooks" className="flex items-start gap-4 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors">
            <div>
              <h4 className="font-semibold font-display mb-1">Webhooks</h4>
              <p className="text-sm text-muted-foreground">Receive real-time job notifications</p>
            </div>
          </Link>
          <Link href="/docs/api/auth" className="flex items-start gap-4 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors">
            <div>
              <h4 className="font-semibold font-display mb-1">Authentication</h4>
              <p className="text-sm text-muted-foreground">Learn about API keys and JWT tokens</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
