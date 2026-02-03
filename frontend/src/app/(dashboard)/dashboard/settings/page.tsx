'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Lock,
  Eye,
  EyeOff,
  Trash2,
  AlertTriangle,
  Shield,
  ShieldCheck,
  ChevronRight,
  Bell,
  Fingerprint,
  HardDrive,
  RefreshCcw,
  LogOut,
  Power,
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
  Modal,
  Badge,
} from '@/components/ui';
import { authApi, userApi, ApiError } from '@/lib/api-client';
import { useAuth } from '@/contexts/auth-context';
import { cn } from '@/lib/utils';

export default function SettingsPage() {
  const router = useRouter();
  const { logout } = useAuth();

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (newPassword !== confirmNewPassword) {
      setError('New passwords do not match');
      return;
    }
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters');
      return;
    }
    setIsChangingPassword(true);
    try {
      await authApi.changePassword(currentPassword, newPassword);
      setSuccess('Vault updated with new credentials');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (err) {
      if (err instanceof ApiError) setError(err.message);
      else setError('Failed to update credentials');
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleDeleteAccount = async () => {
    setError(null);
    setIsDeleting(true);
    try {
      await userApi.deleteAccount(deletePassword);
      logout();
      router.push('/login');
    } catch (err) {
      if (err instanceof ApiError) setError(err.message);
      else setError('Failed to purge account data');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10 animate-fade-in pb-12">
      {/* Header */}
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
          <h1 className="text-4xl font-black tracking-tight text-foreground font-display">System Config</h1>
          <p className="mt-2 text-muted-foreground font-medium">Platform-wide preferences and security protocols.</p>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-xl flex items-center gap-3 text-destructive animate-slide-up">
          <AlertTriangle className="w-5 h-5" />
          <p className="text-sm font-bold">{error}</p>
        </div>
      )}

      {success && (
        <div className="p-4 bg-success/10 border border-success/20 rounded-xl flex items-center gap-3 text-success animate-slide-up">
          <ShieldCheck className="w-5 h-5" />
          <p className="text-sm font-bold">{success}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Main Settings */}
        <div className="lg:col-span-8 space-y-8">
           <Card className="border-2 border-border shadow-xl">
              <CardHeader className="border-b border-border bg-muted/30">
                 <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                       <Lock className="w-5 h-5" />
                    </div>
                    <div>
                       <CardTitle className="text-xl">Authentication Vault</CardTitle>
                       <CardDescription>Update your secure access credentials</CardDescription>
                    </div>
                 </div>
              </CardHeader>
              <CardContent className="pt-8">
                 <form onSubmit={handleChangePassword} className="space-y-6">
                    <Input
                       label="Current Secret"
                       type={showPasswords ? 'text' : 'password'}
                       value={currentPassword}
                       onChange={(e) => setCurrentPassword(e.target.value)}
                       placeholder="••••••••"
                       leftIcon={<Fingerprint className="w-5 h-5" />}
                       rightIcon={
                          <button type="button" onClick={() => setShowPasswords(!showPasswords)} className="text-muted-foreground hover:text-foreground">
                             {showPasswords ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                          </button>
                       }
                       required
                       className="h-12 bg-muted/30 border-2"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                       <Input
                          label="New Secret"
                          type={showPasswords ? 'text' : 'password'}
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="••••••••"
                          leftIcon={<Lock className="w-5 h-5" />}
                          required
                          className="h-12 bg-muted/30 border-2"
                       />
                       <Input
                          label="Confirm Secret"
                          type={showPasswords ? 'text' : 'password'}
                          value={confirmNewPassword}
                          onChange={(e) => setConfirmNewPassword(e.target.value)}
                          placeholder="••••••••"
                          leftIcon={<Lock className="w-5 h-5" />}
                          required
                          className="h-12 bg-muted/30 border-2"
                       />
                    </div>
                    <Button type="submit" isLoading={isChangingPassword} className="rounded-xl px-8 h-12 shadow-lg shadow-primary/20" leftIcon={<RefreshCcw className="w-4 h-4" />}>
                       Sync New Credentials
                    </Button>
                 </form>
              </CardContent>
           </Card>

           <Card className="border-2 border-border shadow-xl">
              <CardHeader className="border-b border-border bg-muted/30">
                 <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-warning/10 rounded-xl flex items-center justify-center text-warning">
                       <Power className="w-5 h-5" />
                    </div>
                    <div>
                       <CardTitle className="text-xl">Session Management</CardTitle>
                       <CardDescription>Control active authentication sessions</CardDescription>
                    </div>
                 </div>
              </CardHeader>
              <CardContent className="pt-8">
                 <div className="space-y-6">
                    <div className="p-6 bg-muted/30 rounded-2xl border border-border">
                       <div className="flex items-start gap-4">
                          <div className="w-12 h-12 bg-success/10 rounded-xl flex items-center justify-center flex-shrink-0">
                             <ShieldCheck className="w-6 h-6 text-success" />
                          </div>
                          <div className="flex-1 min-w-0">
                             <p className="font-bold text-foreground font-display mb-1">Current Session</p>
                             <div className="space-y-1 text-xs text-muted-foreground">
                                <div className="flex items-center gap-2">
                                   <div className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
                                   <span>Active now</span>
                                </div>
                                <p className="font-mono text-[10px]">Last activity: Just now</p>
                             </div>
                          </div>
                       </div>
                    </div>

                    <Alert variant="info" title="Sign Out Information">
                       <p className="text-sm">Signing out will terminate your current session. You&apos;ll need to re-authenticate to access the platform.</p>
                    </Alert>

                    <div className="flex flex-col sm:flex-row gap-3">
                       <Button 
                          variant="outline" 
                          onClick={logout}
                          className="flex-1 rounded-xl h-12 border-2 font-bold hover:bg-destructive/5 hover:border-destructive/20 hover:text-destructive" 
                          leftIcon={<LogOut className="w-4 h-4" />}
                       >
                          Sign Out
                       </Button>
                       <Button 
                          variant="outline" 
                          className="flex-1 rounded-xl h-12 border-2 font-bold" 
                          leftIcon={<Power className="w-4 h-4" />}
                       >
                          End All Sessions
                       </Button>
                    </div>
                 </div>
              </CardContent>
           </Card>

           <Card className="border-2 border-destructive/20 shadow-xl overflow-hidden">
              <CardHeader className="bg-destructive/5 border-b border-destructive/10">
                 <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-destructive/10 rounded-xl flex items-center justify-center text-destructive">
                       <AlertTriangle className="w-5 h-5" />
                    </div>
                    <div>
                       <CardTitle className="text-xl text-destructive">Danger Zone</CardTitle>
                       <CardDescription className="text-destructive/60">Purge immutable data and identity</CardDescription>
                    </div>
                 </div>
              </CardHeader>
              <CardContent className="pt-8">
                 <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 p-6 bg-destructive/5 rounded-2xl border-2 border-destructive/10">
                    <div className="space-y-1">
                       <p className="font-black font-display text-foreground leading-none">Purge Profile</p>
                       <p className="text-xs text-muted-foreground font-medium">Permanently erase all videos, keys, and history.</p>
                    </div>
                    <Button variant="destructive" onClick={() => setIsDeleteModalOpen(true)} className="rounded-xl h-12 px-6 shadow-lg shadow-destructive/20" leftIcon={<Trash2 className="w-4 h-4" />}>
                       Purge Account
                    </Button>
                 </div>
              </CardContent>
           </Card>
        </div>

        {/* Sidebar Preferences */}
        <div className="lg:col-span-4 space-y-8">
           <Card className="border-2 border-border bg-muted/30">
              <CardHeader>
                 <CardTitle className="text-lg flex items-center gap-2">
                    <Bell className="w-5 h-5 text-primary" />
                    Notifications
                 </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                 <PreferenceToggle label="Email Alerts" description="Pipeline status updates" checked />
                 <PreferenceToggle label="System Logs" description="Critical security events" checked />
                 <PreferenceToggle label="Marketing" description="New feature reveals" />
              </CardContent>
           </Card>

           <Card className="border-2 border-border">
              <CardHeader>
                 <CardTitle className="text-lg flex items-center gap-2">
                    <HardDrive className="w-5 h-5 text-primary" />
                    Data Retention
                 </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                 <div className="p-4 bg-muted rounded-2xl border border-border">
                    <div className="flex items-center justify-between mb-2">
                       <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Local Storage</span>
                       <span className="text-[10px] font-black text-primary">82% FULL</span>
                    </div>
                    <div className="h-1.5 w-full bg-background rounded-full overflow-hidden">
                       <div className="h-full w-[82%] bg-primary" />
                    </div>
                 </div>
                 <Button variant="outline" className="w-full rounded-xl border-2 font-bold h-12">Clean Cache</Button>
              </CardContent>
           </Card>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={isDeleteModalOpen} onClose={() => { setIsDeleteModalOpen(false); setDeletePassword(''); }} title="Final Purge Confirmation" size="sm">
        <div className="space-y-8 py-4">
          <div className="p-6 bg-destructive/5 border-2 border-destructive/10 rounded-2xl space-y-4 text-center">
            <AlertTriangle className="w-12 h-12 text-destructive mx-auto" />
            <div className="space-y-1">
               <p className="font-black font-display text-destructive text-lg">Warning: Irreversible</p>
               <p className="text-xs text-destructive/70 font-medium">All pipeline artifacts and encryption keys will be permanently destroyed.</p>
            </div>
          </div>

          <form onSubmit={(e) => { e.preventDefault(); handleDeleteAccount(); }} className="space-y-6">
             <Input
               label="Confirm Identity"
               type="password"
               value={deletePassword}
               onChange={(e) => setDeletePassword(e.target.value)}
               placeholder="Enter vault secret"
               required
               className="h-12 bg-muted/30 border-2"
             />
             <div className="flex gap-3 pt-2">
               <Button type="button" variant="outline" className="flex-1 rounded-xl h-12 border-2" onClick={() => setIsDeleteModalOpen(false)}>Abort</Button>
               <Button type="submit" variant="destructive" className="flex-1 rounded-xl h-12 shadow-lg shadow-destructive/20" isLoading={isDeleting}>Confirm Purge</Button>
             </div>
          </form>
        </div>
      </Modal>
    </div>
  );
}

function PreferenceToggle({ label, description, checked = false }: { label: string, description: string, checked?: boolean }) {
   const [active, setActive] = useState(checked);
   return (
      <div className="flex items-center justify-between p-4 bg-background border border-border rounded-2xl transition-all hover:border-primary/20">
         <div className="space-y-0.5">
            <p className="text-sm font-bold text-foreground font-display">{label}</p>
            <p className="text-[10px] text-muted-foreground font-medium">{description}</p>
         </div>
         <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="sr-only peer" />
            <div className="w-10 h-5 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-background after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-background after:border-border after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary" />
         </label>
      </div>
   );
}
