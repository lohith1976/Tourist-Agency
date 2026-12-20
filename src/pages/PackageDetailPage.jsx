import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Star,
  Plane,
  Hotel,
  Camera,
  FileCheck2,
  Utensils,
  UserCheck,
  Share2,
  ChevronDown,
  Check,
  X,
  MapPin,
  PhoneCall,
  Send,
  Compass,
} from 'lucide-react';
import { apiFetch, formatINR, trackRecentPackage } from '../lib/api';
import { useAuth } from '../context/AuthContext';

export default function PackageDetailPage({ onOpenEnquiry }) {
  const { slug } = useParams();
  const { user } = useAuth();

  const [pkg, setPkg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('itinerary');
  const [openDays, setOpenDays] = useState([1, 2]);
  const [copied, setCopied] = useState(false);
  const [tourType, setTourType] = useState('Value');

  // Sidebar quick callback form
  const [cbForm, setCbForm] = useState({ name: '', phone: '', email: '', preferred_callback_time: 'Morning (10 AM – 1 PM)' });
  const [cbRef, setCbRef] = useState('');
  const [cbError, setCbError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    apiFetch(`/api/packages/${slug}`)
      .then((d) => {
        setPkg(d.package);
        setTourType(d.package.tier || 'Value');
        trackRecentPackage(d.package);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    if (user) {
      setCbForm((f) => ({
        ...f,
        name: f.name || user.name || '',
        email: f.email || user.email || '',
        phone: f.phone || user.phone || '',
      }));
    }
  }, [user]);

  if (loading) {
    return (
      <div className="w-full px-4 sm:px-6 lg:px-10 py-12 space-y-6">
        <div className="h-96 rounded-xl bg-[#E6EEF8] animate-pulse" />
      </div>
    );
  }

  if (error || !pkg) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="font-display text-3xl font-bold text-[#0054A6] mb-2">Package Not Found</h1>
        <p className="text-sm text-[#64748B] mb-6">{error}</p>
        <Link to="/packages" className="px-5 py-2.5 rounded-lg bg-[#0054A6] text-white text-sm font-semibold">
          Browse Tour Packages
        </Link>
      </div>
    );
  }

  const gallery = pkg.gallery?.length
    ? pkg.gallery
    : ['https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1200&q=80'];

  const indicativePrice =
    tourType === 'Premium' ? Math.round(pkg.price_per_adult * 1.12) : pkg.price_per_adult;

  async function handleSidebarCallback(e) {
    e.preventDefault();
    setCbError('');
    try {
      const data = await apiFetch('/api/enquiries', {
        method: 'POST',
        body: JSON.stringify({
          type: 'callback',
          package_id: pkg.id,
          destination_name: pkg.destination_name,
          name: cbForm.name || 'Website Guest',
          phone: cbForm.phone,
          email: cbForm.email,
          preferred_callback_time: cbForm.preferred_callback_time,
          message: `Callback request for ${pkg.title} (${tourType} Tier)`,
        }),
      });
      setCbRef(data.enquiry.enquiry_ref);
    } catch (err) {
      setCbError(err.message);
    }
  }

  function handleShare() {
    navigator.clipboard?.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="w-[94%] max-w-[1720px] mx-auto py-8">
      {/* Breadcrumb */}
      <nav className="text-xs text-[#64748B] flex flex-wrap items-center gap-2 mb-5">
        <Link to="/" className="hover:text-[#0054A6]">Home</Link>
        <span>/</span>
        <Link to={`/destinations/${pkg.destination_slug}`} className="hover:text-[#0054A6]">
          {pkg.destination_name}
        </Link>
        <span>/</span>
        <span className="text-[#0054A6] font-semibold truncate">{pkg.title}</span>
      </nav>

      {/* Gallery */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
        <div className="md:col-span-2 h-64 sm:h-80 rounded-xl overflow-hidden bg-[#E6EEF8]">
          <img src={gallery[0]} alt={pkg.title} className="w-full h-full object-cover" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-1 gap-3 h-32 md:h-80">
          <div className="rounded-xl overflow-hidden bg-[#E6EEF8]">
            <img src={gallery[1] || gallery[0]} alt={pkg.title} className="w-full h-full object-cover" />
          </div>
          <div className="rounded-xl overflow-hidden bg-[#E6EEF8]">
            <img src={gallery[2] || gallery[0]} alt={pkg.title} className="w-full h-full object-cover" />
          </div>
        </div>
      </div>

      {/* Main 2-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left Content */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-[#E2E8F0] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded bg-[#0054A6] text-white text-xs font-semibold">
                  {pkg.duration_nights} Nights / {pkg.duration_days} Days
                </span>
                <span className="px-3 py-1 rounded bg-[#F4F6F9] border border-[#E2E8F0] text-xs font-semibold text-[#0054A6]">
                  {pkg.tour_mode}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-amber-50 text-amber-800 text-xs font-semibold">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  {pkg.rating} ({pkg.review_count} reviews)
                </span>
              </div>

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2E8F0] text-xs font-semibold text-[#0054A6] hover:bg-[#F4F6F9] cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                {copied ? 'Link Copied!' : 'Share'}
              </button>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0054A6] leading-tight">
              {pkg.title}
            </h1>
            <p className="text-sm text-[#64748B] mt-2 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#0054A6]" />
              {pkg.cities_breakdown?.join(' · ')}
            </p>

            {/* 6 Inclusion Badges */}
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 mt-6 pt-5 border-t border-[#E6EEF8]">
              {[
                { label: 'Flights', icon: Plane, ok: pkg.flight_included },
                { label: 'Hotels', icon: Hotel, ok: true },
                { label: 'Sightseeing', icon: Camera, ok: pkg.sightseeing_included },
                { label: 'Visa', icon: FileCheck2, ok: pkg.visa_included },
                { label: 'Meals', icon: Utensils, ok: pkg.meals_included },
                { label: 'Tour Manager', icon: UserCheck, ok: pkg.tour_manager_included },
              ].map((inc) => {
                const Icon = inc.icon;
                return (
                  <div
                    key={inc.label}
                    className={`flex flex-col items-center p-2.5 rounded-xl text-center ${
                      inc.ok ? 'bg-[#F4F6F9] text-[#0054A6]' : 'bg-gray-50 text-[#B5C0C7] line-through'
                    }`}
                  >
                    <Icon className={`w-5 h-5 mb-1 ${inc.ok ? 'text-[#0054A6]' : 'text-[#CBD5E1]'}`} />
                    <span className="text-[11px] font-semibold">{inc.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Tabs: Itinerary, Inclusions, Summary */}
          <div className="bg-white rounded-xl border border-[#E2E8F0] overflow-hidden">
            <div className="flex flex-wrap border-b border-[#E2E8F0] px-4 sm:px-6 pt-3 gap-4 sm:gap-6">
              {[
                { id: 'itinerary', label: 'Itinerary' },
                { id: 'inclusions', label: 'Inclusions & Exclusions' },
                { id: 'summary', label: 'Trip Summary' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`pb-3 text-xs sm:text-sm font-semibold border-b-2 whitespace-nowrap transition cursor-pointer ${
                    activeTab === t.id
                      ? 'border-[#0054A6] text-[#0054A6]'
                      : 'border-transparent text-[#64748B] hover:text-[#0054A6]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="p-6 sm:p-8">
              {activeTab === 'itinerary' && (
                <div className="space-y-4">
                  {pkg.highlights?.length > 0 && (
                    <div className="p-4 rounded-xl bg-[#F4F6F9] border border-[#E2E8F0] mb-6">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#0054A6] mb-2">
                        Tour Highlights
                      </p>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#1E293B]">
                        {pkg.highlights.map((h) => (
                          <li key={h} className="flex items-start gap-2">
                            <Check className="w-4 h-4 text-[#0054A6] shrink-0" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {(pkg.itinerary || []).map((day) => {
                    const isOpen = openDays.includes(day.day);
                    return (
                      <div key={day.day} className="border border-[#E2E8F0] rounded-xl overflow-hidden">
                        <button
                          type="button"
                          onClick={() =>
                            setOpenDays((prev) =>
                              isOpen ? prev.filter((d) => d !== day.day) : [...prev, day.day]
                            )
                          }
                          className="w-full px-5 py-4 bg-[#F4F6F9] flex items-center justify-between text-left cursor-pointer"
                        >
                          <div className="flex items-center gap-3">
                            <span className="px-2.5 py-1 rounded bg-[#0054A6] text-white text-xs font-bold">
                              Day {day.day}
                            </span>
                            <span className="font-semibold text-sm text-[#1E293B]">{day.title}</span>
                          </div>
                          <ChevronDown
                            className={`w-4 h-4 text-[#64748B] transition ${isOpen ? 'rotate-180' : ''}`}
                          />
                        </button>
                        {isOpen && (
                          <div className="p-5 text-sm text-[#64748B] space-y-3 bg-white">
                            <p className="leading-relaxed text-[#1E293B]">{day.description}</p>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 text-xs">
                              <div className="p-2.5 rounded-lg bg-[#F4F6F9]">
                                <span className="font-semibold text-[#0054A6] block">Transfer</span>
                                {day.transfer}
                              </div>
                              <div className="p-2.5 rounded-lg bg-[#F4F6F9]">
                                <span className="font-semibold text-[#0054A6] block">Hotel</span>
                                {day.hotel}
                              </div>
                              <div className="p-2.5 rounded-lg bg-[#F4F6F9]">
                                <span className="font-semibold text-[#0054A6] block">Meals</span>
                                {day.meal}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {activeTab === 'inclusions' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#0054A6] mb-3">
                      What’s Included
                    </h3>
                    <ul className="space-y-2.5 text-sm text-[#1E293B]">
                      {(pkg.inclusions || []).map((inc) => (
                        <li key={inc} className="flex items-start gap-2.5">
                          <Check className="w-4 h-4 text-[#0054A6] shrink-0 mt-0.5" />
                          <span>{inc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#1E293B] mb-3">
                      Exclusions
                    </h3>
                    <ul className="space-y-2.5 text-sm text-[#64748B]">
                      {(pkg.exclusions || []).map((exc) => (
                        <li key={exc} className="flex items-start gap-2.5">
                          <X className="w-4 h-4 text-[#C76B45] shrink-0 mt-0.5" />
                          <span>{exc}</span>
                        </li>
                      ))}
                    </ul>
                    {pkg.visa_info && (
                      <div className="mt-5 p-4 rounded-xl bg-[#F4F6F9] border border-[#E2E8F0] text-xs text-[#1E293B]">
                        <strong className="block mb-1">Visa Information:</strong>
                        {pkg.visa_info}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'summary' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {(pkg.itinerary || []).map((d) => (
                    <div key={d.day} className="p-4 rounded-xl border border-[#E2E8F0] bg-[#F4F6F9]/60">
                      <p className="text-xs font-bold text-[#0054A6] mb-1">Day {d.day}</p>
                      <p className="font-semibold text-sm text-[#1E293B] mb-1">{d.title}</p>
                      <p className="text-xs text-[#64748B]">Stay: {d.hotel}</p>
                      <p className="text-xs text-[#64748B]">Meals: {d.meal}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Sticky Enquiry & Expert Sidebar (No Online Booking) */}
        <aside className="space-y-5 lg:sticky lg:top-24">
          <div className="bg-white rounded-xl border border-[#E2E8F0] p-6 shadow-sm space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-2">
                Indicative Tour Tier
              </p>
              <div className="grid grid-cols-2 gap-2">
                {['Value', 'Premium'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTourType(t)}
                    className={`py-2 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                      tourType === t
                        ? 'bg-[#0054A6] text-white border-[#0054A6]'
                        : 'border-[#CBD5E1] text-[#0054A6] hover:border-[#0054A6]'
                    }`}
                  >
                    {t} {t === 'Premium' ? '(+12%)' : ''}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-[#E6EEF8]">
              {pkg.discount_percent > 0 && (
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm text-[#64748B] line-through">
                    {formatINR(pkg.mrp_per_adult)}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#F7B500] text-[#003B75] text-xs font-bold">
                    {pkg.discount_percent}% OFF
                  </span>
                </div>
              )}
              <p className="text-3xl font-bold text-[#0054A6]">{formatINR(indicativePrice)}</p>
              <p className="text-xs text-[#64748B]">indicative price per adult (twin sharing)</p>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() =>
                  onOpenEnquiry?.({
                    type: 'travel_enquiry',
                    package_id: pkg.id,
                    package_title: pkg.title,
                    destination_name: pkg.destination_name,
                    title: 'Enquire About This Package',
                  })
                }
                className="w-full py-3 rounded-lg bg-[#F7B500] hover:bg-[#E0A400] text-[#003B75] font-semibold text-sm transition cursor-pointer flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" /> Enquire Now
              </button>

              <button
                type="button"
                onClick={() =>
                  onOpenEnquiry?.({
                    type: 'callback',
                    package_id: pkg.id,
                    package_title: pkg.title,
                    destination_name: pkg.destination_name,
                    title: 'Request a Callback',
                  })
                }
                className="w-full py-3 rounded-lg bg-[#0054A6] hover:bg-[#003B75] text-white font-semibold text-sm transition cursor-pointer flex items-center justify-center gap-2"
              >
                <PhoneCall className="w-4 h-4" /> Request a Callback
              </button>

              <Link
                to={`/check-itinerary?destination=${encodeURIComponent(pkg.destination_name)}`}
                className="w-full py-3 rounded-lg border border-[#0054A6] text-[#0054A6] hover:bg-[#E6EEF8]/50 font-semibold text-sm transition flex items-center justify-center gap-2"
              >
                <Compass className="w-4 h-4" /> Get Customised Itinerary
              </Link>
            </div>
          </div>

          {/* Talk to Our Travel Expert Inline Form */}
          <div className="bg-white rounded-xl border border-[#E2E8F0] p-6 space-y-3">
            <h3 className="font-display text-lg font-bold text-[#0054A6]">
              Talk to Our Travel Expert
            </h3>
            <p className="text-xs text-[#64748B]">
              Call <strong className="text-[#0054A6]">1800-2099-100</strong> or leave your number below.
            </p>
            {cbRef ? (
              <div className="p-3 rounded-lg bg-[#E6EEF8] text-xs text-[#0054A6] font-semibold">
                Callback requested! Reference: <strong>{cbRef}</strong>
              </div>
            ) : (
              <form onSubmit={handleSidebarCallback} className="space-y-2.5">
                <input
                  type="text"
                  required
                  value={cbForm.name}
                  onChange={(e) => setCbForm({ ...cbForm, name: e.target.value })}
                  placeholder="Your Name *"
                  className="w-full px-3.5 py-2 rounded-lg border border-[#CBD5E1] text-xs outline-none focus:border-[#0054A6]"
                />
                <input
                  type="tel"
                  required
                  value={cbForm.phone}
                  onChange={(e) => setCbForm({ ...cbForm, phone: e.target.value })}
                  placeholder="Mobile No. *"
                  className="w-full px-3.5 py-2 rounded-lg border border-[#CBD5E1] text-xs outline-none focus:border-[#0054A6]"
                />
                <select
                  value={cbForm.preferred_callback_time}
                  onChange={(e) => setCbForm({ ...cbForm, preferred_callback_time: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#CBD5E1] text-xs outline-none focus:border-[#0054A6]"
                >
                  <option>Morning (10 AM – 1 PM)</option>
                  <option>Afternoon (1 PM – 5 PM)</option>
                  <option>Evening (5 PM – 8 PM)</option>
                  <option>Anytime</option>
                </select>
                {cbError && <p className="text-xs text-red-600">{cbError}</p>}
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-lg bg-[#0054A6] hover:bg-[#003B75] text-white text-xs font-semibold transition cursor-pointer"
                >
                  Request Expert Call
                </button>
              </form>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
