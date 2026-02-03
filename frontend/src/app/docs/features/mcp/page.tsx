import React from 'react';
import Link from 'next/link';
import { Zap, CheckCircle2 } from '@/components/ui/icons';

export default function MCPIntegrationPage() {
  return (
    <div className="space-y-12">
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Zap className="w-10 h-10 text-primary" />
          <h1 className="text-4xl font-bold font-display tracking-tight">MCP Integration</h1>
        </div>
        <p className="text-lg text-muted-foreground leading-relaxed">
          Connect AI assistants like Claude Desktop directly to VideoAI using the Model Context Protocol (MCP).
        </p>
      </div>

      {/* What is MCP */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">What is MCP?</h2>
        <p className="text-muted-foreground leading-relaxed">
          The Model Context Protocol (MCP) is an open standard that enables AI assistants to call external tools and APIs. 
          With MCP, you can ask Claude to generate videos conversationally without writing any code.
        </p>
        
        <div className="rounded-lg border border-primary/50 bg-primary/5 p-6">
          <h3 className="font-semibold mb-3">Example Conversation</h3>
          <div className="space-y-3 text-sm">
            <div className="flex gap-3">
              <div className="font-semibold text-muted-foreground shrink-0">You:</div>
              <div>&quot;Generate a YouTube Short about the future of AI&quot;</div>
            </div>
            <div className="flex gap-3">
              <div className="font-semibold text-primary shrink-0">Claude:</div>
              <div>&quot;I&apos;ll create that video for you using VideoAI...&quot;<br />
              <span className="text-muted-foreground text-xs">[Uses MCP to call video generation API]</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Setup Instructions */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Setup Instructions</h2>
        
        {/* Step 1 */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
              1
            </div>
            <h3 className="text-xl font-bold font-display">Get Your API Key</h3>
          </div>
          <p className="text-muted-foreground pl-11">
            Create an API key with the <code className="px-2 py-0.5 rounded bg-muted text-sm font-mono">pipeline:execute</code> scope for full video generation access. You can create keys in your <Link href="/dashboard/keys" className="font-bold underline text-primary">API Keys dashboard</Link>.
          </p>
        </div>

        {/* Step 2 */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
              2
            </div>
            <h3 className="text-xl font-bold font-display">Configure Claude Desktop</h3>
          </div>
          <p className="text-muted-foreground pl-11">
            Add VideoAI to your Claude Desktop configuration file:
          </p>
          
          <div className="pl-11 space-y-3">
            <div className="text-sm font-medium">Config File Location</div>
            <div className="rounded-lg border border-border bg-card p-3 md:p-4 space-y-2 text-sm overflow-x-auto">
              <div className="flex flex-col sm:flex-row sm:items-start gap-2">
                <span className="font-semibold w-full sm:w-24 shrink-0">macOS:</span>
                <code className="text-muted-foreground font-mono text-xs break-all">~/Library/Application Support/Claude/claude_desktop_config.json</code>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-start gap-2">
                <span className="font-semibold w-full sm:w-24 shrink-0">Windows:</span>
                <code className="text-muted-foreground font-mono text-xs break-all">%APPDATA%\\Claude\\claude_desktop_config.json</code>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-start gap-2">
                <span className="font-semibold w-full sm:w-24 shrink-0">Linux:</span>
                <code className="text-muted-foreground font-mono text-xs break-all">~/.config/Claude/claude_desktop_config.json</code>
              </div>
            </div>

            <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
              <div className="flex items-center gap-3 px-4 py-3 border-b border-border/50 bg-muted/50">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500/30" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/30" />
                  <div className="w-3 h-3 rounded-full bg-green-500/30" />
                </div>
                <span className="text-xs text-muted-foreground font-medium font-mono">claude_desktop_config.json</span>
              </div>
              <div className="p-4 font-mono text-sm">
                <pre className="text-foreground overflow-x-auto whitespace-pre-wrap">
{`{
  "mcpServers": {
    "video-automation": {
      "command": "pnpm",
      "args": [
        "--dir",
        "/ABSOLUTE/PATH/TO/PROJECT/backend",
        "run",
        "dev:mcp"
      ],
      "env": {
        "API_KEY": "your-api-key-here"
      }
    }
  }
}`}
                </pre>
              </div>
            </div>
            
            <div className="pl-11 mt-4">
              <div className="rounded-lg border border-warning/50 bg-warning/5 p-4">
                <h4 className="font-bold text-warning mb-2 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  Update the Project Path
                </h4>
                <p className="text-sm text-muted-foreground mb-2">
                  Replace <code className="px-2 py-0.5 bg-muted rounded text-xs">/ABSOLUTE/PATH/TO/PROJECT/</code> with the full path to your backend folder:
                </p>
                <ul className="space-y-1.5 text-sm text-muted-foreground">
                  <li className="flex gap-2"><span className="text-primary">•</span> <strong>macOS/Linux:</strong> <code className="px-1.5 py-0.5 bg-muted rounded text-xs">/Users/yourname/projects/automation-video/backend</code></li>
                  <li className="flex gap-2"><span className="text-primary">•</span> <strong>Windows:</strong> <code className="px-1.5 py-0.5 bg-muted rounded text-xs">C:\Users\yourname\projects\automation-video\backend</code></li>
                </ul>
              </div>
            </div>
            
            <div className="pl-11 mt-4">
              <div className="rounded-lg border border-info/50 bg-info/5 p-4">
                <h4 className="font-bold text-info mb-2 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  How It Works
                </h4>
                <ul className="space-y-1.5 text-sm text-muted-foreground">
                  <li className="flex gap-2"><span className="text-primary">•</span> Claude Desktop runs <code className="px-1.5 py-0.5 bg-muted rounded text-xs">pnpm run dev:mcp</code> in your backend folder</li>
                  <li className="flex gap-2"><span className="text-primary">•</span> The MCP server communicates via stdio (standard input/output)</li>
                  <li className="flex gap-2"><span className="text-primary">•</span> Your API key authenticates requests to the VideoAI API</li>
                  <li className="flex gap-2"><span className="text-primary">•</span> Tools become available automatically in Claude conversations</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Step 3 */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
              3
            </div>
            <h3 className="text-xl font-bold font-display">Restart Claude Desktop</h3>
          </div>
          <p className="text-muted-foreground pl-11">
            Close and reopen Claude Desktop for the changes to take effect.
          </p>
        </div>

        {/* Step 4 */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
              4
            </div>
            <h3 className="text-xl font-bold font-display">Start Using MCP</h3>
          </div>
          <p className="text-muted-foreground pl-11">
            Ask Claude to generate videos conversationally. The MCP tools will be available automatically.
          </p>
        </div>
      </div>

      {/* Available Tools */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Available MCP Tools</h2>
        
        <div className="rounded-lg border border-border overflow-x-auto">
          <table className="w-full text-sm min-w-[600px] md:min-w-0">
            <thead className="bg-muted/50 border-b border-border">
              <tr>
                <th className="text-left py-3 px-3 md:px-4 font-semibold">Tool</th>
                <th className="text-left py-3 px-3 md:px-4 font-semibold">Description</th>
                <th className="text-left py-3 px-3 md:px-4 font-semibold hidden md:table-cell">Required Scope</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              <tr>
                <td className="py-3 px-3 md:px-4 font-mono text-xs">authenticate</td>
                <td className="py-3 px-3 md:px-4 text-muted-foreground text-xs md:text-sm">Authenticate with API key</td>
                <td className="py-3 px-3 md:px-4 text-muted-foreground hidden md:table-cell"><code className="text-xs">*</code></td>
              </tr>
              <tr>
                <td className="py-3 px-3 md:px-4 font-mono text-xs">generate_video</td>
                <td className="py-3 px-3 md:px-4 text-muted-foreground text-xs md:text-sm">Full video generation pipeline</td>
                <td className="py-3 px-3 md:px-4 text-muted-foreground hidden md:table-cell"><code className="text-xs">pipeline:execute</code></td>
              </tr>
              <tr>
                <td className="py-3 px-3 md:px-4 font-mono text-xs">generate_script</td>
                <td className="py-3 px-3 md:px-4 text-muted-foreground text-xs md:text-sm">AI script generation only</td>
                <td className="py-3 px-3 md:px-4 text-muted-foreground hidden md:table-cell"><code className="text-xs">script:generate</code></td>
              </tr>
              <tr>
                <td className="py-3 px-3 md:px-4 font-mono text-xs">generate_audio</td>
                <td className="py-3 px-3 md:px-4 text-muted-foreground text-xs md:text-sm">Text-to-speech audio</td>
                <td className="py-3 px-3 md:px-4 text-muted-foreground hidden md:table-cell"><code className="text-xs">audio:generate</code></td>
              </tr>
              <tr>
                <td className="py-3 px-3 md:px-4 font-mono text-xs">generate_ai_image</td>
                <td className="py-3 px-3 md:px-4 text-muted-foreground text-xs md:text-sm">AI image generation</td>
                <td className="py-3 px-3 md:px-4 text-muted-foreground hidden md:table-cell"><code className="text-xs">media:generate</code></td>
              </tr>
              <tr>
                <td className="py-3 px-3 md:px-4 font-mono text-xs">fetch_stock_video</td>
                <td className="py-3 px-3 md:px-4 text-muted-foreground text-xs md:text-sm">Download Pexels stock video</td>
                <td className="py-3 px-3 md:px-4 text-muted-foreground hidden md:table-cell"><code className="text-xs">media:fetch</code></td>
              </tr>
              <tr>
                <td className="py-3 px-3 md:px-4 font-mono text-xs">search_stock_videos</td>
                <td className="py-3 px-3 md:px-4 text-muted-foreground text-xs md:text-sm">Search Pexels (no download)</td>
                <td className="py-3 px-3 md:px-4 text-muted-foreground hidden md:table-cell"><code className="text-xs">media:fetch</code></td>
              </tr>
              <tr>
                <td className="py-3 px-3 md:px-4 font-mono text-xs">test_apis</td>
                <td className="py-3 px-3 md:px-4 text-muted-foreground text-xs md:text-sm">Test API connections status</td>
                <td className="py-3 px-3 md:px-4 text-muted-foreground hidden md:table-cell"><code className="text-xs">*</code></td>
              </tr>
              <tr>
                <td className="py-3 px-3 md:px-4 font-mono text-xs">list_tts_voices</td>
                <td className="py-3 px-3 md:px-4 text-muted-foreground text-xs md:text-sm">Available TTS voices</td>
                <td className="py-3 px-3 md:px-4 text-muted-foreground hidden md:table-cell"><code className="text-xs">audio:generate</code></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Example Prompts */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Example Prompts</h2>
        
        <div className="grid gap-4">
          <div className="rounded-lg border border-border bg-card p-4">
            <div className="text-sm font-semibold mb-2">Simple Video Generation</div>
            <p className="text-sm text-muted-foreground italic mb-3">
              &quot;Generate a YouTube Short about 5 facts about Mars&quot;
            </p>
            <div className="text-xs text-muted-foreground bg-muted/30 p-2 rounded">
              Claude will call: <code className="text-primary">generate_video</code>
            </div>
          </div>
          
          <div className="rounded-lg border border-border bg-card p-4">
            <div className="text-sm font-semibold mb-2">With Custom Options</div>
            <p className="text-sm text-muted-foreground italic mb-3">
              &quot;Create a video about AI in healthcare with a female voice and karaoke-style captions&quot;
            </p>
            <div className="text-xs text-muted-foreground bg-muted/30 p-2 rounded">
              Claude will call: <code className="text-primary">generate_video</code> with voice and caption options
            </div>
          </div>
          
          <div className="rounded-lg border border-border bg-card p-4">
            <div className="text-sm font-semibold mb-2">Script Only</div>
            <p className="text-sm text-muted-foreground italic mb-3">
              &quot;Write me a video script about quantum computing&quot;
            </p>
            <div className="text-xs text-muted-foreground bg-muted/30 p-2 rounded">
              Claude will call: <code className="text-primary">generate_script</code>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-4">
            <div className="text-sm font-semibold mb-2">Multi-Step Workflow</div>
            <p className="text-sm text-muted-foreground italic mb-3">
              &quot;First list available voices, then generate audio saying &#39;Hello World&#39; in a British accent&quot;
            </p>
            <div className="text-xs text-muted-foreground bg-muted/30 p-2 rounded">
              Claude will call: <code className="text-primary">list_tts_voices</code> → <code className="text-primary">generate_audio</code>
            </div>
          </div>
        </div>
      </div>

      {/* Advanced Usage */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Advanced Usage</h2>
        
        <div className="space-y-4">
          <h3 className="text-lg font-bold">Batch Video Generation</h3>
          <p className="text-muted-foreground">
            Generate multiple videos in one conversation by providing a list of topics:
          </p>
          <div className="rounded-lg border border-border bg-card p-4">
            <p className="text-sm text-muted-foreground italic mb-3">
              &quot;Generate 3 YouTube Shorts about: 1) AI in medicine, 2) Future of electric cars, 3) Space exploration milestones&quot;
            </p>
            <div className="text-xs text-muted-foreground bg-muted/30 p-2 rounded">
              Claude will orchestrate 3 separate <code className="text-primary">generate_video</code> calls
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-lg font-bold">Research-Enhanced Videos</h3>
          <p className="text-muted-foreground">
            Combine MCP with Claude&apos;s web research to create data-driven content:
          </p>
          <div className="rounded-lg border border-border bg-card p-4">
            <p className="text-sm text-muted-foreground italic mb-3">
              &quot;Research the latest AI breakthroughs in 2026 and create a video summarizing the top 5&quot;
            </p>
            <div className="text-xs text-muted-foreground bg-muted/30 p-2 rounded">
              Claude will: Research web → Synthesize findings → Call <code className="text-primary">generate_video</code>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-lg font-bold">Custom Asset Integration</h3>
          <p className="text-muted-foreground">
            Search and select specific media before generating videos:
          </p>
          <div className="rounded-lg border border-border bg-card p-4">
            <p className="text-sm text-muted-foreground italic mb-3">
              &quot;Search for ocean videos, then generate a video about marine life using the best clip&quot;
            </p>
            <div className="text-xs text-muted-foreground bg-muted/30 p-2 rounded">
              Claude will: <code className="text-primary">search_stock_videos</code> → Review results → <code className="text-primary">fetch_stock_video</code> → <code className="text-primary">generate_video</code>
            </div>
          </div>
        </div>
      </div>

      {/* Troubleshooting */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Troubleshooting</h2>
        
        <div className="space-y-4">
          <div className="rounded-lg border border-warning/50 bg-warning/5 p-4">
            <h3 className="font-bold text-warning mb-2 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              MCP Tools Not Appearing in Claude
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex gap-2"><span className="text-primary">•</span> Verify config file path is correct for your operating system</li>
              <li className="flex gap-2"><span className="text-primary">•</span> Check JSON syntax (no trailing commas, proper quotes)</li>
              <li className="flex gap-2"><span className="text-primary">•</span> Ensure absolute path to dist/mcp/index.js is correct</li>
              <li className="flex gap-2"><span className="text-primary">•</span> Completely restart Claude Desktop (quit, not just close window)</li>
              <li className="flex gap-2"><span className="text-primary">•</span> Check Claude Desktop logs for errors</li>
            </ul>
          </div>

          <div className="rounded-lg border border-warning/50 bg-warning/5 p-4">
            <h3 className="font-bold text-warning mb-2 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Authentication Failures
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex gap-2"><span className="text-primary">•</span> Verify API key is active in your dashboard</li>
              <li className="flex gap-2"><span className="text-primary">•</span> Check key has required scopes (pipeline:execute for video generation)</li>
              <li className="flex gap-2"><span className="text-primary">•</span> Ensure no extra spaces or line breaks in API_KEY value</li>
              <li className="flex gap-2"><span className="text-primary">•</span> Try regenerating a new API key</li>
            </ul>
          </div>

          <div className="rounded-lg border border-warning/50 bg-warning/5 p-4">
            <h3 className="font-bold text-warning mb-2 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Video Generation Fails
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex gap-2"><span className="text-primary">•</span> Ensure backend server is running (check port 3000)</li>
              <li className="flex gap-2"><span className="text-primary">•</span> Verify API_BASE_URL matches your backend URL</li>
              <li className="flex gap-2"><span className="text-primary">•</span> Check backend logs in <code>backend/output/combined.log</code></li>
              <li className="flex gap-2"><span className="text-primary">•</span> Test API directly using curl or MCP Playground</li>
              <li className="flex gap-2"><span className="text-primary">•</span> Verify all environment variables are set (PERPLEXITY_API_KEY, etc.)</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Benefits */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-display">Benefits of MCP Integration</h2>
        <div className="grid gap-4">
          <div className="flex items-start gap-3 p-4 rounded-lg border border-border bg-card">
            <CheckCircle2 className="w-5 h-5 text-success shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold mb-1">No Code Required</h4>
              <p className="text-sm text-muted-foreground">Generate videos using natural language conversations</p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-4 rounded-lg border border-border bg-card">
            <CheckCircle2 className="w-5 h-5 text-success shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold mb-1">Intelligent Defaults</h4>
              <p className="text-sm text-muted-foreground">Claude interprets your intent and sets appropriate parameters</p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-4 rounded-lg border border-border bg-card">
            <CheckCircle2 className="w-5 h-5 text-success shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold mb-1">Batch Operations</h4>
              <p className="text-sm text-muted-foreground">Generate multiple videos in one conversation</p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-4 rounded-lg border border-border bg-card">
            <CheckCircle2 className="w-5 h-5 text-success shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold mb-1">Workflow Automation</h4>
              <p className="text-sm text-muted-foreground">Combine video generation with other MCP tools</p>
            </div>
          </div>
        </div>
      </div>

      {/* Next Steps */}
      <div className="space-y-6 pt-8 border-t border-border/50">
        <h2 className="text-2xl font-bold font-display">Next Steps</h2>
        <div className="grid gap-4">
          <Link href="/dashboard/mcp-playground" className="flex items-start gap-4 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors">
            <div>
              <h4 className="font-semibold font-display mb-1">MCP Playground</h4>
              <p className="text-sm text-muted-foreground">Test MCP tools interactively in your browser</p>
            </div>
          </Link>
          <Link href="/docs/api/auth" className="flex items-start gap-4 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors">
            <div>
              <h4 className="font-semibold font-display mb-1">Get Your API Key</h4>
              <p className="text-sm text-muted-foreground">Create credentials for MCP access</p>
            </div>
          </Link>
          <Link href="/docs/api/video" className="flex items-start gap-4 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors">
            <div>
              <h4 className="font-semibold font-display mb-1">API Reference</h4>
              <p className="text-sm text-muted-foreground">Learn about available parameters and options</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
