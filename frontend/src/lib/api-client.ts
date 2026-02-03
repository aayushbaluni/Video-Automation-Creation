import type { ApiResponse, ApiErrorResponse, RefreshResponse } from '@/types/api';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

export class ApiError extends Error {
  constructor(
    message: string,
    public code: string,
    public status: number,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

class ApiClient {
  private accessToken: string | null = null;
  private refreshPromise: Promise<void> | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.accessToken = localStorage.getItem('accessToken');
    }
  }

  setAccessToken(token: string | null) {
    this.accessToken = token;
    if (typeof window !== 'undefined') {
      if (token) {
        localStorage.setItem('accessToken', token);
      } else {
        localStorage.removeItem('accessToken');
      }
    }
  }

  getAccessToken(): string | null {
    return this.accessToken;
  }

  clearTokens() {
    this.accessToken = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
    }
  }

  async request<T>(
    endpoint: string,
    options: RequestInit = {},
    skipAuth = false
  ): Promise<T> {
    try {
      return await this.doRequest<T>(endpoint, options, skipAuth);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401 && !skipAuth) {
        try {
          await this.refreshTokens();
          return await this.doRequest<T>(endpoint, options, skipAuth);
        } catch (refreshError) {
          this.clearTokens();
          if (typeof window !== 'undefined') {
            window.location.href = '/login';
          }
          throw refreshError;
        }
      }
      throw error;
    }
  }

  private async doRequest<T>(
    endpoint: string,
    options: RequestInit = {},
    skipAuth = false
  ): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (!skipAuth && this.accessToken) {
      headers['Authorization'] = `Bearer ${this.accessToken}`;
    }

    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });

    let data: ApiResponse<T> | ApiErrorResponse;
    
    try {
      data = await response.json();
    } catch {
      throw new ApiError(
        'Failed to parse response',
        'PARSE_ERROR',
        response.status
      );
    }

    if (!response.ok || !data.success) {
      const errorData = data as ApiErrorResponse;
      throw new ApiError(
        errorData.error?.message || 'An error occurred',
        errorData.error?.code || 'UNKNOWN_ERROR',
        response.status,
        errorData.details
      );
    }

    return (data as ApiResponse<T>).data;
  }

  private async refreshTokens(): Promise<void> {
    if (this.refreshPromise) return this.refreshPromise;

    this.refreshPromise = (async () => {
      const refreshToken = typeof window !== 'undefined' 
        ? localStorage.getItem('refreshToken') 
        : null;
        
      if (!refreshToken) {
        throw new ApiError('No refresh token', 'NO_REFRESH_TOKEN', 401);
      }

      const response = await fetch(`${API_BASE}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });

      const data = await response.json();
      
      if (!response.ok || !data.success) {
        throw new ApiError(
          data.error || 'Refresh failed',
          data.code || 'REFRESH_FAILED',
          response.status
        );
      }

      const tokens = data.data as RefreshResponse;
      this.setAccessToken(tokens.accessToken);
      
      if (typeof window !== 'undefined') {
        localStorage.setItem('refreshToken', tokens.refreshToken);
      }
    })();

    try {
      await this.refreshPromise;
    } finally {
      this.refreshPromise = null;
    }
  }
}

export const api = new ApiClient();

// Auth API
export const authApi = {
  register: (email: string, password: string, name?: string) =>
    api.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name }),
    }, true),

  login: (email: string, password: string) =>
    api.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }, true),

  refresh: (refreshToken: string) =>
    api.request('/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    }, true),

  forgotPassword: (email: string) =>
    api.request('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }, true),

  resetPassword: (token: string, password: string) =>
    api.request('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token, password }),
    }, true),

  verifyEmail: (token: string) =>
    api.request('/auth/verify-email', {
      method: 'POST',
      body: JSON.stringify({ token }),
    }, true),

  resendVerification: () =>
    api.request('/auth/resend-verification', {
      method: 'POST',
    }),

  changePassword: (currentPassword: string, newPassword: string) =>
    api.request('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    }),

  me: () => api.request('/auth/me'),
};

// User API
export const userApi = {
  getProfile: () => api.request('/users/profile'),
  
  updateProfile: (data: { name?: string; email?: string }) =>
    api.request('/users/profile', {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  deleteAccount: (password: string) =>
    api.request('/users/account', {
      method: 'DELETE',
      body: JSON.stringify({ password }),
    }),
};

// API Keys API
export const keysApi = {
  list: () => api.request('/keys'),

  get: (keyId: string) => api.request(`/keys/${keyId}`),

  create: (data: { name: string; scopes?: string[]; rate_limit?: number }) =>
    api.request('/keys', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  update: (keyId: string, data: { name?: string; scopes?: string[]; rate_limit?: number; is_active?: boolean }) =>
    api.request(`/keys/${keyId}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  delete: (keyId: string) =>
    api.request(`/keys/${keyId}`, {
      method: 'DELETE',
    }),
};

// Video Pipeline API
export const pipelineApi = {
  generate: (data: {
    topic: string;
    title?: string;
    description?: string;
    tags?: string[];
    voice?: string;
    speakingRate?: number;
    pitch?: number;
    enableCaptions?: boolean;
    captionStyle?: 'karaoke' | 'bounce' | 'emoji' | 'simple';
    captionPosition?: 'top' | 'center' | 'bottom';
    preferAiImages?: boolean;
    imageRacing?: boolean;
    imageCache?: boolean;
    uploadToYouTube?: boolean;
    privacyStatus?: 'private' | 'unlisted' | 'public';
    logToSheets?: boolean;
    webhookUrl?: string;
    webhookSecret?: string;
  }) =>
    api.request('/pipeline/generate', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getStatus: (jobId: string) => api.request(`/pipeline/status/${jobId}`),

  getResult: (jobId: string) => api.request(`/pipeline/result/${jobId}`),

  getDownloadUrl: (jobId: string) => {
    const token = api.getAccessToken();
    return `${API_BASE}/pipeline/download/${jobId}${token ? `?token=${token}` : ''}`;
  },

  getStreamUrl: (jobId: string) => {
    const token = api.getAccessToken();
    return `${API_BASE}/pipeline/stream/${jobId}${token ? `?token=${token}` : ''}`;
  },
};

// Script API
export const scriptApi = {
  generate: (topic: string) =>
    api.request('/script/generate', {
      method: 'POST',
      body: JSON.stringify({ topic }),
    }),
};

// Audio API
export const audioApi = {
  generate: (data: {
    text: string;
    voice?: string;
    speakingRate?: number;
    pitch?: number;
  }) =>
    api.request('/audio/generate', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

// Media API
export const mediaApi = {
  generateImage: (data: { prompt: string; width?: number; height?: number }) =>
    api.request('/media/image', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  fetchPexels: (data: {
    query: string;
    orientation?: string;
    size?: string;
  }) =>
    api.request('/media/pexels', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

// YouTube API
export const youtubeApi = {
  upload: (data: {
    videoPath: string;
    title: string;
    description: string;
    tags?: string[];
    privacy?: string;
    madeForKids?: boolean;
  }) =>
    api.request('/youtube/upload', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

// Usage API
export const usageApi = {
  getMyUsage: (period?: string) =>
    api.request(`/usage/me${period ? `?period=${period}` : ''}`),

  getOverallUsage: (period?: string, userId?: string) => {
    const params = new URLSearchParams();
    if (period) params.set('period', period);
    if (userId) params.set('userId', userId);
    const query = params.toString();
    return api.request(`/usage${query ? `?${query}` : ''}`);
  },
};

// Assets API
export const assetsApi = {
  get: (assetId: string) => api.request(`/assets/${assetId}`),

  getDownloadUrl: (assetId: string) => `${API_BASE}/assets/${assetId}/download`,

  extend: (assetId: string, hours?: number) =>
    api.request(`/assets/${assetId}/extend`, {
      method: 'POST',
      body: JSON.stringify({ hours }),
    }),
};

