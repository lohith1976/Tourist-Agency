import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Upload, CheckCircle2, FileText, Compass, ArrowRight } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useAuth } from '../context/AuthContext';

export default function CheckItineraryPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [destinations, setDestinations] = useState([]);

  const [form, setForm] = useState({
    itinerary_mode: 'Request Customised Itinerary',
    destination_name: searchParams.get('destination') || '',
    duration_nights: 5,
    travel_date: '',
    travellers_count: '2 Adults',
    travel_type: 'Family',
    budget_range: '₹50,000 – ₹1,00,000',
    name: '',
    phone: '',
    email: '',
    message: '',
  });
  const [fileInfo, setFileInfo] = useState({ name: '', base64: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedRef, setSubmittedRef] = useState('');

  useEffect(() => {
    apiFetch('/api/destinations')
      .then((d) => setDestinations(d.destinations))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (user) {
      setForm((f) => ({
        ...f,
        name: f.name || user.name || '',
        phone: f.phone || user.phone || '',
        email: f.email || user.email || '',
      }));
    }
  }, [user]);

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) {
      setFileInfo({ name: '', base64: '' });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Please upload a file smaller than 5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setFileInfo({ name: file.name, base64: String(reader.result || '') });
      setError('');
    };
    reader.readAsDataURL(file);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data = await apiFetch('/api/enquiries', {
        method: 'POST',
        body: JSON.stringify({
          type: 'itinerary_check',
          ...form,
          document_name: fileInfo.name,
          document_base64: fileInfo.base64,
        }),
      });
      setSubmittedRef(data.enquiry.enquiry_ref);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="w-[94%] max-w-[1440px] mx-auto py-10 space-y-8">
      <div className="bg-[#0054A6] text-white rounded-xl p-7 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl sm:text-4xl font-bold mb-2">
            Check Your Itinerary
          </h1>
          <p className="text-sm sm:text-base text-white/85 leading-relaxed">
            Have a draft travel plan you want our experts to review, or want a custom itinerary built
            around your dates and budget? Submit your details below for personalised advice.
          </p>
        </div>
        <Link
          to="/packages"
          className="px-5 py-2.5 rounded-lg bg-[#F7B500] hover:bg-[#E0A400] text-[#003B75] text-sm font-semibold whitespace-nowrap self-start"
        >
          Browse Ready Packages →
        </Link>
      </div>

      {submittedRef ? (
        <div className="bg-white rounded-xl border-2 border-emerald-600 p-8 sm:p-10 text-center space-y-4">
          <CheckCircle2 className="w-14 h-14 text-emerald-600 mx-auto" />
          <p className="text-xs font-bold uppercase tracking-wider text-[#0054A6]">
            Enquiry Reference: {submittedRef}
          </p>
          <h2 className="font-display text-3xl font-bold text-[#1E293B]">
            Itinerary Request Submitted!
          </h2>
          <p className="text-sm text-[#475569] max-w-xl mx-auto leading-relaxed">
            Thank you, {form.name}. Our destination specialist is reviewing your request for{' '}
            <strong className="text-[#0054A6]">{form.destination_name || 'your upcoming trip'}</strong> and
            will reach out with suggestions and a tailored travel plan.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setSubmittedRef('');
                setFileInfo({ name: '', base64: '' });
              }}
              className="px-5 py-2.5 rounded-lg bg-[#0054A6] text-white text-sm font-semibold cursor-pointer"
            >
              Submit Another Request
            </button>
            <Link
              to="/destinations"
              className="px-5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm font-semibold text-[#1E293B]"
            >
              Explore Destinations
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-2 bg-white rounded-xl border border-[#E2E8F0] p-6 sm:p-8 space-y-6"
          >
            {/* Mode Choice */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-2">
                How can we help? *
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {['Request Customised Itinerary', 'Review Existing Itinerary'].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setForm({ ...form, itinerary_mode: m })}
                    className={`p-4 rounded-xl border text-left transition cursor-pointer ${
                      form.itinerary_mode === m
                        ? 'border-[#0054A6] bg-[#E6EEF8]/60 text-[#0054A6]'
                        : 'border-[#E2E8F0] text-[#1E293B] hover:border-[#0054A6]'
                    }`}
                  >
                    <p className="font-semibold text-sm">{m}</p>
                    <p className="text-xs text-[#64748B] mt-0.5">
                      {m === 'Review Existing Itinerary'
                        ? 'Upload or describe your draft plan for expert pacing & hotel feedback.'
                        : 'Tell us your dates & style and we will craft a complete route.'}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* Trip Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#475569] mb-1">
                  Destination *
                </label>
                <select
                  required
                  value={form.destination_name}
                  onChange={(e) => setForm({ ...form, destination_name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm outline-none focus:border-[#0054A6]"
                >
                  <option value="">Select Destination</option>
                  {destinations.map((d) => (
                    <option key={d.id} value={d.name}>
                      {d.name} ({d.country})
                    </option>
                  ))}
                  <option value="Multi-Destination India">Multi-Destination India</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#475569] mb-1">
                  Travel Duration (Nights) *
                </label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  required
                  value={form.duration_nights}
                  onChange={(e) => setForm({ ...form, duration_nights: Number(e.target.value) })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm outline-none focus:border-[#0054A6]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#475569] mb-1">
                  Travel Dates / Approximate Dates *
                </label>
                <input
                  type="text"
                  required
                  value={form.travel_date}
                  onChange={(e) => setForm({ ...form, travel_date: e.target.value })}
                  placeholder="e.g. 12–18 April 2027 or Late May"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm outline-none focus:border-[#0054A6]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#475569] mb-1">
                  Number of Travellers *
                </label>
                <input
                  type="text"
                  required
                  value={form.travellers_count}
                  onChange={(e) => setForm({ ...form, travellers_count: e.target.value })}
                  placeholder="e.g. 4 Adults, 2 Children"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm outline-none focus:border-[#0054A6]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#475569] mb-1">
                  Travel Preferences
                </label>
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
                <label className="block text-xs font-semibold text-[#475569] mb-1">
                  Estimated Budget (Per Person)
                </label>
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

            {/* Optional File Upload */}
            <div>
              <label className="block text-xs font-semibold text-[#475569] mb-1.5">
                Upload Existing Itinerary Document (Optional · PDF, DOC, TXT, or Image up to 5 MB)
              </label>
              <label className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-dashed border-[#0054A6]/50 bg-[#F4F6F9] hover:bg-[#E6EEF8]/50 cursor-pointer transition">
                <div className="flex items-center gap-3 text-sm text-[#1E293B]">
                  <Upload className="w-5 h-5 text-[#0054A6]" />
                  <span>{fileInfo.name || 'Choose a file to upload for review...'}</span>
                </div>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg"
                  onChange={handleFileChange}
                  className="hidden"
                />
                {fileInfo.name && <FileText className="w-4 h-4 text-emerald-600 shrink-0" />}
              </label>
            </div>

            {/* Contact Info */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#E2E8F0]">
              <div>
                <label className="block text-xs font-semibold text-[#475569] mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm outline-none focus:border-[#0054A6]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#475569] mb-1">Phone Number *</label>
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm outline-none focus:border-[#0054A6]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#475569] mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm outline-none focus:border-[#0054A6]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#475569] mb-1">
                Special Requirements / Draft Itinerary Notes
              </label>
              <textarea
                rows={4}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Share your day-by-day draft, hotel tier preference, senior-citizen or kids needs..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm outline-none focus:border-[#0054A6] resize-none"
              />
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-lg bg-[#F7B500] hover:bg-[#E0A400] text-[#003B75] font-semibold text-sm transition cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Submitting Itinerary Request...' : 'Submit for Expert Itinerary Review'}
            </button>
          </form>

          {/* Right Info Panel */}
          <aside className="bg-white rounded-xl border border-[#E2E8F0] p-6 space-y-5">
            <div className="w-11 h-11 rounded-lg bg-[#E6EEF8] text-[#0054A6] flex items-center justify-center">
              <Compass className="w-6 h-6" />
            </div>
            <h2 className="font-display text-xl font-semibold text-[#0054A6]">
              Why Check Your Itinerary With Us?
            </h2>
            <ul className="space-y-3 text-sm text-[#475569]">
              <li className="flex items-start gap-2">
                <ArrowRight className="w-4 h-4 text-[#F7B500] shrink-0 mt-1" />
                <span>Realistic driving times &amp; seasonal weather checks across hill stations.</span>
              </li>
              <li className="flex items-start gap-2">
                <ArrowRight className="w-4 h-4 text-[#F7B500] shrink-0 mt-1" />
                <span>Verified boutique hotels, heritage havelis &amp; private houseboat recommendations.</span>
              </li>
              <li className="flex items-start gap-2">
                <ArrowRight className="w-4 h-4 text-[#F7B500] shrink-0 mt-1" />
                <span>Zero-obligation consultation — our travel experts contact you personally.</span>
              </li>
            </ul>
          </aside>
        </div>
      )}
    </div>
  );
}
