import React, { useState } from 'react';
import { Activity, ChevronDown, Globe, LogOut, Menu, Plane, RefreshCw, Shield, User as UserIcon, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useCurrency, type CurrencyCode } from '../context/CurrencyContext.tsx';
import realFlightLogo from '../assets/images/real_flight_logo.jpg';

interface NavbarProps {
  currentView: 'home' | 'booking' | 'my-bookings' | 'verify' | 'admin' | 'flight-status';
  onNavigate: (view: 'home' | 'booking' | 'my-bookings' | 'verify' | 'admin' | 'flight-status') => void;
  onOpenSignIn: () => void;
  onOpenSignUp: () => void;
}

export function Navbar({ currentView, onNavigate, onOpenSignIn, onOpenSignUp }: NavbarProps) {
  const { user, logout } = useAuth();
  const { currency, setCurrency, allCurrencies, rateSource, lastUpdated, isStale, refreshRates } = useCurrency();
  const [currencyDropdownOpen, setCurrencyDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [refreshingFx, setRefreshingFx] = useState(false);
  const [logoImageError, setLogoImageError] = useState(false);

  const handleRefreshRates = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setRefreshingFx(true);
    try {
      await refreshRates();
    } finally {
      setRefreshingFx(false);
    }
  };

  const navLinks: { view: 'home' | 'booking' | 'flight-status' | 'my-bookings' | 'verify' | 'admin'; label: string; mobileLabel?: string; icon?: any }[] = [
    { view: 'home', label: 'Search', mobileLabel: 'Search Flights' },
    { view: 'booking', label: 'Book', mobileLabel: 'Book Flight (5 Steps)' },
    { view: 'flight-status', label: 'Live Status', mobileLabel: 'Live Flight Status', icon: Activity },
    { view: 'my-bookings', label: 'My Bookings', mobileLabel: 'My Bookings' },
    { view: 'verify', label: 'Verify', mobileLabel: 'Verify Ticket' },
    { view: 'admin', label: 'Admin', mobileLabel: 'Admin Portal', icon: Shield },
  ];

  const handleSignOut = () => {
    logout();
    setMobileMenuOpen(false);
    setCurrencyDropdownOpen(false);
    onNavigate('home');
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/95 backdrop-blur-sm shadow-xs">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-3 px-3 sm:px-5 py-3">
        {/* Brand Wordmark & Live Telemetry Quick Badge */}
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 shrink-0">
          <button
            onClick={() => onNavigate('home')}
            className="group flex items-center gap-2 text-left whitespace-nowrap shrink-0 hover:opacity-95 transition-opacity"
          >
            {/* Real Flight Logo Emblem */}
            <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl p-0.5 bg-gradient-to-br from-blue-900 via-sky-600 to-indigo-950 shadow-md shadow-blue-950/20 ring-1 ring-slate-900/10 group-hover:scale-105 transition-transform shrink-0 overflow-hidden flex items-center justify-center">
              {!logoImageError ? (
                <img
                  src={realFlightLogo}
                  alt="AeroWings Real Flight"
                  loading="eager"
                  className="w-full h-full object-cover object-center rounded-[10px]"
                  onError={(e) => {
                    const target = e.currentTarget;
                    if (!target.src.includes('/assets/images/real_flight_logo.jpg')) {
                      target.src = '/assets/images/real_flight_logo.jpg';
                    } else {
                      setLogoImageError(true);
                    }
                  }}
                />
              ) : (
                <div className="w-full h-full rounded-[10px] bg-gradient-to-br from-blue-950 to-sky-700 flex items-center justify-center text-white">
                  <Plane className="w-4 h-4 -rotate-45" />
                </div>
              )}
              <div className="absolute inset-0 rounded-xl ring-1 ring-inset ring-white/30 pointer-events-none" />
            </div>

            {/* Brand Wordmark & Sub-highlight Tagline */}
            <div className="flex flex-col text-left">
              <div className="flex items-center tracking-tight leading-none text-lg sm:text-xl font-black">
                <span className="text-slate-900">Aero</span>
                <span className="text-sky-600 font-extrabold ml-0.5">Wings</span>
              </div>
              <div className="mt-0.5 hidden sm:flex items-center gap-1 leading-none">
                <span className="text-[8px] xl:text-[9px] font-extrabold uppercase tracking-wider text-sky-700 bg-sky-50 px-1.5 py-0.5 rounded border border-sky-200/90">
                  Fly Beyond Boundaries
                </span>
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('flight-status')}
            className={`hidden md:flex items-center gap-1.5 px-2 py-1 rounded-full text-[11px] font-bold border transition-colors whitespace-nowrap shrink-0 ${
              currentView === 'flight-status'
                ? 'bg-blue-900 text-white border-blue-950 shadow-xs'
                : 'bg-emerald-50 text-emerald-900 border-emerald-200 hover:bg-emerald-100'
            }`}
            title="Track Current Live Flights Telemetry"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Live Radar</span>
          </button>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-3 xl:gap-5 text-xs xl:text-[13px] font-semibold text-slate-600 min-w-0">
          {navLinks.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.view;
            return (
              <button
                key={item.view}
                onClick={() => onNavigate(item.view)}
                className={`whitespace-nowrap shrink-0 transition-colors flex items-center gap-1 py-1 border-b-2 ${
                  isActive
                    ? 'border-blue-900 text-blue-900 font-bold'
                    : 'border-transparent hover:text-blue-900'
                }`}
              >
                {Icon && <Icon className="w-3.5 h-3.5 text-slate-500 shrink-0" />}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Section: Currency Selector & User Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* International Currency Selector */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setCurrencyDropdownOpen(!currencyDropdownOpen)}
              className="flex items-center gap-1 px-2 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 text-[11px] sm:text-xs font-bold transition-colors shadow-xs whitespace-nowrap"
              title="Select Display Currency"
            >
              <Globe className="w-3.5 h-3.5 text-blue-900 hidden sm:block shrink-0" />
              <span>{currency.flag}</span>
              <span className="font-mono">{currency.code}</span>
              <ChevronDown className="w-3 h-3 text-slate-400 shrink-0" />
            </button>

            {currencyDropdownOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setCurrencyDropdownOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-64 sm:w-72 max-w-[calc(100vw-1.5rem)] rounded-2xl bg-white border border-slate-200 shadow-2xl py-2 z-50 text-xs animate-in fade-in zoom-in-95 duration-100">
                  <div className="px-3.5 py-2 border-b border-slate-100 flex items-center justify-between">
                    <div>
                      <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                        Select Display Currency
                      </div>
                      <div className="text-[10px] text-slate-500 font-medium">
                        Live rates against USD
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleRefreshRates}
                      title="Refresh current exchange rates"
                      className="p-1 text-slate-400 hover:text-blue-900 transition-colors"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${refreshingFx ? 'animate-spin text-blue-900' : ''}`} />
                    </button>
                  </div>

                  <div className="max-h-64 overflow-y-auto py-1">
                    {allCurrencies.map((c) => (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => {
                          setCurrency(c.code as CurrencyCode);
                          setCurrencyDropdownOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3.5 py-2 text-left hover:bg-slate-50 transition-colors ${
                          currency.code === c.code ? 'bg-blue-50 text-blue-900 font-bold' : 'text-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="text-base">{c.flag}</span>
                          <div className="min-w-0">
                            <div className="font-semibold">{c.code} ({c.symbol})</div>
                            <div className="text-[10px] text-slate-400 truncate">{c.name}</div>
                          </div>
                        </div>
                        <span className="text-[10px] font-mono text-slate-500 shrink-0 ml-2">
                          {c.code === 'USD' ? 'Base 1.00' : `1$ = ${c.rateFromUSD}`}
                        </span>
                      </button>
                    ))}
                  </div>

                  <div className="px-3.5 py-2 mt-1 border-t border-slate-100 bg-slate-50/60 rounded-b-xl space-y-1">
                    <div className="text-[10px] text-slate-600 flex items-center justify-between gap-2">
                      <span className="font-semibold shrink-0">Provider:</span>
                      <span className="truncate">{rateSource}</span>
                    </div>
                    <div className="text-[10px] text-slate-500 flex items-center justify-between">
                      <span>Updated:</span>
                      <span>{new Date(lastUpdated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    {isStale && (
                      <div className="text-[9px] text-amber-700 font-medium">
                        * Operating on cached benchmark exchange rates
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* User Sign In / Sign Up or Signed-in Badge + Prominent Sign Out */}
          {user ? (
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <div className="hidden xl:flex items-center gap-1.5 text-xs text-slate-800 bg-slate-100 border border-slate-200 px-2.5 py-1.5 rounded-lg">
                <UserIcon className="w-3.5 h-3.5 text-blue-900 shrink-0" />
                <span className="font-bold truncate max-w-[110px]">{user.name}</span>
                {user.role === 'admin' && (
                  <span className="text-[9px] text-blue-900 font-extrabold bg-blue-100 border border-blue-200 px-1 py-0.5 rounded shrink-0">
                    ADMIN
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                title="Sign Out"
                className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors whitespace-nowrap shrink-0 shadow-2xs"
                aria-label="Sign Out"
              >
                <LogOut className="w-3.5 h-3.5 shrink-0" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-1.5">
              <button
                onClick={onOpenSignIn}
                className="px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:text-blue-900 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Sign In
              </button>
              <button
                onClick={onOpenSignUp}
                className="px-3 py-1.5 text-xs font-bold text-white bg-blue-900 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 shadow-xs"
              >
                Sign Up
              </button>
            </div>
          )}

          {/* Mobile Navigation Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors shrink-0"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-2 animate-in slide-in-from-top-2 duration-150 shadow-lg">
          {navLinks.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.view;
            return (
              <button
                key={item.view}
                onClick={() => {
                  onNavigate(item.view);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left text-xs font-bold transition-colors ${
                  isActive
                    ? 'bg-blue-50 text-blue-900 border border-blue-200'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2">
                  {Icon && <Icon className="w-4 h-4 text-blue-800" />}
                  <span>{item.mobileLabel || item.label}</span>
                </div>
              </button>
            );
          })}

          {user ? (
            <div className="pt-3 mt-1 border-t border-slate-100 space-y-2.5">
              <div className="flex items-center gap-2 text-xs text-slate-700 px-2">
                <UserIcon className="w-4 h-4 text-blue-900 shrink-0" />
                <span className="font-bold truncate">{user.name}</span>
                <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-600 shrink-0">
                  {user.role}
                </span>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-bold text-xs transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <div className="pt-3 mt-1 border-t border-slate-100 grid grid-cols-2 gap-2 sm:hidden">
              <button
                type="button"
                onClick={() => {
                  onOpenSignIn();
                  setMobileMenuOpen(false);
                }}
                className="py-2.5 px-3 text-xs font-bold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  onOpenSignUp();
                  setMobileMenuOpen(false);
                }}
                className="py-2.5 px-3 text-xs font-bold text-white bg-blue-900 hover:bg-blue-800 rounded-xl transition-colors"
              >
                Sign Up
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
