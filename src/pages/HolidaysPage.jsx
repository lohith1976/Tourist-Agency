import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ArrowRight, Clock, Sparkles } from 'lucide-react';
import { apiFetch, formatINR, getRecentPackages } from '../lib/api';
import PackageCard from '../components/PackageCard';

export default function HolidaysPage({ onOpenEnquiry }) {
  const [packages, setPackages] = useState([]);
  const [recent, setRecent] = useState([]);
  const [lead, setLead] = useState({
    name: '',
    phone: '',
    email: '',
    destination_name: '',
    message: '',
  });
  const [leadSuccess, setLeadSuccess] = useState(false);
  const [leadError, setLeadError] = useState('');

  useEffect(() => {
    setRecent(getRecentPackages());
    apiFetch('/api/packages')
      .then((d) => setPackages(d.packages))
      .catch(() => {});
  }, []);

  async function handleLeadSubmit(e) {
    e.preventDefault();
    setLeadError('');
    try {
      await apiFetch('/api/enquiries', {
        method: 'POST',
        body: JSON.stringify({ ...lead, type: 'holiday_finder' }),
      });
      setLeadSuccess(true);
      setLead({ name: '', phone: '', email: '', destination_name: '', message: '' });
    } catch (err) {
      setLeadError(err.message);
    }
  }

  const international = packages.filter((p) => p.region_type === 'international').slice(0, 3);
  const domestic = packages.filter((p) => p.region_type === 'domestic').slice(0, 3);

  return (
    <div className="w-full px-4 sm:px-6 lg:px-10 py-10 space-y-14">
      {/* Header */}
      <div className="bg-[#0054A6] text-white rounded-xl p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] text-[#E6EEF8] font-semibold mb-2">
            <Sparkles className="w-4 h-4" /> Holidays Hub
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold mb-3">
            Group Departures & Customised Holidays
          </h1>
          <p className="text-white/80 text-sm sm:text-base">
            Compare escorted group tours with dedicated Indian Tour Managers or build a private holiday
            at your own pace.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/packages?region=international"
            className="px-5 py-3 rounded-xl bg-[#F7B500] hover:bg-[#E0A400] text-[#003B75] text-sm font-semibold transition"
          >
            International Holidays
          </Link>
          <Link
            to="/packages?region=domestic"
            className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-semibold transition"
          >
            India Holidays
          </Link>
        </div>
      </div>

      {/* Recently Viewed */}
      {recent.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-5 h-5 text-[#F7B500]" />
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0054A6]">
              Recently Viewed Packages
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {recent.slice(0, 3).map((r) => (
              <Link
                key={r.slug}
                to={`/packages/${r.slug}`}
                className="flex items-center gap-4 p-3 rounded-2xl bg-white border border-[#E2E8F0] hover:border-[#F7B500] transition"
              >
                <img
                  src={r.image || 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=400&q=80'}
                  alt={r.title}
                  className="w-20 h-20 rounded-xl object-cover shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#F7B500]">{r.destination_name}</p>
                  <p className="font-semibold text-sm text-[#0054A6] line-clamp-1">{r.title}</p>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    {r.duration_nights}N/{r.duration_days}D · {formatINR(r.price_per_adult)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* International */}
      <section>
        <div className="flex items-end justify-between mb-6">
          <h2 className="font-display text-3xl font-bold text-[#0054A6]">International Escapes</h2>
          <Link
            to="/packages?region=international"
            className="text-sm font-semibold text-[#F7B500] flex items-center gap-1 hover:underline"
          >
            See all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {international.map((pkg) => (
            <PackageCard
              key={pkg.id}
              pkg={pkg}
              onEnquire={(p) =>
                onOpenEnquiry?.({ type: 'package', package_id: p.id, package_title: p.title, destination_name: p.destination_name })
              }
            />
          ))}
        </div>
      </section>

      {/* Domestic */}
      <section>
        <div className="flex items-end justify-between mb-6">
          <h2 className="font-display text-3xl font-bold text-[#0054A6]">India & Around</h2>
          <Link
            to="/packages?region=domestic"
            className="text-sm font-semibold text-[#F7B500] flex items-center gap-1 hover:underline"
          >
            See all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {domestic.map((pkg) => (
            <PackageCard
              key={pkg.id}
              pkg={pkg}
              onEnquire={(p) =>
                onOpenEnquiry?.({ type: 'package', package_id: p.id, package_title: p.title, destination_name: p.destination_name })
              }
            />
          ))}
        </div>
      </section>

      {/* Inline Help Choosing Form */}
      <section className="bg-white rounded-xl border border-[#E2E8F0] p-6 sm:p-10 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0054A6] mb-2">
              Personalised Assistance
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0054A6] mb-3">
              Need help choosing your destination?
            </h2>
            <p className="text-sm text-[#64748B] leading-relaxed">
              Share your preferred region and travel month. Our holiday architects will shortlist the best
              departures and custom itineraries for your family or group.
            </p>
          </div>

          {leadSuccess ? (
            <div className="p-6 rounded-2xl bg-[#F4F6F9] border border-[#0054A6]/30 text-center space-y-2">
              <CheckCircle2 className="w-10 h-10 text-[#0054A6] mx-auto" />
              <p className="font-display text-2xl font-bold text-[#0054A6]">Thank you!</p>
              <p className="text-sm text-[#64748B]">
                Your enquiry has been saved. A travel advisor will contact you shortly.
              </p>
            </div>
          ) : (
            <form onSubmit={handleLeadSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <input
                type="text"
                required
                value={lead.name}
                onChange={(e) => setLead({ ...lead, name: e.target.value })}
                placeholder="Your Name *"
                className="px-4 py-2.5 rounded-xl border border-[#D7CFC2] text-sm outline-none focus:border-[#0054A6]"
              />
              <input
                type="tel"
                required
                value={lead.phone}
                onChange={(e) => setLead({ ...lead, phone: e.target.value })}
                placeholder="Mobile Number *"
                className="px-4 py-2.5 rounded-xl border border-[#D7CFC2] text-sm outline-none focus:border-[#0054A6]"
              />
              <input
                type="email"
                required
                value={lead.email}
                onChange={(e) => setLead({ ...lead, email: e.target.value })}
                placeholder="Email ID *"
                className="px-4 py-2.5 rounded-xl border border-[#D7CFC2] text-sm outline-none focus:border-[#0054A6]"
              />
              <input
                type="text"
                value={lead.destination_name}
                onChange={(e) => setLead({ ...lead, destination_name: e.target.value })}
                placeholder="Preferred Destination (e.g. Japan)"
                className="px-4 py-2.5 rounded-xl border border-[#D7CFC2] text-sm outline-none focus:border-[#0054A6]"
              />
              <input
                type="text"
                value={lead.message}
                onChange={(e) => setLead({ ...lead, message: e.target.value })}
                placeholder="Travel month & group size"
                className="sm:col-span-2 px-4 py-2.5 rounded-xl border border-[#D7CFC2] text-sm outline-none focus:border-[#0054A6]"
              />
              {leadError && <p className="sm:col-span-2 text-xs text-red-600">{leadError}</p>}
              <button
                type="submit"
                className="sm:col-span-2 py-3 rounded-xl bg-[#F7B500] hover:bg-[#E0A400] text-[#003B75] font-semibold text-sm transition cursor-pointer"
              >
                Get Curated Recommendations
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
