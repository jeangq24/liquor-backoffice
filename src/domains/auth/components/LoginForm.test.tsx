import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LoginForm } from './LoginForm';

describe('LoginForm', () => {
  it('should render email and password fields', () => {
    const mockSubmit = vi.fn();

    render(<LoginForm onSubmit={mockSubmit} isLoading={false} />);

    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
  });

  it('should validate email field', async () => {
    const user = userEvent.setup();
    const mockSubmit = vi.fn();

    render(<LoginForm onSubmit={mockSubmit} isLoading={false} />);

    const emailInput = screen.getByLabelText(/email/i);
    await user.type(emailInput, 'invalid-email');
    await user.click(document.body);

    await waitFor(() => {
      expect(screen.getByText(/invalid email/i)).toBeInTheDocument();
    });

    expect(mockSubmit).not.toHaveBeenCalled();
  });

  it('should validate password field', async () => {
    const user = userEvent.setup();
    const mockSubmit = vi.fn();

    render(<LoginForm onSubmit={mockSubmit} isLoading={false} />);

    const passwordInput = screen.getByLabelText(/password/i);
    await user.type(passwordInput, '123');
    await user.click(document.body);

    await waitFor(() => {
      expect(screen.getByText(/at least 6 characters/i)).toBeInTheDocument();
    });

    expect(mockSubmit).not.toHaveBeenCalled();
  });

  it('should submit form with valid data', async () => {
    const user = userEvent.setup();
    const mockSubmit = vi.fn();

    render(<LoginForm onSubmit={mockSubmit} isLoading={false} />);

    await user.type(
      screen.getByLabelText(/email/i),
      'admin@licores.local',
    );
    await user.type(
      screen.getByLabelText(/password/i),
      'admin123',
    );
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(mockSubmit).toHaveBeenCalledWith({
        email: 'admin@licores.local',
        password: 'admin123',
      });
    });
  });

  it('should disable fields when loading', async () => {
    const mockSubmit = vi.fn();

    const { rerender } = render(
      <LoginForm onSubmit={mockSubmit} isLoading={false} />,
    );

    expect(screen.getByLabelText(/email/i)).not.toBeDisabled();
    expect(screen.getByLabelText(/password/i)).not.toBeDisabled();

    rerender(<LoginForm onSubmit={mockSubmit} isLoading={true} />);

    expect(screen.getByLabelText(/email/i)).toBeDisabled();
    expect(screen.getByLabelText(/password/i)).toBeDisabled();
    expect(screen.getByRole('button', { name: /loading/i })).toBeDisabled();
  });

  it('should display submit error', async () => {
    const user = userEvent.setup();
    const mockSubmit = vi.fn().mockRejectedValue(
      new Error('Invalid credentials'),
    );

    render(<LoginForm onSubmit={mockSubmit} isLoading={false} />);

    await user.type(
      screen.getByLabelText(/email/i),
      'admin@licores.local',
    );
    await user.type(
      screen.getByLabelText(/password/i),
      'wrongpassword',
    );
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByText(/invalid credentials/i)).toBeInTheDocument();
    });
  });
});
