// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@/test-utils';
import Billing from './Billing';
import * as billingHooks from './hooks/use-billing-api';
import * as authHooks from '@/shared/hooks/use-auth';
import * as toastHooks from '@/shared/hooks/use-toast';
import { mockSubscriptionScenarios, mockInvoiceScenarios } from './__tests__/fixtures/billing-mocks';

// Mock modules
vi.mock('./hooks/use-billing-api');
vi.mock('@/shared/hooks/use-auth');
vi.mock('@/shared/hooks/use-toast');
vi.mock('wouter', () => ({
  useLocation: () => ['/', vi.fn()],
}));

// Mock child components
vi.mock('./components/CurrentPlan', () => ({
  CurrentPlan: () => <div data-testid="current-plan">Current Plan Component</div>,
}));

vi.mock('./components/AvailablePlans', () => ({
  AvailablePlans: () => <div data-testid="available-plans">Available Plans Component</div>,
}));

describe('Billing Page', () => {
  const mockToast = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    // Mock auth
    vi.spyOn(authHooks, 'useAuth').mockReturnValue({
      user: { id: 'user-123', email: 'test@example.com', firstName: 'Test', lastName: 'User' },
      isAuthenticated: true,
      login: vi.fn(),
      logout: vi.fn(),
    } as any);

    // Mock toast
    vi.spyOn(toastHooks, 'useToast').mockReturnValue({
      toast: mockToast,
    } as any);

    // Mock subscription (default to Pro)
    vi.spyOn(billingHooks, 'useSubscription').mockReturnValue({
      data: mockSubscriptionScenarios.activePro,
      isLoading: false,
      error: null,
      refetch: vi.fn(),
    } as any);

    // Mock invoices (default to empty)
    vi.spyOn(billingHooks, 'useInvoices').mockReturnValue({
      data: [],
      isLoading: false,
      error: null,
      refetch: vi.fn(),
    } as any);

    // Reset window.location.search
    delete (window as any).location;
    (window as any).location = { search: '', origin: 'http://localhost' };
    window.history.replaceState = vi.fn();
  });

  describe('Page Layout', () => {
    it('should render page title and description', () => {
      render(<Billing />);

      expect(screen.getByRole('heading', { name: /billing & subscription/i, level: 1 })).toBeInTheDocument();
      expect(screen.getByText(/manage your subscription, billing, and invoices/i)).toBeInTheDocument();
    });

    it('should render all main sections', () => {
      render(<Billing />);

      // Check for CurrentPlan component
      expect(screen.getByTestId('current-plan')).toBeInTheDocument();

      // Check for AvailablePlans component
      expect(screen.getByTestId('available-plans')).toBeInTheDocument();

      // Check for Invoice History section
      expect(screen.getByRole('heading', { name: /invoice history/i, level: 2 })).toBeInTheDocument();

      // Check for Help section
      expect(screen.getByRole('heading', { name: /need help\?/i, level: 3 })).toBeInTheDocument();
    });

    it('should return null when user is not authenticated', () => {
      vi.spyOn(authHooks, 'useAuth').mockReturnValue({
        user: null,
        isAuthenticated: false,
        login: vi.fn(),
        logout: vi.fn(),
      } as any);

      const { container } = render(<Billing />);
      expect(container.firstChild).toBeNull();
    });
  });

  describe('Invoice History', () => {
    it('should render invoice history section header', () => {
      render(<Billing />);

      expect(screen.getByRole('heading', { name: /invoice history/i, level: 2 })).toBeInTheDocument();
      expect(screen.getByText(/download and view your past invoices/i)).toBeInTheDocument();
    });

    it('should show loading state for invoices', () => {
      vi.spyOn(billingHooks, 'useInvoices').mockReturnValue({
        data: undefined,
        isLoading: true,
        error: null,
        refetch: vi.fn(),
      } as any);

      render(<Billing />);

      expect(screen.getByText(/loading invoices\.\.\./i)).toBeInTheDocument();
    });

    it('should show empty state when no invoices', () => {
      vi.spyOn(billingHooks, 'useInvoices').mockReturnValue({
        data: [],
        isLoading: false,
        error: null,
        refetch: vi.fn(),
      } as any);

      render(<Billing />);

      expect(screen.getByText(/no invoices yet/i)).toBeInTheDocument();
    });

    it('should show empty state when invoices is null', () => {
      vi.spyOn(billingHooks, 'useInvoices').mockReturnValue({
        data: null,
        isLoading: false,
        error: null,
        refetch: vi.fn(),
      } as any);

      render(<Billing />);

      expect(screen.getByText(/no invoices yet/i)).toBeInTheDocument();
    });

    it('should render invoice list with dates in correct format', () => {
      vi.spyOn(billingHooks, 'useInvoices').mockReturnValue({
        data: mockInvoiceScenarios.history,
        isLoading: false,
        error: null,
        refetch: vi.fn(),
      } as any);

      render(<Billing />);

      // Check for formatted dates (e.g., "March 1, 2024")
      expect(screen.getByText(/march 1, 2024/i)).toBeInTheDocument();
      expect(screen.getByText(/february 1, 2024/i)).toBeInTheDocument();
      expect(screen.getByText(/january 1, 2024/i)).toBeInTheDocument();
    });

    it('should render invoice amounts in correct format ($29.00)', () => {
      vi.spyOn(billingHooks, 'useInvoices').mockReturnValue({
        data: mockInvoiceScenarios.history,
        isLoading: false,
        error: null,
        refetch: vi.fn(),
      } as any);

      render(<Billing />);

      // All invoices in history have amount 2900 cents = $29.00
      const amountTexts = screen.getAllByText(/\$29\.00 usd/i);
      expect(amountTexts).toHaveLength(3);
    });

    it('should render status badges for paid invoices', () => {
      vi.spyOn(billingHooks, 'useInvoices').mockReturnValue({
        data: [mockInvoiceScenarios.paid],
        isLoading: false,
        error: null,
        refetch: vi.fn(),
      } as any);

      render(<Billing />);

      expect(screen.getByText('Paid')).toBeInTheDocument();
    });

    it('should render status badges for different statuses', () => {
      vi.spyOn(billingHooks, 'useInvoices').mockReturnValue({
        data: [
          mockInvoiceScenarios.paid,
          mockInvoiceScenarios.pending,
          { ...mockInvoiceScenarios.paid, id: 'void_invoice', status: 'void' },
          mockInvoiceScenarios.failed,
        ],
        isLoading: false,
        error: null,
        refetch: vi.fn(),
      } as any);

      render(<Billing />);

      expect(screen.getByText('Paid')).toBeInTheDocument();
      expect(screen.getByText('Open')).toBeInTheDocument();
      expect(screen.getByText('Void')).toBeInTheDocument();
      expect(screen.getByText('Uncollectible')).toBeInTheDocument();
    });

    it('should show View button when invoice has hostedUrl', () => {
      vi.spyOn(billingHooks, 'useInvoices').mockReturnValue({
        data: [mockInvoiceScenarios.paid],
        isLoading: false,
        error: null,
        refetch: vi.fn(),
      } as any);

      render(<Billing />);

      const viewButtons = screen.getAllByRole('button', { name: /^view$/i });
      expect(viewButtons.length).toBeGreaterThan(0);
    });

    it('should show PDF download button when invoice has pdfUrl', () => {
      vi.spyOn(billingHooks, 'useInvoices').mockReturnValue({
        data: [mockInvoiceScenarios.paid],
        isLoading: false,
        error: null,
        refetch: vi.fn(),
      } as any);

      render(<Billing />);

      const pdfButtons = screen.getAllByRole('button', { name: /pdf/i });
      expect(pdfButtons.length).toBeGreaterThan(0);
    });

    it('should open invoice hostedUrl in new tab when View is clicked', () => {
      const windowOpenSpy = vi.spyOn(window, 'open').mockImplementation(() => null);

      vi.spyOn(billingHooks, 'useInvoices').mockReturnValue({
        data: [mockInvoiceScenarios.paid],
        isLoading: false,
        error: null,
        refetch: vi.fn(),
      } as any);

      render(<Billing />);

      const viewButton = screen.getAllByRole('button', { name: /^view$/i })[0];
      viewButton.click();

      expect(windowOpenSpy).toHaveBeenCalledWith(mockInvoiceScenarios.paid.hostedUrl, '_blank');
    });

    it('should open invoice pdfUrl in new tab when PDF is clicked', () => {
      const windowOpenSpy = vi.spyOn(window, 'open').mockImplementation(() => null);

      vi.spyOn(billingHooks, 'useInvoices').mockReturnValue({
        data: [mockInvoiceScenarios.paid],
        isLoading: false,
        error: null,
        refetch: vi.fn(),
      } as any);

      render(<Billing />);

      const pdfButton = screen.getAllByRole('button', { name: /pdf/i })[0];
      pdfButton.click();

      expect(windowOpenSpy).toHaveBeenCalledWith(mockInvoiceScenarios.paid.pdfUrl, '_blank');
    });
  });

  describe('Stripe Redirect Handling', () => {
    it('should show success toast when success=true query param is present', () => {
      (window as any).location.search = '?success=true';

      render(<Billing />);

      expect(mockToast).toHaveBeenCalledWith({
        title: 'Subscription Activated!',
        description: 'Your subscription has been successfully activated. Welcome!',
      });
    });

    it('should show canceled toast when canceled=true query param is present', () => {
      (window as any).location.search = '?canceled=true';

      render(<Billing />);

      expect(mockToast).toHaveBeenCalledWith({
        title: 'Checkout Canceled',
        description: 'You can upgrade your plan anytime.',
        variant: 'destructive',
      });
    });

    it('should remove query param after showing success toast', () => {
      (window as any).location.search = '?success=true';

      render(<Billing />);

      expect(window.history.replaceState).toHaveBeenCalledWith({}, '', '/billing');
    });

    it('should remove query param after showing canceled toast', () => {
      (window as any).location.search = '?canceled=true';

      render(<Billing />);

      expect(window.history.replaceState).toHaveBeenCalledWith({}, '', '/billing');
    });

    it('should not show toast when no query params', () => {
      (window as any).location.search = '';

      render(<Billing />);

      expect(mockToast).not.toHaveBeenCalled();
    });
  });

  describe('Help Section', () => {
    it('should render help section with support email', () => {
      render(<Billing />);

      expect(screen.getByRole('heading', { name: /need help\?/i, level: 3 })).toBeInTheDocument();
      expect(screen.getByText(/if you have questions about billing/i)).toBeInTheDocument();

      const supportLink = screen.getByRole('link', { name: /support@example\.com/i });
      expect(supportLink).toBeInTheDocument();
      expect(supportLink).toHaveAttribute('href', 'mailto:support@example.com');
    });
  });
});
