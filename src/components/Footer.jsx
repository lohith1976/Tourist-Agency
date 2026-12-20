import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { apiFetch } from '../lib/api';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  async function handleSubscribe(e) {
    e.preventDefault();
    setStatus({ type: '', text: '' });
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const data = await apiFetch('/api/newsletter', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      setStatus({ type: 'success', text: data.message });
      setEmail('');
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <footer className="bg-[#0054A6] text-white/85 mt-12">
      {/* Newsletter strip */}
      <div className="border-b border-white/15">
        <div className="w-full px-4 sm:px-6 lg:px-10 py-7 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#E6EEF8] font-semibold mb-1">
              Seasonal Travel Dispatches
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-semibold text-white">
              Receive curated Indian &amp; getaway offers
            </h3>
          </div>
          <form onSubmit={handleSubscribe} className="w-full lg:w-auto flex flex-col sm:flex-row gap-3">
            <div className="relative">
              <Mail className="w-4 h-4 text-white/55 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="w-full sm:w-72 pl-10 pr-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder:text-white/55 outline-none focus:border-[#E6EEF8] text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-3 rounded-lg bg-[#F7B500] hover:bg-[#E0A400] text-[#003B75] font-semibold text-sm transition cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Subscribing...' : 'Subscribe'}
            </button>
          </form>
        </div>
        {status.text && (
          <div className="w-full px-4 sm:px-6 lg:px-10 pb-6">
            <p
              className={`text-sm flex items-center gap-2 ${
                status.type === 'success' ? 'text-[#E6EEF8]' : 'text-rose-300'
              }`}
            >
              {status.type === 'success' && <CheckCircle2 className="w-4 h-4" />}
              {status.text}
            </p>
          </div>
        )}
      </div>

      {/* Main columns */}
      <div className="w-full px-4 sm:px-6 lg:px-10 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2.5 mb-4">
            <svg width="34" height="34" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <rect width="40" height="40" rx="8" fill="white" fillOpacity="0.12" />
              <path d="M14 14V11.5C14 10.12 15.12 9 16.5 9H23.5C24.88 9 26 10.12 26 11.5V14" stroke="#F7B500" strokeWidth="2.4" strokeLinecap="round" />
              <rect x="9" y="14" width="22" height="17" rx="3" stroke="white" strokeWidth="2.4" />
              <path d="M15 14V31M25 14V31" stroke="#F7B500" strokeWidth="2" />
            </svg>
            <span className="font-display text-xl font-bold text-white">
              PackYourBags<span className="text-[#F7B500]">.</span>
            </span>
          </div>
          <p className="text-sm text-white/75 leading-relaxed mb-4">
            An established Indian travel agency crafting thoughtfully paced hill-station retreats,
            heritage circuits, backwater journeys, and handpicked nearby international getaways.
          </p>
          <div className="space-y-1.5 text-xs text-white/80">
            <p className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-[#E6EEF8]" /> 1800-2099-100 (Toll Free)
            </p>
            <p className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-[#E6EEF8]" /> Lower Parel, Mumbai · Pan-India Support
            </p>
          </div>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-[#E6EEF8] mb-4">
            Indian Destinations
          </h4>
          <ul className="space-y-2 text-sm text-white/75">
            <li><Link to="/destinations/kashmir" className="hover:text-white transition">Kashmir &amp; Manali</Link></li>
            <li><Link to="/destinations/jaipur" className="hover:text-white transition">Jaipur &amp; Udaipur</Link></li>
            <li><Link to="/destinations/munnar" className="hover:text-white transition">Munnar &amp; Alleppey</Link></li>
            <li><Link to="/destinations/ooty" className="hover:text-white transition">Ooty &amp; Coorg</Link></li>
            <li><Link to="/destinations/goa" className="hover:text-white transition">Goa &amp; Darjeeling</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-[#E6EEF8] mb-4">
            Tours &amp; Getaways
          </h4>
          <ul className="space-y-2 text-sm text-white/75">
            <li><Link to="/domestic-tours" className="hover:text-white transition">Domestic Indian Tours</Link></li>
            <li><Link to="/international-tours" className="hover:text-white transition">International Getaways</Link></li>
            <li><Link to="/packages?theme=Honeymoon" className="hover:text-white transition">Honeymoon Specials</Link></li>
            <li><Link to="/packages?theme=Family" className="hover:text-white transition">Family Vacations</Link></li>
            <li><Link to="/packages?tag=Deal%20Available" className="hover:text-white transition">Seasonal Offers</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-[#E6EEF8] mb-4">
            Company &amp; Support
          </h4>
          <ul className="space-y-2 text-sm text-white/75">
            <li><Link to="/about" className="hover:text-white transition">About Us</Link></li>
            <li><Link to="/contact" className="hover:text-white transition">Contact &amp; Escalations</Link></li>
            <li><Link to="/check-itinerary" className="hover:text-white transition">Check Your Itinerary</Link></li>
            <li><Link to="/dashboard" className="hover:text-white transition">My Enquiries &amp; Requests</Link></li>
            <li><Link to="/auth" className="hover:text-white transition">Customer &amp; Admin Login</Link></li>
          </ul>
          <div className="mt-5 p-3 rounded-lg bg-white/5 border border-white/15 flex items-center gap-2.5 text-xs text-white/85">
            <ShieldCheck className="w-5 h-5 text-[#E6EEF8] shrink-0" />
            <span>IATA Accredited · Transparent Pricing &amp; Verified Stays</span>
          </div>
        </div>
      </div>

      <div className="border-t border-white/15 py-5 px-4 sm:px-6 text-center text-xs text-white/60">
        © {new Date().getFullYear()} Pack Your Bags Pvt. Ltd. All rights reserved.
      </div>
    </footer>
  );
}
