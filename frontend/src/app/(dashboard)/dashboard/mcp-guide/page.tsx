'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  BookOpen,
  Copy,
  Check,
  Terminal,
  Zap,
  Key,
  Settings,
  MessageSquare,
  Monitor,
  Apple,
  Laptop,
  ArrowRight,
  ShieldCheck,
  ShieldAlert,
  ChevronRight,
  Code2,
  ExternalLink,
  CheckCircle2,
  ArrowLeft,
  AlertCircle,
} from '@/components/ui/icons';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  Button,
  Badge,
  Alert,
} from '@/components/ui';
import Link from 'next/link';
import { keysApi, ApiError } from '@/lib/api-client';
import { copyToClipboard, cn } from '@/lib/utils';
import type { ApiKey } from '@/types/api';

const MCP_TOOLS = [
  {
    name: 'authenticate',
    description: 'Authenticate with API key for access control',
    scopes: ['*'],
    example: { apiKey: 'your-api-key-here' },
  },
  {
    name: 'generate_video',
    description: 'Full video generation pipeline',
    scopes: ['pipeline:execute'],
    example: { topic: '5 amazing facts about quantum computing', uploadToYouTube: false },
  },
  {
    name: 'generate_script',
    description: 'Generate script only',
    scopes: ['script:generate'],
    example: { topic: 'How electric cars work' },
  },
  {
    name: 'generate_audio',
    description: 'Text-to-speech audio',
    scopes: ['audio:generate'],
    example: { text: 'Welcome to this amazing video!', voice: 'en-US-Neural2-J' },
  },
  {
    name: 'generate_ai_image',
    description: 'AI image generation via Pollinations',
    scopes: ['media:generate'],
    example: { prompt: 'Futuristic city at sunset', width: 1080, height: 1920 },
  },
  {
    name: 'fetch_stock_video',
    description: 'Download stock video from Pexels',
    scopes: ['media:fetch'],
    example: { query: 'ocean waves', orientation: 'portrait' },
  },
  {
    name: 'search_stock_videos',
    description: 'Search Pexels without downloading',
    scopes: ['media:fetch'],
    example: { query: 'mountain landscape', per_page: 5 },
  },
  {
    name: 'test_apis',
    description: 'Test all API connections and status',
    scopes: ['*'],
    example: {},
  },
  {
    name: 'list_tts_voices',
    description: 'List available TTS voices',
    scopes: ['audio:generate'],
    example: {},
  },
];

