import { useState, useEffect } from 'react';
import { X, CheckCircle2, PhoneCall, Send } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useAuth } from '../context/AuthContext';

export default function EnquiryModal({ open, onClose, initialContext = {} }) {
  const { user } = useAuth();
  const [mode, setMode] = useState('callback');
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    preferred_callback_time: 'Morning (10 AM – 1 PM)',
    destination_name: '',
    travel_date: '',
    travellers_count: '2 Adults',
    travel_type: 'Family',
    budget_range: '₹50,000 – ₹1,00,000',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedRef, setSubmittedRef] = useState('');

  useEffect(() => {
    if (open) {
      setSubmittedRef('');
      setError('');
      setMode(initialContext.type === 'travel_enquiry' ? 'travel_enquiry' : 'callback');
      setForm({
        name: user?.name || '',
        phone: user?.phone || '',
        email: user?.email || '',
        preferred_callback_time: 'Morning (10 AM – 1 PM)',
        destination_name: initialContext.destination_name || '',
        travel_date: '',
        travellers_count: '2 Adults',
        travel_type: 'Family',
        budget_range: '₹50,000 – ₹1,00,000',
        message: initialContext.message || '',
      });
    }
  }, [open, user, initialContext.type, initialContext.destination_name, initialContext.message]);

  if (!open) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data = await apiFetch('/api/enquiries', {
        method: 'POST',
        body: JSON.stringify({
          type: mode,
          package_id: initialContext.package_id || null,
          destination_name: form.destination_name,
          name: form.name,
          phone: form.phone,
          email: form.email,
          preferred_callback_time: mode === 'callback' ? form.preferred_callback_time : '',
          travel_date: mode === 'travel_enquiry' ? form.travel_date : '',
          travellers_count: form.travellers_count,
          travel_type: mode === 'travel_enquiry' ? form.travel_type : '',
          budget_range: mode === 'travel_enquiry' ? form.budget_range : '',
          message: form.message,
        }),
      });
      setSubmittedRef(data.enquiry.enquiry_ref);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#003B75]/65 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-xl rounded-xl shadow-2xl border border-[#E2E8F0] overflow-hidden max-h-[92vh] flex flex-col">
        <div className="bg-[#0054A6] text-white px-6 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#F7B500] text-[#003B75] flex items-center justify-center">
              {mode === 'callback' ? <PhoneCall className="w-5 h-5" /> : <Send className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="font-display text-xl font-semibold leading-tight">
                {initialContext.title || (mode === 'callback' ? 'Request a Callback' : 'Send Travel Enquiry')}
              </h3>
              <p className="text-xs text-white/80">Personalised guidance from Pack Your Bags specialists</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/15 text-white/90 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
          {submittedRef ? (
            <div className="text-center py-6 space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
              <p className="text-xs font-bold uppercase tracking-wider text-[#0054A6]">
                Reference: {submittedRef}
              </p>
              <h4 className="font-display text-2xl font-bold text-[#1E293B]">
                {mode === 'callback' ? 'Callback Request Confirmed!' : 'Travel Enquiry Received!'}
              </h4>
              <p className="text-sm text-[#475569] max-w-md mx-auto">
                Thank you, {form.name}. Our travel expert will reach out to you on{' '}
                <strong className="text-[#0054A6]">{form.phone}</strong>
                {mode === 'callback' && form.preferred_callback_time
                  ? ` during your preferred slot (${form.preferred_callback_time})`
                  : ' shortly'}
                .
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-2 px-6 py-2.5 rounded-lg bg-[#0054A6] text-white text-sm font-semibold hover:bg-[#003B75] cursor-pointer"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Mode Switcher */}
              <div className="grid grid-cols-2 p-1 rounded-lg bg-[#F4F6F9] border border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => setMode('callback')}
                  className={`py-2 rounded-md text-xs font-semibold cursor-pointer transition ${
                    mode === 'callback' ? 'bg-[#0054A6] text-white' : 'text-[#1E293B]'
                  }`}
                >
                  Request a Callback
                </button>
                <button
                  type="button"
                  onClick={() => setMode('travel_enquiry')}
                  className={`py-2 rounded-md text-xs font-semibold cursor-pointer transition ${
                    mode === 'travel_enquiry' ? 'bg-[#0054A6] text-white' : 'text-[#1E293B]'
                  }`}
                >
                  Detailed Travel Enquiry
                </button>
              </div>

              {initialContext.package_title && (
                <div className="p-3 rounded-lg bg-[#E6EEF8]/60 border border-[#CBD5E1] text-xs text-[#0054A6]">
                  Enquiring about: <strong>{initialContext.package_title}</strong>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#475569] mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Enter your full name"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] focus:border-[#0054A6] outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#475569] mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 98XXXXXXXX"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] focus:border-[#0054A6] outline-none text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#475569] mb-1">
                    Email Address {mode === 'callback' ? '(Optional)' : '*'}
                  </label>
                  <input
                    type="email"
                    required={mode === 'travel_enquiry'}
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] focus:border-[#0054A6] outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#475569] mb-1">
                    Destination of Interest
                  </label>
                  <input
                    type="text"
                    value={form.destination_name}
                    onChange={(e) => setForm({ ...form, destination_name: e.target.value })}
                    placeholder="e.g. Kashmir, Munnar, Bali"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] focus:border-[#0054A6] outline-none text-sm"
                  />
                </div>
              </div>

              {mode === 'callback' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-[#475569] mb-1">
                      Preferred Callback Time
                    </label>
                    <select
                      value={form.preferred_callback_time}
                      onChange={(e) => setForm({ ...form, preferred_callback_time: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm outline-none focus:border-[#0054A6]"
                    >
                      <option>Morning (10 AM – 1 PM)</option>
                      <option>Afternoon (1 PM – 5 PM)</option>
                      <option>Evening (5 PM – 8 PM)</option>
                      <option>Anytime</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#475569] mb-1">
                      Number of Travellers
                    </label>
                    <input
                      type="text"
                      value={form.travellers_count}
                      onChange={(e) => setForm({ ...form, travellers_count: e.target.value })}
                      placeholder="e.g. 2 Adults, 1 Child"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] focus:border-[#0054A6] outline-none text-sm"
                    />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-[#475569] mb-1">
                      Travel Date / Approx. Month
                    </label>
                    <input
                      type="text"
                      value={form.travel_date}
                      onChange={(e) => setForm({ ...form, travel_date: e.target.value })}
                      placeholder="e.g. March 2027 or 15 Apr"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] focus:border-[#0054A6] outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#475569] mb-1">
                      Number of Travellers
                    </label>
                    <input
                      type="text"
                      value={form.travellers_count}
                      onChange={(e) => setForm({ ...form, travellers_count: e.target.value })}
                      placeholder="e.g. 4 Adults"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] focus:border-[#0054A6] outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#475569] mb-1">Travel Type</label>
                    <select
                      value={form.travel_type}
                      onChange={(e) => setForm({ ...form, travel_type: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm outline-none focus:border-[#0054A6]"
                    >
                      <option>Family</option>
                      <option>Honeymoon</option>
                      <option>Friends</option>
                      <option>Solo</option>
                      <option>Corporate</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#475569] mb-1">Budget Range (Per Person)</label>
                    <select
                      value={form.budget_range}
                      onChange={(e) => setForm({ ...form, budget_range: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm outline-none focus:border-[#0054A6]"
                    >
                      <option>Under ₹25,000</option>
                      <option>₹25,000 – ₹50,000</option>
                      <option>₹50,000 – ₹1,00,000</option>
                      <option>₹1,00,000 – ₹2,00,000</option>
                      <option>₹2,00,000+</option>
                    </select>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#475569] mb-1">
                  Additional Requirements
                </label>
                <textarea
                  rows={3}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Hotel preference, departure city, special meals, or questions..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] focus:border-[#0054A6] outline-none text-sm resize-none"
                />
              </div>

              {error && <p className="text-sm text-red-600">{error}</p>}
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-lg bg-[#F7B500] hover:bg-[#E0A400] text-[#003B75] font-semibold text-sm transition cursor-pointer disabled:opacity-60"
              >
                {submitting
                  ? 'Submitting...'
                  : mode === 'callback'
                  ? 'Request a Callback'
                  : 'Send Travel Enquiry'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
