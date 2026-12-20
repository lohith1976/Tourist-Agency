import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Phone,
  Search,
  User,
  Menu,
  X,
  ChevronDown,
  ShieldCheck,
  LogOut,
  Briefcase,
  MapPin,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiFetch, formatINR } from '../lib/api';

export default function Navbar({ onOpenEnquiry }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState({ destinations: [], packages: [] });
  const [lookupOpen, setLookupOpen] = useState(false);
  const [lookupRef, setLookupRef] = useState('');
  const [lookupResult, setLookupResult] = useState(null);
  const [lookupError, setLookupError] = useState('');
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
    setUserMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!searchOpen) return;
    const timer = setTimeout(async () => {
      try {
        const [dRes, pRes] = await Promise.all([
          apiFetch(`/api/destinations?q=${encodeURIComponent(searchQuery)}`),
          apiFetch(`/api/packages?q=${encodeURIComponent(searchQuery)}`),
        ]);
        setSearchResults({
          destinations: dRes.destinations.slice(0, 6),
          packages: pRes.packages.slice(0, 4),
        });
      } catch {
        // ignore transient search errors
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [searchOpen, searchQuery]);

  async function handleLookup(e) {
    e.preventDefault();
    setLookupError('');
    setLookupResult(null);
    if (!lookupRef.trim()) {
      setLookupError('Please enter an enquiry reference (e.g. PYB-2026-1011).');
      return;
    }
    try {
      const data = await apiFetch(`/api/enquiries/lookup/${encodeURIComponent(lookupRef.trim())}`);
      setLookupResult(data.enquiry);
    } catch (err) {
      setLookupError(err.message);
    }
  }

  function handleSearchSubmit(e) {
    e.preventDefault();
    setSearchOpen(false);
    navigate(`/packages?q=${encodeURIComponent(searchQuery.trim())}`);
  }

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/destinations', label: 'Destinations' },
    { to: '/packages', label: 'Tour Packages' },
    { to: '/domestic-tours', label: 'Domestic Tours' },
    { to: '/international-tours', label: 'International Tours' },
    { to: '/check-itinerary', label: 'Check Itinerary' },
    { to: '/about', label: 'About Us' },
    { to: '/contact', label: 'Contact' },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#F4F6F9]/95 backdrop-blur-md border-b border-[#E2E8F0]">
        {/* Top utility bar */}
        <div className="bg-[#0054A6] text-white/95 text-xs sm:text-[13px]">
          <div className="w-full px-4 sm:px-6 lg:px-10 h-10 flex items-center justify-between whitespace-nowrap">
            <div className="flex items-center gap-3 sm:gap-4">
              <a href="tel:18002099100" className="flex items-center gap-1.5 hover:text-white transition">
                <Phone className="w-3.5 h-3.5 text-[#E6EEF8] shrink-0" />
                <span>1800-2099-100 <span className="hidden sm:inline">(8 AM – 8 PM)</span></span>
              </a>
              <span className="hidden sm:inline text-white/25">|</span>
              <button
                type="button"
                onClick={() => setLookupOpen(true)}
                className="hidden sm:inline-flex items-center gap-1 hover:text-white transition cursor-pointer"
              >
                <Briefcase className="w-3.5 h-3.5 text-[#E6EEF8]" />
                <span>Track Enquiry</span>
              </button>
            </div>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => onOpenEnquiry?.({ type: 'callback' })}
                className="hover:text-white transition cursor-pointer font-medium text-[#E6EEF8]"
              >
                Request Callback
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="inline-flex items-center gap-1 hover:text-white transition cursor-pointer"
              >
                <Search className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Search</span>
              </button>
            </div>
          </div>
        </div>

        {/* Main navigation */}
        <div className="w-full px-4 sm:px-6 lg:px-10 h-[72px] flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <svg width="38" height="38" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <rect width="40" height="40" rx="8" fill="#0054A6" />
              <path d="M14 14V11.5C14 10.12 15.12 9 16.5 9H23.5C24.88 9 26 10.12 26 11.5V14" stroke="#F7B500" strokeWidth="2.4" strokeLinecap="round" />
              <rect x="9" y="14" width="22" height="17" rx="3" stroke="white" strokeWidth="2.4" />
              <path d="M15 14V31M25 14V31" stroke="#F7B500" strokeWidth="2" />
            </svg>
            <div className="leading-none">
              <span className="font-display text-xl sm:text-[22px] font-bold tracking-tight text-[#0054A6] block whitespace-nowrap">
                PackYour<span className="text-[#003B75]">Bags</span>
                <span className="text-[#F7B500]">.</span>
              </span>
              <span className="text-[11px] font-medium text-[#64748B] block whitespace-nowrap mt-0.5">
                Holidays &amp; Tours India
              </span>
            </div>
          </Link>

          <nav className="hidden xl:flex items-center gap-6 2xl:gap-7 text-[14px] font-medium text-[#1E293B] whitespace-nowrap">
            {navLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`hover:text-[#0054A6] transition ${
                  location.pathname === item.to ? 'text-[#0054A6] font-semibold' : ''
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            {user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((v) => !v)}
                  className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#0054A6] text-white text-sm font-medium hover:bg-[#003B75] transition cursor-pointer"
                >
                  <User className="w-4 h-4" />
                  <span className="hidden sm:inline max-w-[110px] truncate">{user.name.split(' ')[0]}</span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-[#E2E8F0] py-2 z-50">
                    <div className="px-4 py-2 border-b border-[#E6EEF8]">
                      <p className="text-sm font-semibold text-[#1E293B] truncate">{user.name}</p>
                      <p className="text-xs text-[#64748B] truncate">{user.email}</p>
                    </div>
                    <Link
                      to="/dashboard"
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#1E293B] hover:bg-[#F4F6F9]"
                    >
                      <Briefcase className="w-4 h-4 text-[#F7B500]" />
                      My Enquiries &amp; Requests
                    </Link>
                    {user.role === 'admin' && (
                      <Link
                        to="/admin"
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#1E293B] hover:bg-[#F4F6F9]"
                      >
                        <ShieldCheck className="w-4 h-4 text-[#0054A6]" />
                        Admin Console
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={logout}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-700 hover:bg-red-50 cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/auth"
                className="px-4 py-2.5 rounded-lg border border-[#0054A6] text-[#0054A6] text-sm font-semibold hover:bg-[#E6EEF8]/40 transition"
              >
                Login
              </Link>
            )}

            <button
              type="button"
              onClick={() => onOpenEnquiry?.({ type: 'travel_enquiry', title: 'Send a Travel Enquiry' })}
              className="hidden sm:inline-flex items-center px-5 py-2.5 rounded-lg bg-[#F7B500] hover:bg-[#E0A400] text-[#003B75] text-sm font-semibold transition whitespace-nowrap cursor-pointer"
            >
              Enquire Now
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="xl:hidden p-1.5 rounded-lg text-[#0054A6] hover:bg-[#E6EEF8]/40 cursor-pointer"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="xl:hidden bg-[#F4F6F9] border-t border-[#E2E8F0] px-4 py-3 space-y-1">
            {navLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="block px-3 py-2.5 rounded-lg text-sm font-medium text-[#1E293B] hover:bg-[#E6EEF8]/50"
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-2 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setLookupOpen(true);
                }}
                className="flex-1 py-2.5 rounded-lg border border-[#0054A6] text-xs font-semibold text-[#0054A6] cursor-pointer"
              >
                Track Enquiry
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenEnquiry?.({ type: 'travel_enquiry', title: 'Send a Travel Enquiry' });
                }}
                className="flex-1 py-2.5 rounded-lg bg-[#F7B500] text-[#003B75] text-xs font-semibold text-center cursor-pointer"
              >
                Enquire Now
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Search Overlay */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 bg-[#0054A6]/60 backdrop-blur-sm flex items-start justify-center pt-16 px-4">
          <div className="bg-[#F4F6F9] w-full max-w-2xl rounded-xl shadow-xl border border-[#E2E8F0] overflow-hidden">
            <form onSubmit={handleSearchSubmit} className="flex items-center gap-3 px-5 py-4 bg-white border-b border-[#E2E8F0]">
              <Search className="w-5 h-5 text-[#F7B500]" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder='Search Indian & international destinations (e.g. "Kashmir", "Munnar", "Bali")...'
                className="flex-1 text-sm outline-none text-[#1E293B] placeholder:text-[#64748B]"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#0054A6] text-white text-xs font-semibold hover:bg-[#003B75] transition cursor-pointer"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-1.5 rounded-lg hover:bg-[#E6EEF8]/50 text-[#1E293B] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </form>

            <div className="p-5 max-h-[65vh] overflow-y-auto space-y-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-3">
                  {searchQuery ? 'Matching Destinations' : 'Curated Destinations'}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {searchResults.destinations.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        navigate(`/destinations/${d.slug}`);
                      }}
                      className="flex items-center gap-2.5 p-2 rounded-lg bg-white border border-[#E2E8F0] hover:border-[#0054A6] text-left transition cursor-pointer"
                    >
                      <img src={d.image_url} alt={d.name} className="w-10 h-10 rounded object-cover shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#1E293B] truncate">{d.name}</p>
                        <p className="text-[11px] text-[#64748B] truncate">{d.sub_region}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {searchResults.packages.length > 0 && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-3">
                    Matching Tour Packages
                  </p>
                  <div className="space-y-2">
                    {searchResults.packages.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setSearchOpen(false);
                          navigate(`/packages/${p.slug}`);
                        }}
                        className="w-full flex items-center justify-between gap-3 p-3 rounded-lg bg-white border border-[#E2E8F0] hover:border-[#0054A6] text-left transition cursor-pointer"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#1E293B] truncate">{p.title}</p>
                          <p className="text-xs text-[#64748B] flex items-center gap-1.5 mt-0.5">
                            <MapPin className="w-3.5 h-3.5 text-[#F7B500]" />
                            {p.destination_name} · {p.duration_nights}N/{p.duration_days}D
                          </p>
                        </div>
                        <span className="text-sm font-bold text-[#0054A6] shrink-0">
                          {formatINR(p.price_per_adult)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Enquiry Lookup Modal */}
      {lookupOpen && (
        <div className="fixed inset-0 z-50 bg-[#0054A6]/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-xl shadow-xl border border-[#E2E8F0] p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-2xl font-bold text-[#0054A6]">Track Your Enquiry</h3>
              <button
                type="button"
                onClick={() => setLookupOpen(false)}
                className="p-1.5 rounded-lg hover:bg-[#F4F6F9] text-[#1E293B] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleLookup} className="space-y-3">
              <input
                type="text"
                value={lookupRef}
                onChange={(e) => setLookupRef(e.target.value)}
                placeholder="Enter Enquiry Ref (e.g. PYB-2026-1011)"
                className="w-full px-4 py-2.5 rounded-lg border border-[#CBD5E1] focus:border-[#0054A6] outline-none text-sm"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-[#0054A6] text-white font-semibold text-sm hover:bg-[#003B75] transition cursor-pointer"
              >
                Check Status
              </button>
            </form>
            {lookupError && <p className="mt-3 text-sm text-red-700">{lookupError}</p>}
            {lookupResult && (
              <div className="mt-4 p-4 rounded-lg bg-[#F4F6F9] border border-[#E2E8F0] space-y-1.5 text-sm">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#0054A6]">{lookupResult.enquiry_ref}</span>
                  <span className="px-2.5 py-0.5 rounded bg-[#E6EEF8] text-[#0054A6] text-xs font-semibold">
                    {lookupResult.status}
                  </span>
                </div>
                <p className="font-medium text-[#1E293B]">
                  {lookupResult.package_title || lookupResult.destination_name || 'Custom Travel Request'}
                </p>
                {lookupResult.travel_date && (
                  <p className="text-[#64748B] text-xs">Travel Date: {lookupResult.travel_date}</p>
                )}
                {lookupResult.preferred_callback_time && (
                  <p className="text-[#64748B] text-xs">Callback Slot: {lookupResult.preferred_callback_time}</p>
                )}
                {lookupResult.custom_suggestions && (
                  <p className="text-xs text-[#0054A6] pt-1 font-medium">
                    Expert Note: {lookupResult.custom_suggestions}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
