import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Menu,
  Bell,
  AlertTriangle,
  Target,
  Settings,
  LogOut,
  ChevronDown,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getInitials, formatCurrency } from '../../utils/formatters';
import api from '../../api/axios';

const ROUTE_TITLES = {
  '/dashboard': { title: 'Dashboard', subtitle: 'Overview of your financial health' },
  '/transactions': { title: 'Transactions', subtitle: 'All income and expense activity' },
  '/income': { title: 'Income', subtitle: 'Track and manage your earnings' },
  '/expenses': { title: 'Expenses', subtitle: 'Monitor your spending across categories' },
  '/budgets': { title: 'Budgets', subtitle: 'Monthly category spending limits' },
  '/goals': { title: 'Savings Goals', subtitle: 'Plan and fund your financial milestones' },
  '/reports': { title: 'Reports & Analytics', subtitle: 'Trends, comparisons and insights' },
  '/settings': { title: 'Profile & Settings', subtitle: 'Account details, currency and security' },
};

export default function TopHeader({ onMenuOpen }) {
  const { user, currency, logout } = useAuth();
  const { pathname } = useLocation();
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [alerts, setAlerts] = useState([]);

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const pageMeta = ROUTE_TITLES[pathname] || { title: 'FinTrack', subtitle: '' };

  useEffect(() => {
    let active = true;
    const fetchAlerts = async () => {
      try {
        const now = new Date();
        const { data } = await api.get('/dashboard/alerts', {
          params: { month: now.getMonth() + 1, year: now.getFullYear() },
        });
        if (active && Array.isArray(data?.alerts)) {
          setAlerts(data.alerts);
        }
      } catch {
        // Silent fallback if alerts endpoint isn't reachable yet
      }
    };
    fetchAlerts();
    return () => {
      active = false;
    };
  }, [pathname]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-[#E2E8F0] bg-white/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuOpen}
          aria-label="Open navigation menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#111827] hover:bg-[#F8FAFC] lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <h1 className="truncate text-lg font-semibold text-[#111827] sm:text-xl">
            {pageMeta.title}
          </h1>
          {pageMeta.subtitle && (
            <p className="hidden truncate text-xs text-[#64748B] sm:block">
              {pageMeta.subtitle}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {/* Notifications dropdown */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            aria-label="Notifications"
            className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#111827] transition-colors"
          >
            <Bell className="h-[18px] w-[18px]" />
            {alerts.length > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-2 w-2">
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#F59E0B]" />
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-xl border border-[#E2E8F0] bg-white shadow-lg z-40">
              <div className="flex items-center justify-between border-b border-[#E2E8F0] px-4 py-3">
                <span className="text-sm font-semibold text-[#111827]">Notifications</span>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-[#64748B]">
                  {alerts.length}
                </span>
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                {alerts.length === 0 ? (
                  <div className="flex flex-col items-center justify-center px-4 py-8 text-center">
                    <CheckCircle2 className="h-7 w-7 text-[#16A34A]" />
                    <p className="mt-2 text-sm font-medium text-[#111827]">All caught up</p>
                    <p className="mt-0.5 text-xs text-[#64748B]">
                      Your budgets and goals are on track.
                    </p>
                  </div>
                ) : (
                  alerts.map((alert, index) => (
                    <Link
                      key={index}
                      to={alert.type === 'goal' ? '/goals' : '/budgets'}
                      onClick={() => setNotifOpen(false)}
                      className="flex items-start gap-3 px-4 py-3 hover:bg-[#F8FAFC] transition-colors"
                    >
                      <div
                        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                          alert.severity === 'danger'
                            ? 'bg-red-50 text-[#DC2626]'
                            : alert.severity === 'warning'
                            ? 'bg-amber-50 text-[#F59E0B]'
                            : 'bg-emerald-50 text-[#16A34A]'
                        }`}
                      >
                        {alert.type === 'goal' ? (
                          <Target className="h-4 w-4" />
                        ) : (
                          <AlertTriangle className="h-4 w-4" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-[#111827]">{alert.title}</p>
                        <p className="mt-0.5 text-xs text-[#64748B]">
                          {alert.message}
                          {alert.amount !== undefined
                            ? ` (${formatCurrency(alert.amount, currency)})`
                            : ''}
                        </p>
                      </div>
                    </Link>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User profile dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            className="flex items-center gap-2.5 rounded-xl border border-[#E2E8F0] bg-white py-1 pl-1.5 pr-2.5 hover:bg-[#F8FAFC] transition-colors"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#DCFCE7] text-xs font-semibold text-[#15803D]">
              {getInitials(user?.name)}
            </div>
            <div className="hidden text-left sm:block">
              <p className="max-w-[130px] truncate text-xs font-semibold text-[#111827]">
                {user?.name || 'User'}
              </p>
              <p className="max-w-[130px] truncate text-[11px] text-[#64748B]">
                {currency} Account
              </p>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-[#64748B]" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-xl border border-[#E2E8F0] bg-white py-1.5 shadow-lg z-40">
              <div className="border-b border-[#E2E8F0] px-3.5 py-2.5">
                <p className="truncate text-sm font-semibold text-[#111827]">{user?.name}</p>
                <p className="truncate text-xs text-[#64748B]">{user?.email}</p>
              </div>
              <Link
                to="/settings"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-[#111827] hover:bg-[#F8FAFC]"
              >
                <Settings className="h-4 w-4 text-[#64748B]" />
                Profile & Settings
              </Link>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  logout();
                }}
                className="flex w-full items-center gap-2.5 px-3.5 py-2 text-sm text-[#DC2626] hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
