// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { SiteHeader } from './SiteHeader';

// The real AuthNav is an async server component that reads cookies.
vi.mock('./AuthNav', () => ({
  AuthNav: () => <a href="/profile">Account</a>,
  SignedOutLinks: () => null,
}));

describe('SiteHeader', () => {
  afterEach(() => {
    cleanup();
  });

  it('starts with a HowTags link to the landing page', () => {
    render(<SiteHeader />);
    const [first] = screen.getAllByRole('link');
    expect(first).toHaveTextContent('HowTags');
    expect(first).toHaveAttribute('href', '/');
  });

  it('shows search and the account links', () => {
    render(<SiteHeader />);
    expect(screen.getByRole('link', { name: 'Search' })).toHaveAttribute('href', '/search');
    expect(screen.getByRole('link', { name: 'Account' })).toBeInTheDocument();
  });
});
