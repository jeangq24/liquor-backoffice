import { httpClient } from './httpClient';
import type { LoginRequest, LoginResponse } from '@/types';

const BFF_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const authService = {
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const response = await httpClient<LoginResponse>(
      `${BFF_URL}/auth/login`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      },
    );

    if (!response.success || !response.data) {
      const errorMessage = response.error?.message || 'Login failed';
      console.error('[authService.login] Error:', errorMessage);
      throw new Error(errorMessage);
    }

    console.log('[authService.login] Success:', {
      email: credentials.email,
      role: response.data.user.role,
    });

    return response.data;
  },

  async getProfile(token: string) {
    const response = await httpClient(`${BFF_URL}/auth/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.success || !response.data) {
      throw new Error('Failed to fetch profile');
    }

    return response.data;
  },

  async logout(): Promise<void> {
    // Logout is stateless — token is removed on client
    // Server-side logout can be called but doesn't affect token validity
    const token = localStorage.getItem('auth_token');
    if (token) {
      await httpClient(`${BFF_URL}/auth/logout`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }).catch(() => {
        // Logout request failed but client-side logout is complete
      });
    }
  },
};