export default function MCPGuidePage() {
  const router = useRouter();
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [selectedKey, setSelectedKey] = useState<ApiKey | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  useEffect(() => {
    const fetchKeys = async () => {
      try {
        const data = (await keysApi.list()) as { keys: ApiKey[] };
        const activeKeys = data.keys.filter((k) => k.is_active);
        setApiKeys(activeKeys);
        if (activeKeys.length > 0) setSelectedKey(activeKeys[0]);
      } catch (err) {
        if (err instanceof ApiError) setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchKeys();
  }, []);

  const handleCopy = async (text: string, section: string) => {
    await copyToClipboard(text);
    setCopiedSection(section);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  const generateConfig = (platform: 'claude' | 'general') => {
    const keyPlaceholder = selectedKey?.key_preview || 'your-api-key-here';
    const apiBaseUrl = typeof window !== 'undefined' ? window.location.origin + '/api/v1' : 'https://your-domain.com/api/v1';
    
    if (platform === 'claude') {
      return JSON.stringify({
        mcpServers: {
          'video-automation': {
            command: 'pnpm',
            args: ['--dir', '/ABSOLUTE/PATH/TO/PROJECT/backend', 'run', 'dev:mcp'],
            env: { 
              API_KEY: keyPlaceholder,
              API_BASE_URL: apiBaseUrl
            },
          },
        },
      }, null, 2);
    }
    return JSON.stringify({
      name: 'video-automation',
      transport: { type: 'stdio', command: 'pnpm', args: ['--dir', '/path/to/backend', 'run', 'dev:mcp'] },
      authentication: { type: 'api_key', key: keyPlaceholder },
    }, null, 2);
  };

  if (isLoading) return <LoadingState message="Decoding Protocol Documentation" />;

  return (
    <div className="max-w-7xl mx-auto space-y-10 animate-fade-in pb-12 px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pt-6">
        <div className="flex items-start gap-4">
          <Button 
            variant="outline" 
            size="icon" 
            onClick={() => router.back()} 
            className="rounded-xl h-12 w-12 border-2 flex-shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-foreground font-display flex items-center gap-3 flex-wrap">
              <Zap className="w-8 h-8 sm:w-10 sm:h-10 text-primary" />
              MCP Protocol
            </h1>
            <p className="mt-2 text-sm sm:text-base text-muted-foreground font-medium max-w-2xl">Connect AI assistants directly to the video pipeline using the Model Context Protocol.</p>
          </div>
        </div>
        <a href="https://modelcontextprotocol.io" target="_blank" rel="noopener noreferrer">
          <Button variant="outline" className="rounded-full border-2 font-bold w-full sm:w-auto" rightIcon={<ExternalLink className="w-4 h-4" />}>
            Official Spec
          </Button>
        </a>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
        <div className="lg:col-span-8 space-y-8">
           {/* Concept Card */}
           <Card className="border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-primary/10 shadow-xl shadow-primary/5 overflow-hidden">
              <CardContent className="pt-6 sm:pt-8 space-y-6">
                 <div className="flex items-start sm:items-center gap-4 flex-col sm:flex-row">
                    <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/30 flex-shrink-0">
                       <MessageSquare className="w-7 h-7 text-white" />
                    </div>
                    <div>
                       <h2 className="text-xl sm:text-2xl font-black font-display text-foreground leading-tight">Conversation to Production</h2>
                       <p className="text-sm text-muted-foreground font-medium mt-1">AI agents can research, script, and render videos autonomously via MCP.</p>
                    </div>
                 </div>
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 bg-background/80 backdrop-blur-sm rounded-2xl border border-primary/20">
                       <p className="text-xs font-black uppercase tracking-widest text-primary mb-3">Capabilities</p>
                       <ul className="space-y-2 text-xs font-bold text-foreground/80">
                          <li className="flex gap-2 items-center"><CheckCircle2 className="w-3.5 h-3.5 text-primary flex-shrink-0" /> Tool Call Orchestration</li>
                          <li className="flex gap-2 items-center"><CheckCircle2 className="w-3.5 h-3.5 text-primary flex-shrink-0" /> Multi-Step Rendering</li>
                          <li className="flex gap-2 items-center"><CheckCircle2 className="w-3.5 h-3.5 text-primary flex-shrink-0" /> Local Development</li>
                       </ul>
                    </div>
                    <div className="p-4 bg-background/80 backdrop-blur-sm rounded-2xl border border-primary/20">
                       <p className="text-xs font-black uppercase tracking-widest text-primary mb-3">Requirements</p>
                       <ul className="space-y-2 text-xs font-bold text-foreground/80">
                          <li className="flex gap-2 items-center"><CheckCircle2 className="w-3.5 h-3.5 text-primary flex-shrink-0" /> Active API Key</li>
                          <li className="flex gap-2 items-center"><CheckCircle2 className="w-3.5 h-3.5 text-primary flex-shrink-0" /> Backend Project Access</li>
                          <li className="flex gap-2 items-center"><CheckCircle2 className="w-3.5 h-3.5 text-primary flex-shrink-0" /> Claude Desktop App</li>
                       </ul>
                    </div>
                 </div>
              </CardContent>
           </Card>

           {/* Setup Steps */}
           <div className="space-y-6">
              <StepHeader num="1" title="Select Authentication Token" />
              {apiKeys.length > 0 ? (
                 <div className="flex flex-wrap gap-3">
                    {apiKeys.map((key) => (
                       <button 
                          key={key.id} 
                          onClick={() => setSelectedKey(key)}
                          className={cn(
                             "px-6 py-4 rounded-2xl border-2 transition-all font-display font-bold text-left min-w-[160px]",
                             selectedKey?.id === key.id ? "border-primary bg-primary/5 text-primary" : "border-border hover:border-primary/20 bg-background text-muted-foreground"
                          )}
                       >
                          <div className="flex items-center justify-between mb-1">
                             <Key className="w-4 h-4" />
                             {selectedKey?.id === key.id && <Check className="w-4 h-4 animate-fade-in" />}
                          </div>
                          <span className="text-sm">{key.name}</span>
                       </button>
                    ))}
                 </div>
              ) : (
                 <Alert variant="warning" className="rounded-2xl">
                    No active tokens. <Link href="/dashboard/keys" className="font-bold underline">Generate a key</Link> to continue.
                 </Alert>
              )}

              <StepHeader num="2" title="Assistant Configuration" />
              
              <Alert variant="info" title="Setup Required: Project Path" className="rounded-2xl border-2">
                <div className="space-y-3">
                  <p>Replace <code className="px-2 py-0.5 bg-muted rounded text-xs font-mono">/ABSOLUTE/PATH/TO/PROJECT/</code> with the full path to where you have this project:</p>
                  <div className="space-y-2 text-xs">
                    <div>
                      <strong className="text-foreground">macOS/Linux example:</strong>
                      <code className="block mt-1 px-2 py-1.5 bg-muted rounded font-mono text-[10px] break-all">/Users/yourname/projects/automation-video/backend</code>
                    </div>
                    <div>
                      <strong className="text-foreground">Windows example:</strong>
                      <code className="block mt-1 px-2 py-1.5 bg-muted rounded font-mono text-[10px] break-all">C:\Users\yourname\projects\automation-video\backend</code>
                    </div>
                  </div>
                </div>
              </Alert>

              <Card className="border-2 border-border overflow-hidden">
                 <CardHeader className="bg-muted/30 border-b border-border flex flex-row items-center justify-between p-4">
                    <div className="flex items-center gap-3">
                       <div className="w-8 h-8 rounded-xl bg-background border border-border flex items-center justify-center">
                          <Code2 className="w-4 h-4 text-foreground" />
                       </div>
                       <CardTitle className="text-base">claude_desktop_config.json</CardTitle>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => handleCopy(generateConfig('claude'), 'claude')} className="h-8 rounded-xl font-bold text-[10px] uppercase">
                       {copiedSection === 'claude' ? 'Copied' : 'Copy Block'}
                    </Button>
                 </CardHeader>
                 <CardContent className="p-0">
                    <pre className="p-6 bg-muted/50 text-foreground font-mono text-xs overflow-x-auto selection:bg-primary selection:text-white">
                       <code className="text-foreground">{generateConfig('claude')}</code>
                    </pre>
                 </CardContent>
              </Card>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
                 <ConfigPath icon={Apple} label="macOS" path="~/Library/Application Support/Claude/claude_desktop_config.json" />
                 <ConfigPath icon={Monitor} label="Windows" path="%APPDATA%\Claude\claude_desktop_config.json" />
                 <ConfigPath icon={Laptop} label="Linux" path="~/.config/Claude/claude_desktop_config.json" />
              </div>

              <StepHeader num="3" title="Start the Backend" />
              <Alert variant="warning" title="Backend Must Be Running" className="rounded-2xl border-2">
                <div className="space-y-3">
                  <p>The MCP server communicates with Claude via stdio. Before using it, ensure the backend services are available:</p>
                  <div className="space-y-2">
                    <div>
                      <p className="text-xs font-bold text-foreground mb-1">Install dependencies (first time only):</p>
                      <pre className="p-3 bg-muted rounded-lg text-xs font-mono overflow-x-auto">
cd backend{'\n'}pnpm install
                      </pre>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-foreground mb-1">Build the project (when code changes):</p>
                      <pre className="p-3 bg-muted rounded-lg text-xs font-mono overflow-x-auto">
pnpm build
                      </pre>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Note: The MCP server (<code className="px-1 py-0.5 bg-background rounded">pnpm run dev:mcp</code>) will be started automatically by Claude Desktop.
                  </p>
                </div>
              </Alert>

              <StepHeader num="4" title="Restart Claude Desktop" />
              <Alert variant="success" title="Complete the Setup" className="rounded-2xl border-2">
                Close and reopen Claude Desktop for the MCP server to connect. The video generation tools will appear automatically in your conversations.
              </Alert>
           </div>
        </div>

        {/* Tools Sidebar */}
        <div className="lg:col-span-4 space-y-6 lg:space-y-8">
           <Card className="border-2 border-border lg:sticky lg:top-24">
              <CardHeader className="bg-muted/30 border-b border-border p-4">
                 <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                    <Terminal className="w-5 h-5 text-primary" />
                    Protocol Tools
                 </CardTitle>
                 <p className="text-xs text-muted-foreground mt-1">9 tools available</p>
              </CardHeader>
              <CardContent className="p-0">
                 <div className="divide-y divide-border max-h-[600px] lg:max-h-[700px] overflow-y-auto">
                    {MCP_TOOLS.map((tool) => (
                       <div key={tool.name} className="p-4 sm:p-6 hover:bg-muted/30 transition-colors group">
                          <div className="flex items-center justify-between mb-2">
                             <code className="text-xs font-black text-primary uppercase tracking-widest break-all">{tool.name}</code>
                             <Badge variant="outline" className="text-[9px] font-bold ml-2 flex-shrink-0">STABLE</Badge>
                          </div>
                          <p className="text-xs text-muted-foreground font-medium mb-4">{tool.description}</p>
                          <div className="relative">
                             <pre className="p-3 bg-muted rounded-xl text-[10px] font-mono text-foreground/70 overflow-x-auto">
                                {JSON.stringify(tool.example, null, 2)}
                             </pre>
                             <button 
                                onClick={() => handleCopy(JSON.stringify(tool.example, null, 2), tool.name)} 
                                className="absolute top-2 right-2 p-1.5 rounded-xl bg-background border border-border opacity-0 group-hover:opacity-100 transition-opacity hover:text-primary"
                                aria-label="Copy example"
                             >
                                {copiedSection === tool.name ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                             </button>
                          </div>
                       </div>
                    ))}
                 </div>
              </CardContent>
           </Card>
        </div>
      </div>

      {/* Troubleshooting Section */}
      <div className="mt-16 space-y-8">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-warning/10 flex items-center justify-center">
            <ShieldAlert className="w-5 h-5 text-warning" />
          </div>
          <h2 className="text-3xl font-black font-display text-foreground">Troubleshooting</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="border-2 border-border overflow-hidden">
            <CardHeader className="bg-muted/30 border-b border-border">
              <CardTitle className="text-base flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-destructive" />
                Tools Not Appearing
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-3">
              <div className="text-sm space-y-2">
                <p className="font-bold text-foreground">Solutions:</p>
                <ul className="space-y-1.5 text-muted-foreground text-xs">
                  <li className="flex gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-primary flex-shrink-0 mt-0.5" /> Verify config path is correct for your OS</li>
                  <li className="flex gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-primary flex-shrink-0 mt-0.5" /> Check JSON syntax is valid (no trailing commas)</li>
                  <li className="flex gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-primary flex-shrink-0 mt-0.5" /> Restart Claude Desktop completely</li>
                  <li className="flex gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-primary flex-shrink-0 mt-0.5" /> Verify backend MCP server is built (npm run build)</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-border overflow-hidden">
            <CardHeader className="bg-muted/30 border-b border-border">
              <CardTitle className="text-base flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-destructive" />
                Authentication Failures
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-3">
              <div className="text-sm space-y-2">
                <p className="font-bold text-foreground">Solutions:</p>
                <ul className="space-y-1.5 text-muted-foreground text-xs">
                  <li className="flex gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-primary flex-shrink-0 mt-0.5" /> Verify API key is active in dashboard</li>
                  <li className="flex gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-primary flex-shrink-0 mt-0.5" /> Check key has required scopes (pipeline, script, etc.)</li>
                  <li className="flex gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-primary flex-shrink-0 mt-0.5" /> Ensure API_KEY env var is set correctly</li>
                  <li className="flex gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-primary flex-shrink-0 mt-0.5" /> Try regenerating the API key</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-border overflow-hidden">
            <CardHeader className="bg-muted/30 border-b border-border">
              <CardTitle className="text-base flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-destructive" />
                Tool Execution Errors
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-3">
              <div className="text-sm space-y-2">
                <p className="font-bold text-foreground">Solutions:</p>
                <ul className="space-y-1.5 text-muted-foreground text-xs">
                  <li className="flex gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-primary flex-shrink-0 mt-0.5" /> Check backend server is running</li>
                  <li className="flex gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-primary flex-shrink-0 mt-0.5" /> Verify API_BASE_URL points to correct endpoint</li>
                  <li className="flex gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-primary flex-shrink-0 mt-0.5" /> Review logs in backend/output/combined.log</li>
                  <li className="flex gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-primary flex-shrink-0 mt-0.5" /> Test API directly with curl or Postman</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-border overflow-hidden">
            <CardHeader className="bg-muted/30 border-b border-border">
              <CardTitle className="text-base flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-destructive" />
                Path Issues
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-3">
              <div className="text-sm space-y-2">
                <p className="font-bold text-foreground">Solutions:</p>
                <ul className="space-y-1.5 text-muted-foreground text-xs">
                  <li className="flex gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-primary flex-shrink-0 mt-0.5" /> Use absolute path to dist/mcp/index.js</li>
                  <li className="flex gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-primary flex-shrink-0 mt-0.5" /> Verify file exists at specified location</li>
                  <li className="flex gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-primary flex-shrink-0 mt-0.5" /> Check file has execute permissions</li>
                  <li className="flex gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-primary flex-shrink-0 mt-0.5" /> Escape spaces in paths with quotes</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Security Best Practices */}
      <div className="mt-16 space-y-8">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-primary" />
          </div>
          <h2 className="text-3xl font-black font-display text-foreground">Security Best Practices</h2>
        </div>

        <div className="grid grid-cols-1 gap-6">
          <Card className="border-2 border-primary/20 bg-primary/5">
            <CardContent className="pt-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-lg bg-primary flex items-center justify-center">
                      <Key className="w-3 h-3 text-white" />
                    </div>
                    <h3 className="font-black text-foreground">API Key Management</h3>
                  </div>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex gap-2"><ChevronRight className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" /> Use separate keys for development and production</li>
                    <li className="flex gap-2"><ChevronRight className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" /> Grant minimum required scopes only</li>
                    <li className="flex gap-2"><ChevronRight className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" /> Rotate keys regularly (every 90 days)</li>
                    <li className="flex gap-2"><ChevronRight className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" /> Never commit keys to version control</li>
                  </ul>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-lg bg-primary flex items-center justify-center">
                      <Settings className="w-3 h-3 text-white" />
                    </div>
                    <h3 className="font-black text-foreground">Configuration Security</h3>
                  </div>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex gap-2"><ChevronRight className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" /> Store config file with restricted permissions (chmod 600)</li>
                    <li className="flex gap-2"><ChevronRight className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" /> Use environment variables instead of hardcoded keys</li>
                    <li className="flex gap-2"><ChevronRight className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" /> Review config backups for exposed secrets</li>
                    <li className="flex gap-2"><ChevronRight className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" /> Encrypt config files if sharing across machines</li>
                  </ul>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-lg bg-primary flex items-center justify-center">
                      <Monitor className="w-3 h-3 text-white" />
                    </div>
                    <h3 className="font-black text-foreground">Access Monitoring</h3>
                  </div>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex gap-2"><ChevronRight className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" /> Monitor API usage in dashboard regularly</li>
                    <li className="flex gap-2"><ChevronRight className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" /> Check for suspicious activity or unusual patterns</li>
                    <li className="flex gap-2"><ChevronRight className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" /> Set up rate limits appropriate to your usage</li>
                    <li className="flex gap-2"><ChevronRight className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" /> Revoke compromised keys immediately</li>
                  </ul>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-lg bg-primary flex items-center justify-center">
                      <ShieldAlert className="w-3 h-3 text-white" />
                    </div>
                    <h3 className="font-black text-foreground">Network Security</h3>
                  </div>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex gap-2"><ChevronRight className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" /> Use HTTPS endpoints only (no HTTP)</li>
                    <li className="flex gap-2"><ChevronRight className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" /> Run MCP server on trusted networks only</li>
                    <li className="flex gap-2"><ChevronRight className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" /> Consider VPN for remote access scenarios</li>
                    <li className="flex gap-2"><ChevronRight className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" /> Keep backend dependencies updated for security patches</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          <Alert variant="warning" className="rounded-2xl border-2">
            <div className="flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-warning flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-warning mb-2">Important Security Notice</p>
                <p className="text-sm text-muted-foreground">
                  The MCP protocol runs with the same permissions as Claude Desktop. Be cautious when granting video generation access,
                  as it can consume significant API resources. Always use scoped API keys with rate limits to prevent abuse.
                </p>
              </div>
            </div>
          </Alert>
        </div>
      </div>

      {/* Next Steps */}
      <div className="mt-16 space-y-6">
        <h2 className="text-2xl font-black font-display text-foreground flex items-center gap-3">
          <ArrowRight className="w-6 h-6 text-primary" />
          Next Steps
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link href="/dashboard/mcp-playground">
            <Card className="border-2 border-border hover:border-primary/50 transition-all cursor-pointer group">
              <CardContent className="pt-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center group-hover:bg-primary group-hover:scale-110 transition-all">
                    <Terminal className="w-6 h-6 text-primary group-hover:text-white transition-colors" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-black text-foreground mb-1">Test in Playground</h3>
                    <p className="text-sm text-muted-foreground">Try MCP tools interactively before using in Claude</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/docs/features/mcp">
            <Card className="border-2 border-border hover:border-primary/50 transition-all cursor-pointer group">
              <CardContent className="pt-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center group-hover:bg-primary group-hover:scale-110 transition-all">
                    <BookOpen className="w-6 h-6 text-primary group-hover:text-white transition-colors" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-black text-foreground mb-1">Full Documentation</h3>
                    <p className="text-sm text-muted-foreground">Detailed MCP integration guide and examples</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>
      </div>
    </div>
  );
}

function StepHeader({ num, title }: { num: string, title: string }) {
   return (
      <div className="flex items-center gap-4 py-4">
         <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white font-black font-display shadow-lg shadow-primary/20">{num}</div>
         <h3 className="text-xl font-black font-display text-foreground">{title}</h3>
         <div className="flex-1 h-px bg-border" />
      </div>
   );
}

function ConfigPath({ icon: Icon, label, path }: { icon: any, label: string, path: string }) {
   return (
      <div className="p-4 bg-muted/30 border border-border rounded-2xl group hover:border-primary/20 transition-colors">
         <div className="flex items-center gap-2 mb-2">
            <Icon className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
            <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{label}</span>
         </div>
         <code className="text-[10px] text-foreground font-mono truncate block" title={path}>{path}</code>
      </div>
   );
}

function LoaderSpinner({ className }: { className?: string }) {
  return (
    <svg className={cn("animate-spin", className)} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
    </svg>
  );
}

function LoadingState({ message = 'Loading...', size = 'md' }: { message?: string; size?: 'sm' | 'md' | 'lg' }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 space-y-6">
      <div className="relative">
        <div className="absolute inset-0 bg-primary/20 blur-2xl rounded-full scale-150 animate-pulse" />
        <LoaderSpinner className={cn("relative z-10 text-primary", size === 'lg' ? 'w-12 h-12' : 'w-8 h-8')} />
      </div>
      <p className="text-muted-foreground font-bold uppercase tracking-widest text-[10px] animate-pulse">{message}</p>
    </div>
  );
}
