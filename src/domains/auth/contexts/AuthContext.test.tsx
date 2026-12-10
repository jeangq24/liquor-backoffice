import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { AuthProvider } from './AuthContext';
import { useAuth } from '../hooks/useAuth';
import { STORAGE_KEYS } from '@/utils/constants';
import type { User } from '@/types';

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};

  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString();
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

// Mock authService
vi.mock('@/services', () => ({
  authService: {
    login: vi.fn(),
    logout: vi.fn(),
    getProfile: vi.fn(),
  },
}));

function TestComponent() {
  const { user, isAuthenticated, isLoading } = useAuth();

  return (
    <div>
      <div data-testid="loading">{isLoading ? 'Loading' : 'Ready'}</div>
      <div data-testid="authenticated">
        {isAuthenticated ? 'Authenticated' : 'Not Authenticated'}
      </div>
      {user && <div data-testid="user-email">{user.email}</div>}
    </div>
  );
}

describe('AuthContext', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('should initialize with no user', () => {
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>,
    );

    expect(screen.getByTestId('authenticated')).toHaveTextContent(
      'Not Authenticated',
    );
  });

  it('should restore user from localStorage', async () => {
    const mockUser: User = {
      id: '1',
      email: 'admin@licores.local',
      fullName: 'Admin User',
      role: 'ADMIN',
    };

    localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'mock-token');
    localStorage.setItem(STORAGE_KEYS.AUTH_USER, JSON.stringify(mockUser));

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('authenticated')).toHaveTextContent(
        'Authenticated',
      );
    });

    expect(screen.getByTestId('user-email')).toHaveTextContent(
      'admin@licores.local',
    );
  });

  it('should handle invalid localStorage data', async () => {
    localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'mock-token');
    localStorage.setItem(STORAGE_KEYS.AUTH_USER, 'invalid-json');

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('authenticated')).toHaveTextContent(
        'Not Authenticated',
      );
    });

    // Invalid data should be cleared
    expect(localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN)).toBeNull();
  });
});
