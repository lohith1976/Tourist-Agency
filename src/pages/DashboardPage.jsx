import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { PhoneCall, Send, Compass, MessageSquare, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [enquiries, setEnquiries] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    apiFetch('/api/enquiries/my')
      .then((res) => setEnquiries(res.enquiries))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  if (authLoading) return <div className="p-12 text-center text-sm text-[#64748B]">Loading session...</div>;
  if (!user) return <Navigate to="/auth" replace />;

  const callbacksCount = enquiries.filter((e) => e.type === 'callback').length;
  const travelEnqCount = enquiries.filter((e) => e.type === 'travel_enquiry').length;
  const itineraryCount = enquiries.filter((e) => e.type === 'itinerary_check').length;

  const visibleEnquiries =
    filter === 'all' ? enquiries : enquiries.filter((e) => e.type === filter);

  return (
    <div className="w-[94%] max-w-[1720px] mx-auto py-8 space-y-6">
      <div className="bg-[#0054A6] text-white rounded-xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold">
            Welcome back, {user.name}
          </h1>
          <p className="text-xs sm:text-sm text-white/80 mt-1">
            {user.email} · {user.phone}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {user.role === 'admin' && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#F7B500] text-[#003B75] text-xs font-semibold"
            >
              <ShieldCheck className="w-4 h-4" /> Open Admin Console
            </Link>
          )}
          <Link
            to="/check-itinerary"
            className="px-4 py-2.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition"
          >
            Check Your Itinerary
          </Link>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
          <div className="flex items-center justify-between text-[#64748B] text-xs font-medium mb-1">
            <span>Total Requests</span>
            <MessageSquare className="w-4 h-4 text-[#0054A6]" />
          </div>
          <p className="text-2xl font-bold text-[#1E293B]">{enquiries.length}</p>
        </div>
        <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
          <div className="flex items-center justify-between text-[#64748B] text-xs font-medium mb-1">
            <span>Callback Requests</span>
            <PhoneCall className="w-4 h-4 text-[#0054A6]" />
          </div>
          <p className="text-2xl font-bold text-[#1E293B]">{callbacksCount}</p>
        </div>
        <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
          <div className="flex items-center justify-between text-[#64748B] text-xs font-medium mb-1">
            <span>Travel Enquiries</span>
            <Send className="w-4 h-4 text-[#0054A6]" />
          </div>
          <p className="text-2xl font-bold text-[#1E293B]">{travelEnqCount}</p>
        </div>
        <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
          <div className="flex items-center justify-between text-[#64748B] text-xs font-medium mb-1">
            <span>Itinerary Reviews</span>
            <Compass className="w-4 h-4 text-[#F7B500]" />
          </div>
          <p className="text-2xl font-bold text-[#0054A6]">{itineraryCount}</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#E2E8F0] pb-3">
        {[
          { id: 'all', label: `All Requests (${enquiries.length})` },
          { id: 'callback', label: `Callbacks (${callbacksCount})` },
          { id: 'travel_enquiry', label: `Travel Enquiries (${travelEnqCount})` },
          { id: 'itinerary_check', label: `Itinerary Checks (${itineraryCount})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setFilter(t.id)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
              filter === t.id
                ? 'bg-[#0054A6] text-white'
                : 'bg-white border border-[#E2E8F0] text-[#1E293B] hover:border-[#0054A6]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="h-32 rounded-xl bg-[#E2E8F0] animate-pulse" />
      ) : visibleEnquiries.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#E2E8F0] p-8 text-center text-sm text-[#64748B]">
          No requests found.{' '}
          <Link to="/check-itinerary" className="text-[#0054A6] font-semibold underline">
            Plan a custom itinerary
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleEnquiries.map((eq) => (
            <div key={eq.id} className="bg-white rounded-xl border border-[#E2E8F0] p-5 space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold px-2.5 py-1 rounded bg-[#F4F6F9] border border-[#E2E8F0] text-[#0054A6]">
                    {eq.enquiry_ref}
                  </span>
                  <span className="px-2.5 py-1 rounded text-xs font-semibold bg-[#E6EEF8] text-[#0054A6]">
                    {eq.status}
                  </span>
                </div>
                <p className="font-display text-lg font-semibold text-[#1E293B]">
                  {eq.package_title || eq.destination_name || eq.query_category || 'General Travel Enquiry'}
                </p>
                <p className="text-xs text-[#64748B] capitalize">
                  Type: {eq.type.replace('_', ' ')}
                  {eq.travel_date ? ` · ${eq.travel_date}` : ''}
                  {eq.preferred_callback_time ? ` · ${eq.preferred_callback_time}` : ''}
                </p>
                {eq.message && <p className="text-xs text-[#1E293B]/85 leading-relaxed">{eq.message}</p>}
              </div>

              {(eq.custom_suggestions || eq.admin_notes) && (
                <div className="pt-3 border-t border-[#E2E8F0] text-xs text-[#0054A6] flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{eq.custom_suggestions || eq.admin_notes}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
