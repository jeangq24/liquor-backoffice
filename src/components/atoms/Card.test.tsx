import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Card } from './Card';

describe('Card Component', () => {
  it('renders card with content', () => {
    render(<Card>Content here</Card>);
    expect(screen.getByText('Content here')).toBeInTheDocument();
  });

  it('applies default variant by default', () => {
    const { container } = render(<Card>Default</Card>);
    const card = container.firstChild;
    expect(card).toHaveClass('shadow-sm', 'border', 'border-gray-200');
  });

  it('applies elevated variant', () => {
    const { container } = render(<Card variant="elevated">Elevated</Card>);
    const card = container.firstChild;
    expect(card).toHaveClass('shadow-md');
  });

  it('applies outlined variant', () => {
    const { container } = render(<Card variant="outlined">Outlined</Card>);
    const card = container.firstChild;
    expect(card).toHaveClass('border', 'border-gray-300');
  });

  it('applies padding by default', () => {
    const { container } = render(<Card>Padded</Card>);
    const card = container.firstChild;
    expect(card).toHaveClass('p-6');
  });

  it('renders children correctly', () => {
    render(
      <Card>
        <h3>Title</h3>
        <p>Description</p>
      </Card>
    );
    expect(screen.getByText('Title')).toBeInTheDocument();
    expect(screen.getByText('Description')).toBeInTheDocument();
  });

  it('accepts custom className', () => {
    const { container } = render(<Card className="custom-class">Custom</Card>);
    const card = container.firstChild;
    expect(card).toHaveClass('custom-class');
  });

  it('applies base classes', () => {
    const { container } = render(<Card>Base</Card>);
    const card = container.firstChild;
    expect(card).toHaveClass('rounded-lg', 'bg-white');
  });
});
