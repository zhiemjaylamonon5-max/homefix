import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, CreditCard, User, Search, Wrench } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export interface WorkspaceNavItem {
  key: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  onClick?: () => void;
  to?: string;
  active?: boolean;
}

interface WorkspaceShellProps {
  title: string;
  subtitle: string;
  roleLabel: string;
  actions?: React.ReactNode;
  sectionItems?: WorkspaceNavItem[];
  children: React.ReactNode;
}

export function WorkspaceShell({
  title,
  subtitle,
  roleLabel,
  actions,
  sectionItems,
  children,
}: WorkspaceShellProps) {
  const location = useLocation();
  const { profile } = useAuth();

  const globalItems: WorkspaceNavItem[] = [
    {
      key: 'overview',
      label: 'Overview',
      icon: LayoutDashboard,
      to: '/dashboard',
      active:
        location.pathname === '/customer' ||
        location.pathname === '/technician' ||
        location.pathname === '/admin',
    },
    {
      key: 'payments',
      label: 'Payments',
      icon: CreditCard,
      to: '/payments',
      active: location.pathname === '/payments',
    },
    {
      key: 'profile',
      label: 'Profile',
      icon: User,
      to: '/profile',
      active: location.pathname === '/profile',
    },
  ];

  const marketplaceShortcuts: WorkspaceNavItem[] = [
    {
      key: 'browse-services',
      label: 'Service Catalog',
      icon: Wrench,
      to: '/services',
    },
    {
      key: 'find-technicians',
      label: 'Find Technicians',
      icon: Search,
      to: '/technicians',
    },
  ];

  return (
    <div className="bg-[var(--hf-bg-subtle)] min-h-[calc(100vh-4rem)]">
      {/* Top Workspace Header Band */}
      <div className="bg-[var(--hf-card)] border-b border-[var(--hf-border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--hf-accent-text)]">
              {roleLabel}
            </p>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[var(--hf-text)] tracking-tight">
              {title}
            </h1>
            <p className="mt-1 text-sm text-[var(--hf-text-secondary)]">{subtitle}</p>
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
        </div>
      </div>

      {/* Main Two-Zone Workspace */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Left Navigation Rail (Desktop) */}
          <aside className="hidden lg:block w-56 shrink-0 sticky top-24 space-y-6">
            {sectionItems && sectionItems.length > 0 && (
              <div>
                <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-[var(--hf-text-muted)] mb-2">
                  Workspace
                </p>
                <nav className="space-y-1" aria-label="Workspace sections">
                  {sectionItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={item.onClick}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer text-left ${
                          item.active
                            ? 'bg-[var(--hf-accent-soft)] text-[var(--hf-accent-text)] font-semibold'
                            : 'text-[var(--hf-text-secondary)] hover:bg-[var(--hf-card)] hover:text-[var(--hf-text)]'
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>
            )}

            <div>
              <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-[var(--hf-text-muted)] mb-2">
                Account
              </p>
              <nav className="space-y-1" aria-label="Account navigation">
                {globalItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.key}
                      to={item.to ?? '/dashboard'}
                      className={`flex items-center gap-2.5 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                        item.active
                          ? 'bg-[var(--hf-accent-soft)] text-[var(--hf-accent-text)] font-semibold'
                          : 'text-[var(--hf-text-secondary)] hover:bg-[var(--hf-card)] hover:text-[var(--hf-text)]'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            {profile?.role === 'customer' && (
              <div>
                <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-[var(--hf-text-muted)] mb-2">
                  Marketplace
                </p>
                <nav className="space-y-1" aria-label="Marketplace shortcuts">
                  {marketplaceShortcuts.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.key}
                        to={item.to ?? '/services'}
                        className="flex items-center gap-2.5 px-3 py-2 text-sm font-medium text-[var(--hf-text-secondary)] hover:bg-[var(--hf-card)] hover:text-[var(--hf-text)] rounded-lg transition-colors"
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    );
                  })}
                </nav>
              </div>
            )}
          </aside>

          {/* Mobile Section Strip */}
          {sectionItems && sectionItems.length > 0 && (
            <div className="lg:hidden w-full overflow-x-auto pb-1">
              <div className="inline-flex items-center gap-1.5 border-b border-[var(--hf-border)] w-full">
                {sectionItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={item.onClick}
                      className={`inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                        item.active
                          ? 'border-[var(--hf-accent)] text-[var(--hf-accent-text)] font-semibold'
                          : 'border-transparent text-[var(--hf-text-secondary)] hover:text-[var(--hf-text)]'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Main Operational Content */}
          <div className="flex-1 min-w-0 w-full space-y-6">{children}</div>
        </div>
      </div>
    </div>
  );
}
