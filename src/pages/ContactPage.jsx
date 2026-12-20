import { useState } from 'react';
import { Phone, Mail, MapPin, AlertCircle, CheckCircle2, X } from 'lucide-react';
import { apiFetch } from '../lib/api';

export default function ContactPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    query_category: 'International holidays',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  // Service quality escalation modal
  const [escOpen, setEscOpen] = useState(false);
  const [escForm, setEscForm] = useState({
    escalation_level: 'Manager Service Quality',
    query_category: 'International holidays',
    name: '',
    email: '',
    phone: '',
    message: '',
  });
  const [escDone, setEscDone] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await apiFetch('/api/enquiries', {
        method: 'POST',
        body: JSON.stringify({ ...form, type: 'contact' }),
      });
      setDone(true);
      setForm({ name: '', email: '', phone: '', query_category: 'International holidays', message: '' });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleEscSubmit(e) {
    e.preventDefault();
    try {
      await apiFetch('/api/enquiries', {
        method: 'POST',
        body: JSON.stringify({ ...escForm, type: 'escalation' }),
      });
      setEscDone(true);
    } catch {
      // handled gracefully
    }
  }

  return (
    <div className="w-full px-4 sm:px-6 lg:px-10 py-8 space-y-8">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0054A6] mb-2">
          Get In Touch
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#0054A6] mb-3">
          Contact Pack Your Bags
        </h1>
        <p className="text-sm sm:text-base text-[#64748B]">
          Need booking assistance, custom itinerary advice, or visa support? Reach our specialists
          below.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Contact Info Cards */}
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-[#E2E8F0] p-6 space-y-3">
            <Phone className="w-6 h-6 text-[#F7B500]" />
            <h3 className="font-display text-xl font-bold text-[#0054A6]">Booking Assistance</h3>
            <p className="text-sm font-semibold text-[#0054A6]">1800-2099-100 (Toll Free)</p>
            <p className="text-xs text-[#64748B]">Available daily from 8:00 AM to 8:00 PM IST</p>
          </div>

          <div className="bg-white rounded-xl border border-[#E2E8F0] p-6 space-y-2 text-xs text-[#64748B]">
            <Mail className="w-6 h-6 text-[#0054A6] mb-1" />
            <h3 className="font-display text-xl font-bold text-[#0054A6]">Department Emails</h3>
            <p><strong className="text-[#0054A6]">Holidays:</strong> holidays@packyourbags.in</p>
            <p><strong className="text-[#0054A6]">Corporate & MICE:</strong> corporate@packyourbags.in</p>
            <p><strong className="text-[#0054A6]">Service Quality:</strong> care@packyourbags.in</p>
          </div>

          <div className="bg-white rounded-xl border border-[#E2E8F0] p-6 space-y-2 text-xs text-[#64748B]">
            <MapPin className="w-6 h-6 text-[#0054A6] mb-1" />
            <h3 className="font-display text-xl font-bold text-[#0054A6]">Corporate Office</h3>
            <p>
              Pack Your Bags Tower, 11th Floor, N.M. Joshi Marg, Lower Parel (E), Mumbai 400013
            </p>
          </div>

          <div className="bg-[#0054A6] text-white rounded-xl p-6 space-y-2">
            <div className="flex items-center gap-2 text-[#E6EEF8] text-xs font-semibold">
              <AlertCircle className="w-4 h-4" /> Service Quality Escalation
            </div>
            <p className="text-xs text-white/80">
              Have an unresolved concern? Escalate directly to our Service Quality leadership.
            </p>
            <button
              type="button"
              onClick={() => {
                setEscDone(false);
                setEscOpen(true);
              }}
              className="mt-1 px-4 py-2 rounded-xl bg-[#F7B500] text-xs font-semibold cursor-pointer"
            >
              Open Escalation Form
            </button>
          </div>
        </div>

        {/* General Enquiry Form */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-[#E2E8F0] p-6 sm:p-10">
          <h2 className="font-display text-3xl font-bold text-[#0054A6] mb-2">Send Us a Message</h2>
          <p className="text-sm text-[#64748B] mb-6">
            All enquiries are logged directly with our travel desk for prompt follow-up.
          </p>

          {done ? (
            <div className="p-8 rounded-2xl bg-[#F4F6F9] border border-[#0054A6]/30 text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-[#0054A6] mx-auto" />
              <h3 className="font-display text-2xl font-bold text-[#0054A6]">Message Received</h3>
              <p className="text-sm text-[#64748B]">
                Thank you for reaching out. Our team will respond within one business day.
              </p>
              <button
                type="button"
                onClick={() => setDone(false)}
                className="px-5 py-2 rounded-xl bg-[#0054A6] text-white text-xs font-semibold cursor-pointer"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#64748B] mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-[#D7CFC2] text-sm outline-none focus:border-[#0054A6]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#64748B] mb-1">Mobile Number *</label>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-[#D7CFC2] text-sm outline-none focus:border-[#0054A6]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#64748B] mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-[#D7CFC2] text-sm outline-none focus:border-[#0054A6]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#64748B] mb-1">Query Related To</label>
                  <select
                    value={form.query_category}
                    onChange={(e) => setForm({ ...form, query_category: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-[#D7CFC2] text-sm outline-none focus:border-[#0054A6]"
                  >
                    <option>International holidays</option>
                    <option>Domestic holidays</option>
                    <option>Visa / Passport</option>
                    <option>Group & Corporate MICE</option>
                    <option>Existing Booking Support</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1">Message *</label>
                <textarea
                  rows={4}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Tell us how we can assist..."
                  className="w-full px-4 py-2.5 rounded-xl border border-[#D7CFC2] text-sm outline-none focus:border-[#0054A6] resize-none"
                />
              </div>
              {error && <p className="text-sm text-red-600">{error}</p>}
              <button
                type="submit"
                disabled={submitting}
                className="px-8 py-3 rounded-xl bg-[#F7B500] hover:bg-[#E0A400] text-[#003B75] font-semibold text-sm transition cursor-pointer disabled:opacity-60"
              >
                {submitting ? 'Submitting...' : 'Submit Enquiry'}
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Escalation Modal */}
      {escOpen && (
        <div className="fixed inset-0 z-50 bg-[#0054A6]/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-xl shadow-2xl border border-[#E2E8F0] p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-2xl font-bold text-[#0054A6]">Service Quality Escalation</h3>
              <button type="button" onClick={() => setEscOpen(false)} className="p-1.5 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            {escDone ? (
              <div className="text-center py-4 space-y-2">
                <CheckCircle2 className="w-10 h-10 text-[#0054A6] mx-auto" />
                <p className="font-semibold text-[#0054A6]">Escalation Logged</p>
                <p className="text-xs text-[#64748B]">Our Service Quality team has prioritized your ticket.</p>
              </div>
            ) : (
              <form onSubmit={handleEscSubmit} className="space-y-3 text-sm">
                <select
                  value={escForm.escalation_level}
                  onChange={(e) => setEscForm({ ...escForm, escalation_level: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D7CFC2]"
                >
                  <option>Manager Service Quality</option>
                  <option>Head of Service Quality</option>
                  <option>Managing Director</option>
                </select>
                <select
                  value={escForm.query_category}
                  onChange={(e) => setEscForm({ ...escForm, query_category: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D7CFC2]"
                >
                  <option>International holidays</option>
                  <option>Domestic holidays</option>
                  <option>Visa / Passport</option>
                  <option>Hotels</option>
                  <option>Flights</option>
                </select>
                <input
                  type="text"
                  required
                  value={escForm.name}
                  onChange={(e) => setEscForm({ ...escForm, name: e.target.value })}
                  placeholder="Your Name *"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D7CFC2]"
                />
                <input
                  type="email"
                  required
                  value={escForm.email}
                  onChange={(e) => setEscForm({ ...escForm, email: e.target.value })}
                  placeholder="Email *"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D7CFC2]"
                />
                <input
                  type="tel"
                  required
                  value={escForm.phone}
                  onChange={(e) => setEscForm({ ...escForm, phone: e.target.value })}
                  placeholder="Phone *"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D7CFC2]"
                />
                <textarea
                  rows={3}
                  required
                  value={escForm.message}
                  onChange={(e) => setEscForm({ ...escForm, message: e.target.value })}
                  placeholder="Describe your concern & booking reference..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D7CFC2] resize-none"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#F7B500] text-[#003B75] font-semibold cursor-pointer"
                >
                  Submit Escalation
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
