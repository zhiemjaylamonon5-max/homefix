import { describe, expect, it } from 'vitest';
import {
  calculateBookingQuote,
  canTransitionBookingStatus,
} from '../src/utils/bookingCalc';
import { formatCurrency, sanitizeSearchTerm } from '../src/utils/format';

describe('HomeFix Business Logic - Unit Tests', () => {
  it('calculates itemized subtotal, 5% service fee, and total accurately', () => {
    const result = calculateBookingQuote([
      { name: 'Faucet & Pipe Leak Repair', unitPrice: 45, quantity: 2 },
      { name: 'Outlet & Switch Replacement', unitPrice: 40, quantity: 1 },
    ]);

    expect(result.itemsCount).toBe(3);
    expect(result.subtotal).toBe(130);
    expect(result.serviceFee).toBe(6.5);
    expect(result.total).toBe(136.5);
  });

  it('rejects empty service lists, negative prices, and non-integer quantities', () => {
    expect(() => calculateBookingQuote([])).toThrow();
    expect(() =>
      calculateBookingQuote([{ name: 'Leak Repair', unitPrice: -10, quantity: 1 }])
    ).toThrow();
    expect(() =>
      calculateBookingQuote([{ name: 'Leak Repair', unitPrice: 50, quantity: 0 }])
    ).toThrow();
    expect(() =>
      calculateBookingQuote([{ name: 'Leak Repair', unitPrice: 50, quantity: 1.5 }])
    ).toThrow();
  });

  it('enforces valid booking status transitions', () => {
    expect(canTransitionBookingStatus('pending', 'accepted')).toBe(true);
    expect(canTransitionBookingStatus('pending', 'cancelled')).toBe(true);
    expect(canTransitionBookingStatus('accepted', 'in_progress')).toBe(true);
    expect(canTransitionBookingStatus('in_progress', 'completed')).toBe(true);

    expect(canTransitionBookingStatus('pending', 'completed')).toBe(false);
    expect(canTransitionBookingStatus('completed', 'pending')).toBe(false);
    expect(canTransitionBookingStatus('cancelled', 'accepted')).toBe(false);
  });

  it('formats currency and sanitizes search terms safely', () => {
    expect(formatCurrency(125.5)).toBe('$125.50');
    expect(formatCurrency(null)).toBe('$0.00');
    expect(sanitizeSearchTerm('  plumbing, (sink)   repair ')).toBe('plumbing sink repair');
  });
});
