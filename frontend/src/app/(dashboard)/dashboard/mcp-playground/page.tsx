'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Zap,
  Play,
  Copy,
  Check,
  AlertCircle,
  CheckCircle2,
  Clock,
  ChevronRight,
  ArrowLeft,
  Terminal,
  FileText,
  Image as ImageIcon,
  Settings,
  Loader2,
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
  Input,
  Textarea,
  Select,
} from '@/components/ui';
import { mcpApi, getToolExampleArgs, getToolDocumentation, MCP_TOOL_CATEGORIES } from '@/lib/mcp-client';
import { ApiError } from '@/lib/api-client';
import { copyToClipboard, cn } from '@/lib/utils';
import type { McpTool, McpStatusResponse } from '@/types/mcp';

export default function MCPPlaygroundPage() {
  const router = useRouter();
  const [tools, setTools] = useState<McpTool[]>([]);
  const [status, setStatus] = useState<McpStatusResponse | null>(null);
  const [selectedTool, setSelectedTool] = useState<McpTool | null>(null);
  const [toolArgs, setToolArgs] = useState<Record<string, unknown>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isTesting, setIsTesting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<unknown>(null);
  const [executionTime, setExecutionTime] = useState<number | null>(null);
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [toolsData, statusData] = await Promise.all([
          mcpApi.listTools(),
          mcpApi.getStatus(),
        ]);
        setTools(toolsData.tools);
        setStatus(statusData);
        if (toolsData.tools.length > 0) {
          selectTool(toolsData.tools[0]);
        }
      } catch (err) {
        if (err instanceof ApiError) {
          setError(err.message);
        }
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const selectTool = (tool: McpTool) => {
    setSelectedTool(tool);
    setToolArgs(getToolExampleArgs(tool.name));
    setResult(null);
    setExecutionTime(null);
    setError(null);
  };

  const handleTestTool = async () => {
    if (!selectedTool) return;

    setIsTesting(true);
    setError(null);
    setResult(null);
    setExecutionTime(null);

    try {
      const response = await mcpApi.testTool(selectedTool.name, toolArgs);
      setResult(response.result);
      setExecutionTime(response.metadata.executionTime);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      }
    } finally {
      setIsTesting(false);
    }
  };

  const handleCopy = async (text: string, section: string) => {
    await copyToClipboard(text);
    setCopiedSection(section);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  const updateArg = (key: string, value: unknown) => {
    setToolArgs((prev) => ({ ...prev, [key]: value }));
  };

  const loadExample = () => {
    if (selectedTool) {
      setToolArgs(getToolExampleArgs(selectedTool.name));
    }
  };

  if (isLoading) {
    return <LoadingState message="Initializing MCP Playground" />;
  }

  const getCategoryIcon = (category: keyof typeof MCP_TOOL_CATEGORIES) => {
    const iconMap = {
      PIPELINE: Zap,
      CONTENT: FileText,
      MEDIA: ImageIcon,
      SYSTEM: Settings,
    };
    return iconMap[category];
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-fade-in pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="flex items-center gap-4">
          <Button 
            variant="outline" 
            size="icon" 
            onClick={() => router.back()} 
            className="rounded-xl h-12 w-12 border-2"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-4xl font-black tracking-tight text-foreground font-display flex items-center gap-3">
              <Terminal className="w-10 h-10 text-primary" />
              MCP Playground
            </h1>
            <p className="mt-2 text-muted-foreground font-medium max-w-2xl">
              Test MCP tools interactively and explore their capabilities
            </p>
          </div>
        </div>
        {status && (
          <Badge variant={status.allHealthy ? 'success' : 'warning'} className="text-sm font-bold px-4 py-2">
            {status.allHealthy ? '✓ All Services Healthy' : '⚠ Some Services Down'}
          </Badge>
        )}
      </div>

      {/* Status Overview */}
      {status && !status.allHealthy && (
        <Alert variant="warning" className="rounded-2xl">
          <AlertCircle className="w-4 h-4" />
          <div>
            <p className="font-semibold">Some services are unavailable</p>
            <div className="mt-2 grid grid-cols-2 md:grid-cols-3 gap-2 text-xs">
              {Object.entries(status.services).map(([service, healthy]) => (
                <div key={service} className={cn('flex items-center gap-2', healthy ? 'text-success' : 'text-destructive')}>
                  {healthy ? <CheckCircle2 className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
                  <span className="capitalize">{service}</span>
                </div>
              ))}
            </div>
          </div>
        </Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Tool Selector */}
        <div className="lg:col-span-4 space-y-6">
          {Object.entries(MCP_TOOL_CATEGORIES).map(([categoryKey, category]) => {
            const Icon = getCategoryIcon(categoryKey as keyof typeof MCP_TOOL_CATEGORIES);
            const categoryTools = tools.filter((t) => (category.tools as readonly string[]).includes(t.name));

            if (categoryTools.length === 0) return null;

            return (
              <Card key={categoryKey} className="border-2 border-border overflow-hidden">
                <CardHeader className="bg-muted/30 border-b border-border">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Icon className="w-5 h-5 text-primary" />
                    {category.name}
                  </CardTitle>
                  <CardDescription className="text-xs">{category.description}</CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="divide-y divide-border">
                    {categoryTools.map((tool) => (
                      <button
                        key={tool.name}
                        onClick={() => selectTool(tool)}
                        className={cn(
                          'w-full p-4 text-left transition-colors hover:bg-muted/50',
                          selectedTool?.name === tool.name && 'bg-primary/5 border-l-4 border-l-primary'
                        )}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <code className="text-xs font-bold text-foreground block truncate">{tool.name}</code>
                            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{tool.description}</p>
                          </div>
                          {selectedTool?.name === tool.name && (
                            <ChevronRight className="w-4 h-4 text-primary shrink-0" />
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Tool Testing Area */}
        <div className="lg:col-span-8 space-y-6">
          {selectedTool ? (
            <>
              {/* Tool Details */}
              <Card className="border-2 border-primary/20 bg-primary/5">
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <CardTitle className="text-2xl font-black font-display">{selectedTool.name}</CardTitle>
                      <CardDescription className="text-base mt-2">{selectedTool.description}</CardDescription>
                    </div>
                    <Button variant="outline" size="sm" onClick={loadExample} className="shrink-0">
                      Load Example
                    </Button>
                  </div>
                  {selectedTool.requiredScopes.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-4">
                      {selectedTool.requiredScopes.map((scope) => (
                        <Badge key={scope} variant="outline" className="text-xs">
                          {scope}
                        </Badge>
                      ))}
                    </div>
                  )}
                </CardHeader>
              </Card>

              {/* Documentation */}
              <Card className="border-2 border-border">
                <CardHeader className="bg-muted/30 border-b border-border">
                  <CardTitle className="text-base">Documentation</CardTitle>
                </CardHeader>
                <CardContent className="pt-6 space-y-4">
                  {(() => {
                    const docs = getToolDocumentation(selectedTool.name);
                    return (
                      <>
                        <div>
                          <h4 className="text-sm font-bold mb-2">Usage</h4>
                          <p className="text-sm text-muted-foreground">{docs.usage}</p>
                        </div>
                        {docs.examples.length > 0 && (
                          <div>
                            <h4 className="text-sm font-bold mb-2">Examples</h4>
                            <ul className="space-y-1">
                              {docs.examples.map((example, idx) => (
                                <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                                  <span className="text-primary">•</span>
                                  <span>{example}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </>
                    );
                  })()}
                </CardContent>
              </Card>

              {/* Input Form */}
              <Card className="border-2 border-border">
                <CardHeader className="bg-muted/30 border-b border-border">
                  <CardTitle className="text-base">Arguments</CardTitle>
                </CardHeader>
                <CardContent className="pt-6 space-y-4">
                  {Object.keys(selectedTool.inputSchema.properties).length > 0 ? (
                    Object.entries(selectedTool.inputSchema.properties).map(([key, schema]: [string, any]) => (
                      <div key={key} className="space-y-2">
                        <label className="text-sm font-semibold flex items-center gap-2">
                          {key}
                          {selectedTool.inputSchema.required.includes(key) && (
                            <Badge variant="error" className="text-[10px] px-1.5 py-0">REQUIRED</Badge>
                          )}
                        </label>
                        <p className="text-xs text-muted-foreground">{schema.description}</p>
                        {schema.enum ? (
                          <select
                            className="w-full px-3 py-2 border border-border rounded-xl bg-background text-foreground"
                            value={String(toolArgs[key] || '')}
                            onChange={(e) => updateArg(key, e.target.value)}
                          >
                            <option value="">Select...</option>
                            {schema.enum.map((option: string) => (
                              <option key={option} value={option}>{option}</option>
                            ))}
                          </select>
                        ) : schema.type === 'boolean' ? (
                          <select
                            className="w-full px-3 py-2 border border-border rounded-xl bg-background text-foreground"
                            value={String(toolArgs[key] || 'false')}
                            onChange={(e) => updateArg(key, e.target.value === 'true')}
                          >
                            <option value="false">false</option>
                            <option value="true">true</option>
                          </select>
                        ) : schema.type === 'number' ? (
                          <Input
                            type="number"
                            value={String(toolArgs[key] || '')}
                            onChange={(e) => updateArg(key, Number(e.target.value))}
                            placeholder={`Enter ${key}...`}
                          />
                        ) : (
                          <Textarea
                            value={String(toolArgs[key] || '')}
                            onChange={(e) => updateArg(key, e.target.value)}
                            placeholder={`Enter ${key}...`}
                            rows={schema.description?.includes('text') ? 4 : 2}
                          />
                        )}
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground italic">No arguments required</p>
                  )}

                  <Button
                    onClick={handleTestTool}
                    disabled={isTesting}
                    className="w-full rounded-xl font-bold"
                    size="lg"
                  >
                    {isTesting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Testing...
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4" />
                        Test Tool
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>

              {/* Result Display */}
              {(result || error) && (
                <Card className={cn(
                  'border-2',
                  error ? 'border-destructive/50 bg-destructive/5' : 'border-success/50 bg-success/5'
                )}>
                  <CardHeader className="border-b border-border/50">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base flex items-center gap-2">
                        {error ? (
                          <>
                            <AlertCircle className="w-5 h-5 text-destructive" />
                            Error
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-5 h-5 text-success" />
                            Result
                          </>
                        )}
                      </CardTitle>
                      {executionTime && (
                        <Badge variant="outline" className="text-xs">
                          <Clock className="w-3 h-3" />
                          {executionTime}ms
                        </Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="relative">
                      <pre className="p-4 bg-muted rounded-xl text-xs font-mono overflow-x-auto max-h-[500px] overflow-y-auto">
                        {error || JSON.stringify(result, null, 2)}
                      </pre>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleCopy(error || JSON.stringify(result, null, 2), 'result')}
                        className="absolute top-2 right-2 h-7 rounded-lg"
                      >
                        {copiedSection === 'result' ? (
                          <Check className="w-3 h-3" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </>
          ) : (
            <Card className="border-2 border-dashed border-border">
              <CardContent className="py-20 text-center">
                <Terminal className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground font-medium">Select a tool from the sidebar to begin testing</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function LoaderSpinner({ className }: { className?: string }) {
  return (
    <svg className={cn('animate-spin', className)} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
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
        <LoaderSpinner className={cn('relative z-10 text-primary', size === 'lg' ? 'w-12 h-12' : 'w-8 h-8')} />
      </div>
      <p className="text-muted-foreground font-bold uppercase tracking-widest text-[10px] animate-pulse">{message}</p>
    </div>
  );
}

