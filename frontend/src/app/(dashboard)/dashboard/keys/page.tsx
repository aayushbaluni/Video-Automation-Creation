'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Key,
  Plus,
  Trash2,
  Clock,
  AlertCircle,
  ShieldAlert,
  ShieldCheck,
  Search,
  Zap,
  ArrowLeft,
} from '@/components/ui/icons';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  Button,
  Input,
  Alert,
  Badge,
  Modal,
  ModalFooter,
  LoadingState,
} from '@/components/ui';
import { keysApi, ApiError } from '@/lib/api-client';
import { useAuth } from '@/contexts/auth-context';
import { formatDateTime, cn } from '@/lib/utils';
import type { ApiKey, ApiKeyWithSecret } from '@/types/api';

const AVAILABLE_SCOPES = [
  { id: '*', label: 'Admin', description: 'Full access to all endpoints' },
  { id: 'pipeline:execute', label: 'Pipeline', description: 'Full video generation' },
  { id: 'script:write', label: 'Script', description: 'Script generation only' },
  { id: 'audio:write', label: 'Audio', description: 'TTS audio generation' },
  { id: 'media:write', label: 'Media', description: 'Image/video fetching' },
  { id: 'video:write', label: 'Render', description: 'Video rendering only' },
  { id: 'youtube:write', label: 'Upload', description: 'YouTube upload only' },
  { id: 'usage:read', label: 'Usage', description: 'Read usage statistics' },
];

const ALL_SCOPE_IDS = AVAILABLE_SCOPES.map((s) => s.id);

