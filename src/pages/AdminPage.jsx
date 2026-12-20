import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import {
  ShieldCheck,
  Plus,
  Trash2,
  MapPin,
  Package,
  PhoneCall,
  Send,
  Compass,
  LayoutDashboard,
  MessageSquare,
  CheckCircle2,
  Clock,
  ChevronLeft,
  ChevronRight,
  Menu,
  Download,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiFetch, getToken } from '../lib/api';

const ENQUIRY_STATUSES = [
  'New',
  'Contacted',
  'Follow-up Required',
  'Itinerary Shared',
  'Converted',
  'Closed',
];

export default function AdminPage() {
  const { user, loading: authLoading } = useAuth();
  const [tab, setTab] = useState('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [stats, setStats] = useState(null);
  const [destinations, setDestinations] = useState([]);
  const [packages, setPackages] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [feedback, setFeedback] = useState('');

  const [newDest, setNewDest] = useState({
    name: '',
    region_type: 'domestic',
    sub_region: 'North India',
    country: 'India',
    tagline: '',
    description: '',
    best_time: '',
    image_url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
  });

  const [newPkg, setNewPkg] = useState({
    title: '',
    destination_id: '',
    duration_nights: 5,
    tour_mode: 'Group Tour',
    tier: 'Value',
    price_per_adult: 35000,
    mrp_per_adult: 42000,
    flight_included: false,
  });

  async function loadAll() {
    try {
      const [sRes, dRes, pRes, eRes] = await Promise.all([
        apiFetch('/api/admin/stats'),
        apiFetch('/api/destinations'),
        apiFetch('/api/packages?include_unavailable=1'),
        apiFetch('/api/admin/enquiries'),
      ]);
      setStats(sRes);
      setDestinations(dRes.destinations);
      setPackages(pRes.packages);
      setEnquiries(eRes.enquiries);
      if (!newPkg.destination_id && dRes.destinations[0]) {
        setNewPkg((prev) => ({ ...prev, destination_id: dRes.destinations[0].id }));
      }
    } catch (err) {
      setFeedback(err.message);
    }
  }

  useEffect(() => {
    if (user?.role === 'admin') {
      loadAll();
    }
  }, [user]);

  if (authLoading) return <div className="p-12 text-center text-sm text-[#64748B]">Loading...</div>;
  if (!user || user.role !== 'admin') return <Navigate to="/auth" replace />;

  function notify(msg) {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3000);
  }

  async function handleCreateDestination(e) {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/destinations', { method: 'POST', body: JSON.stringify(newDest) });
      setNewDest({
        name: '',
        region_type: 'domestic',
        sub_region: 'North India',
        country: 'India',
        tagline: '',
        description: '',
        best_time: '',
        image_url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
      });
      notify('Destination created.');
      loadAll();
    } catch (err) {
      notify(err.message);
    }
  }

  async function handleDeleteDestination(id) {
    try {
      await apiFetch(`/api/admin/destinations/${id}`, { method: 'DELETE' });
      notify('Destination deleted.');
      loadAll();
    } catch (err) {
      notify(err.message);
    }
  }

  async function handleCreatePackage(e) {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/packages', { method: 'POST', body: JSON.stringify(newPkg) });
      setNewPkg((prev) => ({ ...prev, title: '' }));
      notify('Tour package added.');
      loadAll();
    } catch (err) {
      notify(err.message);
    }
  }

  async function handleTogglePackageAvailability(pkg) {
    try {
      await apiFetch(`/api/admin/packages/${pkg.id}`, {
        method: 'PUT',
        body: JSON.stringify({ available: !pkg.available }),
      });
      notify(`Package marked ${!pkg.available ? 'Available' : 'Paused'}.`);
      loadAll();
    } catch (err) {
      notify(err.message);
    }
  }

  async function handleUpdatePackagePrice(pkg, newPrice) {
    const val = Number(newPrice);
    if (!val || val < 1000) return;
    try {
      await apiFetch(`/api/admin/packages/${pkg.id}`, {
        method: 'PUT',
        body: JSON.stringify({ price_per_adult: val }),
      });
      notify('Package price updated.');
      loadAll();
    } catch (err) {
      notify(err.message);
    }
  }

  async function handleDeletePackage(id) {
    try {
      await apiFetch(`/api/admin/packages/${id}`, { method: 'DELETE' });
      notify('Package deleted.');
      loadAll();
    } catch (err) {
      notify(err.message);
    }
  }

  async function handleEnquiryUpdate(id, patch) {
    try {
      await apiFetch(`/api/admin/enquiries/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
      notify('Lead updated.');
      loadAll();
    } catch (err) {
      notify(err.message);
    }
  }

  async function handleDownloadDocument(eq) {
    try {
      const res = await fetch(`/api/admin/enquiries/${eq.id}/document`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (!res.ok) throw new Error('Download failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = eq.document_name || 'itinerary-document';
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      notify(err.message);
    }
  }

  const callbacks = enquiries.filter((e) => e.type === 'callback');
  const travelEnquiries = enquiries.filter((e) => e.type === 'travel_enquiry' || e.type === 'contact' || e.type === 'escalation');
  const itineraryRequests = enquiries.filter((e) => e.type === 'itinerary_check');

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'callbacks', label: `Callback Requests (${callbacks.length})`, icon: PhoneCall },
    { id: 'travel_enquiries', label: `Travel Enquiries (${travelEnquiries.length})`, icon: Send },
    { id: 'itinerary_requests', label: `Itinerary Requests (${itineraryRequests.length})`, icon: Compass },
    { id: 'destinations', label: `Destinations (${destinations.length})`, icon: MapPin },
    { id: 'packages', label: `Tour Packages (${packages.length})`, icon: Package },
  ];

  const todayStr = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const maxTrend = Math.max(1, ...(stats?.monthlyTrends || []).map((m) => m.count));

  const LeadCard = ({ eq, showItineraryFields = false }) => (
    <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs mb-1">
            <span className="px-2.5 py-0.5 rounded bg-[#0054A6] text-white font-bold">{eq.enquiry_ref}</span>
            <span className="px-2.5 py-0.5 rounded bg-[#E6EEF8] text-[#0054A6] font-semibold uppercase">
              {eq.type.replace('_', ' ')}
            </span>
            {eq.destination_name && (
              <span className="font-semibold text-[#0054A6]">· {eq.destination_name}</span>
            )}
          </div>
          <h3 className="font-semibold text-base text-[#1E293B]">{eq.name}</h3>
          <p className="text-xs text-[#64748B]">
            {eq.phone} {eq.email ? `· ${eq.email}` : ''}
          </p>
        </div>

        <select
          value={eq.status}
          onChange={(e) => handleEnquiryUpdate(eq.id, { status: e.target.value })}
          className="px-3 py-1.5 rounded-lg border border-[#CBD5E1] text-xs font-semibold bg-[#F4F6F9] text-[#0054A6]"
        >
          {ENQUIRY_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs bg-[#F4F6F9] p-3.5 rounded-lg border border-[#E2E8F0]">
        {eq.preferred_callback_time && (
          <div>
            <span className="text-[#64748B] block">Callback Slot</span>
            <strong className="text-[#1E293B]">{eq.preferred_callback_time}</strong>
          </div>
        )}
        {eq.travel_date && (
          <div>
            <span className="text-[#64748B] block">Travel Date</span>
            <strong className="text-[#1E293B]">{eq.travel_date}</strong>
          </div>
        )}
        {eq.travellers_count && (
          <div>
            <span className="text-[#64748B] block">Travellers</span>
            <strong className="text-[#1E293B]">{eq.travellers_count}</strong>
          </div>
        )}
        {eq.travel_type && (
          <div>
            <span className="text-[#64748B] block">Travel Style</span>
            <strong className="text-[#1E293B]">{eq.travel_type}</strong>
          </div>
        )}
        {eq.budget_range && (
          <div>
            <span className="text-[#64748B] block">Budget</span>
            <strong className="text-[#1E293B]">{eq.budget_range}</strong>
          </div>
        )}
        {eq.duration_nights > 0 && (
          <div>
            <span className="text-[#64748B] block">Duration</span>
            <strong className="text-[#1E293B]">{eq.duration_nights} Nights</strong>
          </div>
        )}
        {eq.itinerary_mode && (
          <div>
            <span className="text-[#64748B] block">Request Mode</span>
            <strong className="text-[#0054A6]">{eq.itinerary_mode}</strong>
          </div>
        )}
      </div>

      {eq.message && <p className="text-xs sm:text-sm text-[#1E293B] leading-relaxed">{eq.message}</p>}

      {eq.document_name && (
        <button
          type="button"
          onClick={() => handleDownloadDocument(eq)}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#E6EEF8] text-[#0054A6] text-xs font-semibold hover:bg-[#CBD5E1]/50 cursor-pointer"
        >
          <Download className="w-4 h-4" /> Download Uploaded Itinerary ({eq.document_name})
        </button>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#E2E8F0]">
        <input
          type="text"
          defaultValue={eq.assigned_to || ''}
          onBlur={(e) => {
            if (e.target.value !== (eq.assigned_to || '')) {
              handleEnquiryUpdate(eq.id, { assigned_to: e.target.value });
            }
          }}
          placeholder="Assign to staff (e.g. Priya Sharma)"
          className="px-3 py-2 rounded-lg border border-[#CBD5E1] text-xs outline-none focus:border-[#0054A6]"
        />
        <input
          type="text"
          defaultValue={eq.admin_notes || ''}
          onBlur={(e) => {
            if (e.target.value !== (eq.admin_notes || '')) {
              handleEnquiryUpdate(eq.id, { admin_notes: e.target.value });
            }
          }}
          placeholder="Internal follow-up notes (blur to save)"
          className="px-3 py-2 rounded-lg border border-[#CBD5E1] text-xs outline-none focus:border-[#0054A6]"
        />
        {showItineraryFields && (
          <input
            type="text"
            defaultValue={eq.custom_suggestions || ''}
            onBlur={(e) => {
              if (e.target.value !== (eq.custom_suggestions || '')) {
                handleEnquiryUpdate(eq.id, { custom_suggestions: e.target.value });
              }
            }}
            placeholder="Record customised itinerary suggestions for customer..."
            className="sm:col-span-2 px-3 py-2 rounded-lg border border-[#CBD5E1] text-xs outline-none focus:border-[#0054A6]"
          />
        )}
      </div>
    </div>
  );

  return (
    <div className="w-[96%] max-w-[1760px] mx-auto py-8">
      <div className="flex flex-col lg:flex-row gap-7 items-start">
        {/* Sidebar */}
        <aside
          className={`bg-[#0054A6] text-white rounded-xl border border-[#003B75] shrink-0 transition-all duration-300 ${
            sidebarCollapsed ? 'lg:w-20' : 'lg:w-64'
          } w-full`}
        >
          <div className="p-4 border-b border-white/15 flex items-center justify-between">
            {!sidebarCollapsed && (
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#F7B500]" />
                <span className="font-semibold text-sm">Lead Console</span>
              </div>
            )}
            <button
              type="button"
              onClick={() => setSidebarCollapsed((v) => !v)}
              className="hidden lg:inline-flex p-1.5 rounded-lg hover:bg-white/10 text-white/80 cursor-pointer"
            >
              {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              className="lg:hidden p-1.5 rounded-lg hover:bg-white/10 text-white cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>

          <nav className={`p-3 space-y-1.5 ${mobileNavOpen ? 'block' : 'hidden lg:block'}`}>
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setTab(item.id);
                    setMobileNavOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                    active
                      ? 'bg-[#F7B500] text-[#003B75] font-semibold'
                      : 'text-white/85 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Workspace */}
        <div className="flex-1 min-w-0 w-full space-y-7">
          {/* Welcome Banner */}
          <div className="bg-white rounded-xl border border-[#E2E8F0] p-6 sm:p-7 flex flex-col xl:flex-row xl:items-center justify-between gap-5">
            <div>
              <p className="text-xs font-semibold text-[#0054A6]">{todayStr}</p>
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#1E293B] mt-1">
                Welcome back, {user.name}
              </h1>
              <p className="text-xs sm:text-sm text-[#64748B] mt-1">
                Lead &amp; enquiry pipeline across {destinations.length} destinations and {packages.length} curated tour packages.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {feedback && (
                <span className="px-3.5 py-2 rounded-lg bg-[#0054A6] text-white text-xs font-semibold">
                  {feedback}
                </span>
              )}
              <button
                type="button"
                onClick={() => setTab('callbacks')}
                className="px-4 py-2.5 rounded-lg bg-[#F7B500] hover:bg-[#E0A400] text-[#003B75] text-xs font-semibold cursor-pointer"
              >
                Pending Callbacks ({stats?.pendingCallbacks || 0})
              </button>
              <button
                type="button"
                onClick={() => setTab('itinerary_requests')}
                className="px-4 py-2.5 rounded-lg bg-[#0054A6] hover:bg-[#003B75] text-white text-xs font-semibold cursor-pointer"
              >
                Itinerary Requests ({stats?.itineraryRequests || 0})
              </button>
              <button
                type="button"
                onClick={() => setTab('packages')}
                className="px-4 py-2.5 rounded-lg border border-[#E2E8F0] hover:border-[#0054A6] text-[#0054A6] text-xs font-semibold cursor-pointer"
              >
                + Add Package
              </button>
            </div>
          </div>

          {/* OVERVIEW TAB */}
          {tab === 'overview' && stats && (
            <div className="space-y-7">
              {/* 6 Lead Analytics KPIs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {[
                  { label: 'Total Enquiries', val: stats.totalEnquiries, sub: 'All callbacks, enquiries & itinerary checks', icon: MessageSquare, accent: 'bg-[#0054A6] text-white' },
                  { label: 'New Enquiries', val: stats.newEnquiries, sub: 'Awaiting first advisor response', icon: Send, accent: 'bg-[#F7B500] text-[#003B75]' },
                  { label: 'Pending Callbacks', val: stats.pendingCallbacks, sub: 'Scheduled & follow-up callbacks', icon: PhoneCall, accent: 'bg-[#E6EEF8] text-[#0054A6]' },
                  { label: 'Itinerary Requests', val: stats.itineraryRequests, sub: 'Custom plans & itinerary reviews', icon: Compass, accent: 'bg-[#E6EEF8] text-[#0054A6]' },
                  { label: 'Follow-ups Due', val: stats.followupsDue, sub: 'Leads marked Follow-up Required', icon: Clock, accent: 'bg-[#E6EEF8] text-[#0054A6]' },
                  { label: 'Converted Leads', val: stats.convertedLeads, sub: 'Successfully converted to offline trips', icon: CheckCircle2, accent: 'bg-emerald-50 text-emerald-700' },
                ].map((kpi) => {
                  const Icon = kpi.icon;
                  return (
                    <div key={kpi.label} className="bg-white rounded-xl border border-[#E2E8F0] p-6 flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">{kpi.label}</p>
                        <p className="font-display text-3xl font-bold text-[#0054A6] mt-1.5">{kpi.val}</p>
                        <p className="text-xs text-[#64748B] mt-1.5">{kpi.sub}</p>
                      </div>
                      <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${kpi.accent}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Charts & Popular Destinations */}
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                <div className="bg-white rounded-xl border border-[#E2E8F0] p-6">
                  <h2 className="font-display text-lg font-semibold text-[#0054A6] mb-4">
                    Enquiry Volume Trends
                  </h2>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 items-end h-44 pt-4">
                    {(stats.monthlyTrends || []).map((m) => {
                      const pct = Math.max(20, Math.round((m.count / maxTrend) * 100));
                      return (
                        <div key={m.month} className="flex flex-col items-center h-full justify-end gap-2">
                          <span className="text-xs font-bold text-[#0054A6]">{m.count}</span>
                          <div className="w-full max-w-[44px] bg-[#F4F6F9] rounded-lg h-28 flex items-end overflow-hidden border border-[#E2E8F0]">
                            <div style={{ height: `${pct}%` }} className="w-full bg-[#0054A6] rounded-t-md" />
                          </div>
                          <span className="text-[11px] text-[#64748B]">{m.month}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-[#E2E8F0] p-6 space-y-4">
                  <h2 className="font-display text-lg font-semibold text-[#0054A6]">
                    Enquiry Status Breakdown
                  </h2>
                  <div className="space-y-2.5">
                    {(stats.statusDistribution || []).map((s) => {
                      const pct = stats.totalEnquiries ? Math.round((s.count / stats.totalEnquiries) * 100) : 0;
                      return (
                        <div key={s.status} className="space-y-1 text-xs">
                          <div className="flex justify-between font-medium">
                            <span className="text-[#1E293B]">{s.status}</span>
                            <span className="text-[#0054A6] font-bold">{s.count} ({pct}%)</span>
                          </div>
                          <div className="h-2 rounded-full bg-[#F4F6F9] overflow-hidden">
                            <div style={{ width: `${pct}%` }} className="h-full bg-[#0054A6] rounded-full" />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-[#E2E8F0] p-6 space-y-3">
                  <h2 className="font-display text-lg font-semibold text-[#0054A6]">
                    Top Destination Interests
                  </h2>
                  {(stats.popularDestinations || []).map((d) => (
                    <div key={d.id} className="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-[#F4F6F9] border border-[#E2E8F0]">
                      <div className="flex items-center gap-3 min-w-0">
                        <img src={d.image_url} alt={d.name} className="w-10 h-10 rounded-lg object-cover shrink-0" />
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-[#0054A6] truncate">{d.name}</p>
                          <p className="text-[11px] text-[#64748B] truncate">{d.country}</p>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded bg-[#E6EEF8] text-[#0054A6] text-xs font-bold shrink-0">
                        {d.enquiry_count} leads
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* CALLBACK REQUESTS TAB */}
          {tab === 'callbacks' && (
            <div className="space-y-4">
              <h2 className="font-display text-2xl font-semibold text-[#0054A6]">
                Callback Requests ({callbacks.length})
              </h2>
              {callbacks.map((eq) => (
                <LeadCard key={eq.id} eq={eq} />
              ))}
            </div>
          )}

          {/* TRAVEL ENQUIRIES TAB */}
          {tab === 'travel_enquiries' && (
            <div className="space-y-4">
              <h2 className="font-display text-2xl font-semibold text-[#0054A6]">
                Travel Enquiries ({travelEnquiries.length})
              </h2>
              {travelEnquiries.map((eq) => (
                <LeadCard key={eq.id} eq={eq} />
              ))}
            </div>
          )}

          {/* ITINERARY REQUESTS TAB */}
          {tab === 'itinerary_requests' && (
            <div className="space-y-4">
              <h2 className="font-display text-2xl font-semibold text-[#0054A6]">
                Itinerary Check &amp; Custom Requests ({itineraryRequests.length})
              </h2>
              {itineraryRequests.map((eq) => (
                <LeadCard key={eq.id} eq={eq} showItineraryFields />
              ))}
            </div>
          )}

          {/* DESTINATIONS TAB */}
          {tab === 'destinations' && (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              <form onSubmit={handleCreateDestination} className="bg-white rounded-xl border border-[#E2E8F0] p-6 space-y-3 h-fit">
                <h2 className="font-display text-xl font-semibold text-[#0054A6] flex items-center gap-2">
                  <Plus className="w-5 h-5 text-[#F7B500]" /> Add Destination
                </h2>
                <input
                  type="text"
                  required
                  value={newDest.name}
                  onChange={(e) => setNewDest({ ...newDest, name: e.target.value })}
                  placeholder="Destination Name"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm"
                />
                <select
                  value={newDest.region_type}
                  onChange={(e) => setNewDest({ ...newDest, region_type: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm"
                >
                  <option value="domestic">Domestic (India)</option>
                  <option value="international">International</option>
                </select>
                <input
                  type="text"
                  required
                  value={newDest.country}
                  onChange={(e) => setNewDest({ ...newDest, country: e.target.value })}
                  placeholder="State / Country"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm"
                />
                <input
                  type="text"
                  required
                  value={newDest.tagline}
                  onChange={(e) => setNewDest({ ...newDest, tagline: e.target.value })}
                  placeholder="Short Tagline"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm"
                />
                <textarea
                  rows={3}
                  required
                  value={newDest.description}
                  onChange={(e) => setNewDest({ ...newDest, description: e.target.value })}
                  placeholder="Destination description..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm resize-none"
                />
                <input
                  type="url"
                  required
                  value={newDest.image_url}
                  onChange={(e) => setNewDest({ ...newDest, image_url: e.target.value })}
                  placeholder="Cover Image URL"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm"
                />
                <button type="submit" className="w-full py-2.5 rounded-lg bg-[#0054A6] text-white text-sm font-semibold cursor-pointer">
                  Create Destination
                </button>
              </form>

              <div className="xl:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {destinations.map((d) => (
                  <div key={d.id} className="bg-white rounded-xl border border-[#E2E8F0] p-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <img src={d.image_url} alt={d.name} className="w-14 h-14 rounded-lg object-cover shrink-0" />
                      <div className="min-w-0">
                        <p className="font-semibold text-sm text-[#0054A6] truncate">{d.name}</p>
                        <p className="text-xs text-[#64748B]">{d.sub_region} · {d.package_count || 0} pkgs</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteDestination(d.id)}
                      className="p-2 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PACKAGES TAB */}
          {tab === 'packages' && (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              <form onSubmit={handleCreatePackage} className="bg-white rounded-xl border border-[#E2E8F0] p-6 space-y-3 h-fit">
                <h2 className="font-display text-xl font-semibold text-[#0054A6] flex items-center gap-2">
                  <Plus className="w-5 h-5 text-[#F7B500]" /> Add Tour Package
                </h2>
                <input
                  type="text"
                  required
                  value={newPkg.title}
                  onChange={(e) => setNewPkg({ ...newPkg, title: e.target.value })}
                  placeholder="Package Title *"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm"
                />
                <select
                  value={newPkg.destination_id}
                  onChange={(e) => setNewPkg({ ...newPkg, destination_id: Number(e.target.value) })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm"
                >
                  {destinations.map((d) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min={1}
                    required
                    value={newPkg.duration_nights}
                    onChange={(e) => setNewPkg({ ...newPkg, duration_nights: Number(e.target.value) })}
                    placeholder="Nights"
                    className="px-3.5 py-2 rounded-lg border border-[#CBD5E1] text-sm"
                  />
                  <select
                    value={newPkg.tour_mode}
                    onChange={(e) => setNewPkg({ ...newPkg, tour_mode: e.target.value })}
                    className="px-3.5 py-2 rounded-lg border border-[#CBD5E1] text-sm"
                  >
                    <option>Group Tour</option>
                    <option>Customized Tour</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min={1000}
                    required
                    value={newPkg.price_per_adult}
                    onChange={(e) => setNewPkg({ ...newPkg, price_per_adult: Number(e.target.value) })}
                    placeholder="Price (INR)"
                    className="px-3.5 py-2 rounded-lg border border-[#CBD5E1] text-sm"
                  />
                  <input
                    type="number"
                    min={1000}
                    value={newPkg.mrp_per_adult}
                    onChange={(e) => setNewPkg({ ...newPkg, mrp_per_adult: Number(e.target.value) })}
                    placeholder="MRP (INR)"
                    className="px-3.5 py-2 rounded-lg border border-[#CBD5E1] text-sm"
                  />
                </div>
                <label className="flex items-center gap-2 text-xs font-medium text-[#0054A6]">
                  <input
                    type="checkbox"
                    checked={newPkg.flight_included}
                    onChange={(e) => setNewPkg({ ...newPkg, flight_included: e.target.checked })}
                    className="accent-[#0054A6]"
                  />
                  Flights Included
                </label>
                <button type="submit" className="w-full py-2.5 rounded-lg bg-[#0054A6] text-white text-sm font-semibold cursor-pointer">
                  Publish Package
                </button>
              </form>

              <div className="xl:col-span-2 space-y-3">
                {packages.map((p) => (
                  <div key={p.id} className="bg-white rounded-xl border border-[#E2E8F0] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-[#0054A6] truncate">{p.title}</p>
                      <p className="text-xs text-[#64748B]">{p.destination_name} · {p.duration_nights}N/{p.duration_days}D · {p.tour_mode}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="number"
                        defaultValue={p.price_per_adult}
                        onBlur={(e) => {
                          if (Number(e.target.value) !== p.price_per_adult) {
                            handleUpdatePackagePrice(p, e.target.value);
                          }
                        }}
                        className="w-28 px-2.5 py-1.5 rounded-lg border border-[#CBD5E1] text-xs font-semibold"
                      />
                      <button
                        type="button"
                        onClick={() => handleTogglePackageAvailability(p)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                          p.available ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-200 text-gray-700'
                        }`}
                      >
                        {p.available ? 'Available' : 'Paused'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePackage(p.id)}
                        className="p-2 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
