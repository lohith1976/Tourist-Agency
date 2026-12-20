import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  SlidersHorizontal,
  LayoutGrid,
  List,
  ChevronDown,
  X,
  RotateCcw,
} from 'lucide-react';
import { apiFetch } from '../lib/api';
import PackageCard from '../components/PackageCard';

const TAG_PILLS = [
  'All Packages',
  'Group Tour',
  'Customized Tour',
  'Most Booked',
  'Deal Available',
  'Honeymoon Special',
  'Budget Friendly',
  'Recommended',
];

const DEPARTURE_CITIES = [
  'Mumbai',
  'Delhi',
  'Bangalore',
  'Ahmedabad',
  'Hyderabad',
  'Chennai',
  'Kolkata',
  'Kochi',
  'Joining Direct',
];

const THEMES = ['Family', 'Honeymoon', 'Adventure', 'Cultural', 'Luxury', 'Cruise', 'Youth Special'];

export default function PackagesListPage({ onOpenEnquiry }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [filters, setFilters] = useState({
    q: searchParams.get('q') || '',
    region: searchParams.get('region') || 'all',
    tour_mode: searchParams.get('tour_mode') || 'all',
    tier: searchParams.get('tier') || 'all',
    flight_included: searchParams.get('flight_included') || 'all',
    departure_city: searchParams.get('departure_city') || 'all',
    theme: searchParams.get('theme') || 'all',
    tag: searchParams.get('tag') || 'all',
    max_price: searchParams.get('max_price') || '',
    max_nights: searchParams.get('max_nights') || '',
    sort: searchParams.get('sort') || 'popular',
  });

  const [openSection, setOpenSection] = useState('flight');

  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      q: searchParams.get('q') ?? prev.q,
      region: searchParams.get('region') ?? 'all',
      tour_mode: searchParams.get('tour_mode') ?? 'all',
      theme: searchParams.get('theme') ?? 'all',
      tag: searchParams.get('tag') ?? 'all',
    }));
  }, [searchParams]);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v && v !== 'all') params.set(k, v);
    });
    apiFetch(`/api/packages?${params.toString()}`)
      .then((d) => setPackages(d.packages))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [filters]);

  function resetAll() {
    setFilters({
      q: '',
      region: 'all',
      tour_mode: 'all',
      tier: 'all',
      flight_included: 'all',
      departure_city: 'all',
      theme: 'all',
      tag: 'all',
      max_price: '',
      max_nights: '',
      sort: 'popular',
    });
    setSearchParams({});
  }

  function handlePillClick(pill) {
    if (pill === 'All Packages') {
      setFilters((f) => ({ ...f, tour_mode: 'all', tag: 'all' }));
    } else if (pill === 'Group Tour' || pill === 'Customized Tour') {
      setFilters((f) => ({ ...f, tour_mode: pill, tag: 'all' }));
    } else {
      setFilters((f) => ({ ...f, tag: pill, tour_mode: 'all' }));
    }
  }

  const FilterPanel = () => (
    <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-[#F0EAE1]">
        <h3 className="font-display text-xl font-bold text-[#0054A6] flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-[#F7B500]" /> Filters
        </h3>
        <button
          type="button"
          onClick={resetAll}
          className="text-xs font-semibold text-[#F7B500] hover:underline flex items-center gap-1 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset
        </button>
      </div>

      {/* Region */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-2">Region</p>
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { id: 'all', label: 'All' },
            { id: 'international', label: 'Intl' },
            { id: 'domestic', label: 'India' },
          ].map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setFilters({ ...filters, region: r.id })}
              className={`py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                filters.region === r.id
                  ? 'bg-[#0054A6] text-white border-[#0054A6]'
                  : 'border-[#E2E8F0] text-[#64748B] hover:border-[#0054A6]'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Accordion: Flights */}
      <div className="border-t border-[#F0EAE1] pt-3">
        <button
          type="button"
          onClick={() => setOpenSection(openSection === 'flight' ? '' : 'flight')}
          className="w-full flex items-center justify-between text-sm font-semibold text-[#0054A6] cursor-pointer"
        >
          <span>Flights</span>
          <ChevronDown className={`w-4 h-4 transition ${openSection === 'flight' ? 'rotate-180' : ''}`} />
        </button>
        {openSection === 'flight' && (
          <div className="mt-2.5 space-y-1.5 text-xs">
            {[
              { id: 'all', label: 'All Packages' },
              { id: '1', label: 'With Flights' },
              { id: '0', label: 'Without Flights (Land Only)' },
            ].map((opt) => (
              <label key={opt.id} className="flex items-center gap-2 cursor-pointer py-1">
                <input
                  type="radio"
                  name="flight_included"
                  checked={filters.flight_included === opt.id}
                  onChange={() => setFilters({ ...filters, flight_included: opt.id })}
                  className="accent-[#F7B500]"
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Accordion: Departure City */}
      <div className="border-t border-[#F0EAE1] pt-3">
        <button
          type="button"
          onClick={() => setOpenSection(openSection === 'city' ? '' : 'city')}
          className="w-full flex items-center justify-between text-sm font-semibold text-[#0054A6] cursor-pointer"
        >
          <span>Departure City</span>
          <ChevronDown className={`w-4 h-4 transition ${openSection === 'city' ? 'rotate-180' : ''}`} />
        </button>
        {openSection === 'city' && (
          <div className="mt-2.5">
            <select
              value={filters.departure_city}
              onChange={(e) => setFilters({ ...filters, departure_city: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#D7CFC2] text-xs outline-none"
            >
              <option value="all">Any Departure City</option>
              {DEPARTURE_CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Accordion: Budget */}
      <div className="border-t border-[#F0EAE1] pt-3">
        <button
          type="button"
          onClick={() => setOpenSection(openSection === 'budget' ? '' : 'budget')}
          className="w-full flex items-center justify-between text-sm font-semibold text-[#0054A6] cursor-pointer"
        >
          <span>Budget Per Person</span>
          <ChevronDown className={`w-4 h-4 transition ${openSection === 'budget' ? 'rotate-180' : ''}`} />
        </button>
        {openSection === 'budget' && (
          <div className="mt-2.5 space-y-1.5 text-xs">
            {[
              { val: '', label: 'Any Budget' },
              { val: '50000', label: 'Under ₹50,000' },
              { val: '100000', label: 'Under ₹1,00,000' },
              { val: '250000', label: 'Under ₹2,50,000' },
            ].map((b) => (
              <label key={b.label} className="flex items-center gap-2 cursor-pointer py-1">
                <input
                  type="radio"
                  name="max_price"
                  checked={filters.max_price === b.val}
                  onChange={() => setFilters({ ...filters, max_price: b.val })}
                  className="accent-[#F7B500]"
                />
                <span>{b.label}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Accordion: Duration */}
      <div className="border-t border-[#F0EAE1] pt-3">
        <button
          type="button"
          onClick={() => setOpenSection(openSection === 'duration' ? '' : 'duration')}
          className="w-full flex items-center justify-between text-sm font-semibold text-[#0054A6] cursor-pointer"
        >
          <span>Duration</span>
          <ChevronDown className={`w-4 h-4 transition ${openSection === 'duration' ? 'rotate-180' : ''}`} />
        </button>
        {openSection === 'duration' && (
          <div className="mt-2.5 space-y-1.5 text-xs">
            {[
              { val: '', label: 'Any Duration' },
              { val: '5', label: 'Up to 5 Nights' },
              { val: '7', label: 'Up to 7 Nights' },
              { val: '10', label: 'Up to 10 Nights' },
            ].map((d) => (
              <label key={d.label} className="flex items-center gap-2 cursor-pointer py-1">
                <input
                  type="radio"
                  name="max_nights"
                  checked={filters.max_nights === d.val}
                  onChange={() => setFilters({ ...filters, max_nights: d.val })}
                  className="accent-[#F7B500]"
                />
                <span>{d.label}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Accordion: Tour Type / Tier */}
      <div className="border-t border-[#F0EAE1] pt-3">
        <button
          type="button"
          onClick={() => setOpenSection(openSection === 'tier' ? '' : 'tier')}
          className="w-full flex items-center justify-between text-sm font-semibold text-[#0054A6] cursor-pointer"
        >
          <span>Tour Tier</span>
          <ChevronDown className={`w-4 h-4 transition ${openSection === 'tier' ? 'rotate-180' : ''}`} />
        </button>
        {openSection === 'tier' && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {['all', 'Standard', 'Value', 'Premium'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setFilters({ ...filters, tier: t })}
                className={`px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                  filters.tier === t
                    ? 'bg-[#F7B500] text-[#003B75] border-[#F7B500]'
                    : 'border-[#E2E8F0] text-[#64748B]'
                }`}
              >
                {t === 'all' ? 'All' : t}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Themes */}
      <div className="border-t border-[#F0EAE1] pt-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-2">Themes</p>
        <div className="flex flex-wrap gap-1.5">
          {THEMES.map((th) => (
            <button
              key={th}
              type="button"
              onClick={() => setFilters({ ...filters, theme: filters.theme === th ? 'all' : th })}
              className={`px-2.5 py-1 rounded-full text-xs font-medium border cursor-pointer ${
                filters.theme === th
                  ? 'bg-[#0054A6] text-white border-[#0054A6]'
                  : 'border-[#E2E8F0] text-[#64748B] hover:border-[#0054A6]'
              }`}
            >
              {th}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="w-full px-4 sm:px-6 lg:px-10 py-8">
      {/* Top Search & Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0054A6]">
            {loading ? 'Loading Tour Packages...' : `${packages.length} Curated Holiday Packages`}
          </h1>
          <p className="text-sm text-[#64748B]">
            Filter by flights, departure city, budget, duration, and travel theme.
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-[#F7B500] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={filters.q}
            onChange={(e) => setFilters({ ...filters, q: e.target.value })}
            placeholder="Search city, country, or package..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#D7CFC2] text-sm outline-none focus:border-[#0054A6]"
          />
        </div>
      </div>

      {/* Horizontal Tag Pills */}
      <div className="flex flex-wrap items-center gap-2 mb-5">
        {TAG_PILLS.map((pill) => {
          const active =
            (pill === 'All Packages' && filters.tour_mode === 'all' && filters.tag === 'all') ||
            filters.tour_mode === pill ||
            filters.tag === pill;
          return (
            <button
              key={pill}
              type="button"
              onClick={() => handlePillClick(pill)}
              className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap border transition cursor-pointer ${
                active
                  ? 'bg-[#0054A6] text-white border-[#0054A6]'
                  : 'bg-white text-[#0054A6] border-[#E2E8F0] hover:border-[#0054A6]'
              }`}
            >
              {pill}
            </button>
          );
        })}
      </div>

      {/* Main Layout */}
      <div className="flex flex-col lg:flex-row gap-7">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-68 shrink-0">
          <div className="sticky top-24">
            <FilterPanel />
          </div>
        </aside>

        {/* Results Column */}
        <div className="flex-1 min-w-0">
          {/* Controls bar */}
          <div className="bg-white rounded-2xl border border-[#E2E8F0] px-4 py-3 mb-6 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#F4F6F9] border border-[#D7CFC2] text-xs font-semibold text-[#0054A6] cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4 text-[#F7B500]" /> Filters
            </button>

            <div className="flex items-center gap-2 text-xs">
              <span className="text-[#64748B] font-medium">Sort by:</span>
              <select
                value={filters.sort}
                onChange={(e) => setFilters({ ...filters, sort: e.target.value })}
                className="px-3 py-1.5 rounded-lg border border-[#D7CFC2] bg-[#F4F6F9] text-[#0054A6] font-semibold outline-none"
              >
                <option value="popular">Popularity</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="duration_asc">Duration: Short to Long</option>
                <option value="duration_desc">Duration: Long to Short</option>
              </select>
            </div>

            <div className="hidden sm:flex items-center gap-1 bg-[#F4F6F9] p-1 rounded-xl border border-[#E2E8F0]">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg cursor-pointer ${
                  viewMode === 'grid' ? 'bg-white shadow-sm text-[#F7B500]' : 'text-[#64748B]'
                }`}
                aria-label="Grid view"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-lg cursor-pointer ${
                  viewMode === 'list' ? 'bg-white shadow-sm text-[#F7B500]' : 'text-[#64748B]'
                }`}
                aria-label="List view"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-96 rounded-xl bg-[#E6EEF8] animate-pulse" />
              ))}
            </div>
          ) : packages.length === 0 ? (
            <div className="bg-white rounded-xl border border-[#E2E8F0] p-12 text-center space-y-3">
              <p className="font-display text-2xl font-bold text-[#0054A6]">No packages match your filters</p>
              <p className="text-sm text-[#64748B]">
                Try broadening your budget, duration, or departure city.
              </p>
              <button
                type="button"
                onClick={resetAll}
                className="px-5 py-2.5 rounded-xl bg-[#F7B500] text-[#003B75] text-sm font-semibold cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div
              className={
                viewMode === 'list'
                  ? 'space-y-4'
                  : 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5'
              }
            >
              {packages.map((pkg) => (
                <PackageCard
                  key={pkg.id}
                  pkg={pkg}
                  viewMode={viewMode}
                  onEnquire={(p) =>
                    onOpenEnquiry?.({
                      type: 'package',
                      package_id: p.id,
                      package_title: p.title,
                      destination_name: p.destination_name,
                      title: 'Enquire About This Tour',
                    })
                  }
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 bg-[#0054A6]/60 backdrop-blur-sm flex justify-end">
          <div className="bg-[#F4F6F9] w-full max-w-sm h-full overflow-y-auto p-4">
            <div className="flex justify-end mb-3">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-2 rounded-full bg-white text-[#0054A6] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <FilterPanel />
          </div>
        </div>
      )}
    </div>
  );
}