export default function ApiKeysPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedKey, setSelectedKey] = useState<ApiKey | null>(null);
  const [newKey, setNewKey] = useState<ApiKeyWithSecret | null>(null);

  // Create form state
  const [createName, setCreateName] = useState('');
  const [createScopes, setCreateScopes] = useState<string[]>(['pipeline:execute']);
  const [createRateLimit, setCreateRateLimit] = useState('100');
  const [isCreating, setIsCreating] = useState(false);

  const [isDeleting, setIsDeleting] = useState(false);

  const isUserVerified = user?.email_verified ?? false;

  const fetchKeys = useCallback(async () => {
    try {
      const data = (await keysApi.list()) as { keys: ApiKey[] };
      setKeys(data.keys);
    } catch (err) {
      if (err instanceof ApiError) setError(err.message);
      else setError('Failed to load API keys');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchKeys();
  }, [fetchKeys]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isUserVerified) {
      setError('Please verify your email before creating API keys');
      return;
    }
    setIsCreating(true);
    setError(null);
    try {
      const response = (await keysApi.create({
        name: createName,
        scopes: createScopes,
        rate_limit: parseInt(createRateLimit),
      })) as ApiKeyWithSecret;
      setNewKey(response);
      setCreateName('');
      setCreateScopes(['pipeline:execute']);
      setCreateRateLimit('100');
      await fetchKeys();
    } catch (err) {
      if (err instanceof ApiError) setError(err.message);
      else setError('Failed to create API key');
    } finally {
      setIsCreating(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedKey) return;
    setIsDeleting(true);
    setError(null);
    try {
      await keysApi.delete(selectedKey.id);
      setIsDeleteModalOpen(false);
      setSelectedKey(null);
      await fetchKeys();
    } catch (err) {
      if (err instanceof ApiError) setError(err.message);
      else setError('Failed to delete API key');
    } finally {
      setIsDeleting(false);
    }
  };

  const openDeleteModal = (key: ApiKey) => {
    setSelectedKey(key);
    setIsDeleteModalOpen(true);
  };

  const handleOpenCreateModal = () => {
    if (!isUserVerified) {
      setError('Please verify your email before creating API keys');
      return;
    }
    setIsCreateModalOpen(true);
  };

  const toggleScope = (scopes: string[], setScopes: (s: string[]) => void, scope: string) => {
    if (scope === '*') {
      if (!scopes.includes('*')) setScopes(ALL_SCOPE_IDS);
      else setScopes(scopes.filter((s) => s !== '*'));
    } else {
      if (scopes.includes(scope)) setScopes(scopes.filter((s) => s !== scope && s !== 'admin'));
      else {
        const newScopes = [...scopes, scope];
        const nonAdminScopes = ALL_SCOPE_IDS.filter((id) => id !== 'admin');
        const allNonAdminSelected = nonAdminScopes.every((s) => newScopes.includes(s));
        if (allNonAdminSelected) setScopes(ALL_SCOPE_IDS);
        else setScopes(newScopes);
      }
    }
  };

  const isScopeDisabled = (scopes: string[], scopeId: string) => {
    return scopes.includes('*') && scopeId !== '*';
  };

  if (isLoading) return <LoadingState message="Syncing Encryption Keys" />;

  return (
    <div className="max-w-6xl mx-auto space-y-10 animate-fade-in pb-12">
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
            <h1 className="text-4xl font-black tracking-tight text-foreground font-display">Developer Access</h1>
            <p className="mt-2 text-muted-foreground font-medium">Generate and manage API keys for pipeline integration.</p>
          </div>
        </div>
        <Button onClick={handleOpenCreateModal} size="lg" className="rounded-2xl h-14 px-8 shadow-xl shadow-primary/20" leftIcon={<Plus className="w-5 h-5" />} disabled={!isUserVerified}>
          New API Key
        </Button>
      </div>

      {!isUserVerified && (
        <Alert variant="warning" title="Identity Verification Required">
          <p className="mb-4">You must verify your email address before generating developer access tokens.</p>
          <Link href="/dashboard/profile">
            <Button size="sm" variant="outline" className="rounded-full">Verify Identity</Button>
          </Link>
        </Alert>
      )}

      {error && (
        <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-xl flex items-center gap-3 text-destructive animate-slide-up">
          <AlertCircle className="w-5 h-5" />
          <p className="text-sm font-bold">{error}</p>
        </div>
      )}

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Keys List */}
        <div className="lg:col-span-8 space-y-6">
          {keys.length === 0 ? (
            <Card className="border-2 border-dashed border-border bg-muted/30">
              <CardContent className="py-20 text-center">
                <div className="w-20 h-20 bg-background rounded-[2rem] border-2 border-border flex items-center justify-center mx-auto mb-6 shadow-sm">
                   <Key className="w-8 h-8 text-muted-foreground/40" />
                </div>
                <h3 className="text-xl font-bold text-foreground font-display mb-2">No Active Keys</h3>
                <p className="text-muted-foreground max-w-sm mx-auto mb-8">Generate your first API key to start automating video production via our REST API.</p>
                <Button onClick={handleOpenCreateModal} variant="outline" className="rounded-full border-2" disabled={!isUserVerified}>Create Access Token</Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {keys.map((key) => (
                <Card key={key.id} className="group hover:border-primary/30 transition-all overflow-hidden">
                  <div className={cn("h-1 w-full", key.is_active ? "bg-primary/20" : "bg-muted")} />
                  <CardContent className="py-6">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
                      <div className="flex-1 space-y-4">
                        <div className="flex items-center gap-3">
                          <h3 className="text-lg font-bold text-foreground font-display">{key.name}</h3>
                          {!key.is_active && <Badge variant="error" size="sm">Inactive</Badge>}
                          {key.scopes.includes('admin') && <Badge variant="primary" size="sm" className="bg-primary text-primary-foreground">Admin</Badge>}
                        </div>
                        
                        <div className="px-3 py-2 bg-muted/50 rounded-xl border border-border font-mono text-sm text-foreground/70">
                           {key.key_preview}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {key.scopes.filter(s => s !== 'admin').map((scope) => (
                            <Badge key={scope} variant="outline" className="rounded-xl font-mono text-[10px] uppercase">{scope}</Badge>
                          ))}
                        </div>

                        <div className="flex items-center gap-6 pt-2">
                           <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest">
                              <Zap className="w-3 h-3 text-primary" />
                              {key.rate_limit} req/min
                           </div>
                           {key.last_used_at && (
                             <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest">
                                <Clock className="w-3 h-3" />
                                Active {formatDateTime(key.last_used_at)}
                             </div>
                           )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="icon" onClick={() => openDeleteModal(key)} className="rounded-xl h-10 w-10 text-destructive hover:bg-destructive/10 active:scale-90"><Trash2 className="w-4 h-4" /></Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Sidebar Info */}
        <div className="lg:col-span-4 space-y-8">
           <Card className="bg-primary text-primary-foreground border-none shadow-xl shadow-primary/20 overflow-hidden relative">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary-foreground/10 blur-3xl -mr-16 -mt-16" />
              <CardContent className="pt-8 relative z-10">
                 <ShieldCheck className="w-12 h-12 mb-6 text-primary-foreground/40" />
                 <h3 className="text-2xl font-black font-display mb-2 leading-tight">API Security</h3>
                 <p className="text-primary-foreground/80 text-sm mb-6 leading-relaxed">Never share your secret keys. Store them in environment variables or a secure vault.</p>
                 <Link href="/dashboard/mcp-guide">
                    <Button variant="secondary" className="w-full h-12 rounded-xl font-bold bg-primary-foreground text-primary">Read Integration Guide</Button>
                 </Link>
              </CardContent>
           </Card>

           <Card className="border-2 border-border bg-muted/30">
              <CardHeader>
                 <CardTitle className="text-lg">Access Scopes</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                 {AVAILABLE_SCOPES.slice(1, 6).map(scope => (
                    <div key={scope.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                       <div>
                          <p className="text-sm font-bold text-foreground">{scope.label}</p>
                          <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">{scope.id}</p>
                       </div>
                       <Badge variant="outline" size="sm" className="rounded-xl">Standard</Badge>
                    </div>
                 ))}
              </CardContent>
           </Card>
        </div>
      </div>

      {/* Create Modal */}
      <Modal isOpen={isCreateModalOpen && !newKey} onClose={() => setIsCreateModalOpen(false)} title="New Access Token" description="Define permissions and rate limits for your key.">
        <form onSubmit={handleCreate} className="space-y-8">
          <Input label="Key Name" value={createName} onChange={(e) => setCreateName(e.target.value)} placeholder="e.g., Production Pipeline" required className="h-12 bg-muted/30 border-2" />
          <Input label="Rate Limit (req/min)" type="number" value={createRateLimit} onChange={(e) => setCreateRateLimit(e.target.value)} min="1" max="1000" required className="h-12 bg-muted/30 border-2" />

          <div className="space-y-4">
            <label className="block text-sm font-black uppercase tracking-widest text-muted-foreground font-display">Permissions Matrix</label>
            {createScopes.includes('*') && (
              <div className="p-4 bg-warning/10 border border-warning/20 rounded-xl flex items-center gap-3 text-warning mb-4">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <p className="text-xs font-bold uppercase tracking-tight">Warning: Admin scope (*) bypasses all restrictions</p>
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {AVAILABLE_SCOPES.map((scope) => {
                const isChecked = createScopes.includes(scope.id);
                const isDisabled = isScopeDisabled(createScopes, scope.id);
                return (
                  <label key={scope.id} className={cn("flex flex-col gap-1 p-4 rounded-2xl border-2 cursor-pointer transition-all active:scale-95", isChecked ? "border-primary bg-primary/5" : "border-border hover:border-primary/20 bg-background", isDisabled && "opacity-40 cursor-not-allowed")}>
                    <div className="flex items-center justify-between">
                       <p className="font-bold text-foreground text-sm">{scope.label}</p>
                       <input type="checkbox" checked={isChecked} onChange={() => !isDisabled && toggleScope(createScopes, setCreateScopes, scope.id)} disabled={isDisabled} className="w-4 h-4 rounded border-border text-primary focus:ring-primary" />
                    </div>
                    <p className="text-[10px] text-muted-foreground leading-tight">{scope.description}</p>
                  </label>
                );
              })}
            </div>
          </div>

          <ModalFooter className="-mx-8 -mb-6 mt-10">
            <Button type="button" variant="ghost" onClick={() => setIsCreateModalOpen(false)}>Cancel</Button>
            <Button type="submit" isLoading={isCreating} className="rounded-xl px-8">Generate Token</Button>
          </ModalFooter>
        </form>
      </Modal>

      {/* New Key Display Modal */}
      <Modal isOpen={!!newKey} onClose={() => { setNewKey(null); setIsCreateModalOpen(false); }} title="Secret Token Generated" showCloseButton={false}>
        <div className="space-y-8">
          <Alert variant="warning" title="Final Security Check">
            <p>This secret will only be shown once. If lost, you must rotate the key. Store it in a secure password manager immediately.</p>
          </Alert>

          <div className="p-6 bg-muted rounded-2xl border-2 border-border font-mono text-sm break-all text-foreground text-center shadow-inner select-all">
            {newKey?.secretKey}
          </div>

          <div className="flex flex-col gap-3">
             <Button className="w-full h-12 rounded-xl text-muted-foreground hover:text-foreground" variant="ghost" onClick={() => { setNewKey(null); setIsCreateModalOpen(false); }}>I have saved it securely</Button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={isDeleteModalOpen} onClose={() => { setIsDeleteModalOpen(false); setSelectedKey(null); }} title="Revoke Access" size="sm">
        <div className="space-y-8 py-4">
          <div className="w-20 h-20 bg-destructive/10 rounded-full flex items-center justify-center mx-auto shadow-2xl shadow-destructive/10">
             <AlertCircle className="w-10 h-10 text-destructive" />
          </div>
          <div className="text-center space-y-2">
             <p className="text-lg font-black font-display text-foreground leading-tight">Revoke this Token?</p>
             <p className="text-sm text-muted-foreground">Any system currently using <span className="font-bold text-foreground">{selectedKey?.name}</span> will be locked out immediately. This is permanent.</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="flex-1 rounded-xl h-12" onClick={() => { setIsDeleteModalOpen(false); setSelectedKey(null); }}>Keep Key</Button>
            <Button variant="destructive" className="flex-1 rounded-xl h-12 shadow-lg shadow-destructive/20" onClick={handleDelete} isLoading={isDeleting}>Revoke</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
