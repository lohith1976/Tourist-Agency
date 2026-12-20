import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { apiFetch } from '../lib/api';
import DestinationCard from '../components/DestinationCard';

export default function DestinationsPage() {
  const [destinations, setDestinations] = useState([]);
  const [region, setRegion] = useState('all');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (region !== 'all') params.set('region', region);
    if (query.trim()) params.set('q', query.trim());
    apiFetch(`/api/destinations?${params.toString()}`)
      .then((d) => setDestinations(d.destinations))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [region, query]);

  const domestic = destinations.filter((d) => d.region_type === 'domestic');
  const international = destinations.filter((d) => d.region_type === 'international');

  return (
    <div className="w-full px-4 sm:px-6 lg:px-10 py-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0054A6] mb-1">
            Curated Collection ({destinations.length} Destinations)
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#0054A6]">
            Explore Destinations
          </h1>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search destination or state..."
              className="w-full sm:w-64 pl-10 pr-4 py-2.5 rounded-lg bg-white border border-[#E2E8F0] text-sm outline-none focus:border-[#0054A6]"
            />
          </div>
          <div className="inline-flex p-1 rounded-lg bg-white border border-[#E2E8F0] shrink-0">
            {[
              { id: 'all', label: 'All (15)' },
              { id: 'domestic', label: 'India (12)' },
              { id: 'international', label: 'International (3)' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setRegion(tab.id)}
                className={`px-3.5 py-1.5 rounded text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                  region === tab.id ? 'bg-[#0054A6] text-white' : 'text-[#1E293B] hover:bg-[#F4F6F9]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-72 rounded-xl bg-[#E6EEF8]/50 animate-pulse" />
          ))}
        </div>
      ) : destinations.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#E2E8F0] p-12 text-center">
          <p className="font-display text-2xl font-bold text-[#0054A6]">No destinations matched</p>
          <p className="text-sm text-[#64748B] mt-1">Try clearing your search or switching regions.</p>
        </div>
      ) : (
        <>
          {domestic.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0054A6]">
                Indian Destinations ({domestic.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {domestic.map((dest) => (
                  <DestinationCard key={dest.id} dest={dest} />
                ))}
              </div>
            </section>
          )}

          {international.length > 0 && (
            <section className="space-y-4 pt-6 border-t border-[#E2E8F0]">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0054A6]">
                International Getaways ({international.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {international.map((dest) => (
                  <DestinationCard key={dest.id} dest={dest} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
