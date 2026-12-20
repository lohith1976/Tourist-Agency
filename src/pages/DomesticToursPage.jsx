import { useEffect, useState } from 'react';
import { apiFetch } from '../lib/api';
import DestinationCard from '../components/DestinationCard';
import PackageCard from '../components/PackageCard';

export default function DomesticToursPage({ onOpenEnquiry }) {
  const [destinations, setDestinations] = useState([]);
  const [packages, setPackages] = useState([]);
  const [subFilter, setSubFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch('/api/destinations?region=domestic'),
      apiFetch('/api/packages?region=domestic'),
    ])
      .then(([dRes, pRes]) => {
        setDestinations(dRes.destinations);
        setPackages(pRes.packages);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const regions = ['All', 'South India', 'North India', 'East & West India'];
  const visibleDestinations =
    subFilter === 'All' ? destinations : destinations.filter((d) => d.sub_region === subFilter);

  return (
    <div className="w-full px-4 sm:px-6 lg:px-10 py-8 space-y-10">
      {/* Header */}
      <div className="bg-[#0054A6] text-white rounded-xl p-6 sm:p-8">
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#E6EEF8] font-semibold mb-1.5">
          Incredible India
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold mb-2">
          Domestic Indian Tours
        </h1>
        <p className="text-sm sm:text-base text-white/85 max-w-2xl">
          Explore our 12 curated Indian destinations across South India’s mist-covered hills and
          backwaters, North India’s Himalayan valleys and royal palaces, and Goa &amp; Darjeeling.
        </p>
      </div>

      {/* Regional Destination Filter */}
      <section>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <h2 className="font-display text-3xl font-bold text-[#0054A6]">
            12 Indian Destinations
          </h2>
          <div className="flex flex-wrap gap-2">
            {regions.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setSubFilter(r)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                  subFilter === r
                    ? 'bg-[#0054A6] text-white border-[#0054A6]'
                    : 'bg-white text-[#1E293B] border-[#E2E8F0] hover:border-[#0054A6]'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-72 rounded-xl bg-[#E6EEF8]/50 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {visibleDestinations.map((dest) => (
              <DestinationCard key={dest.id} dest={dest} />
            ))}
          </div>
        )}
      </section>

      {/* Domestic Packages */}
      <section>
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0054A6] mb-5">
          All Domestic Tour Packages ({packages.length})
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {packages.map((pkg) => (
            <PackageCard
              key={pkg.id}
              pkg={pkg}
              onEnquire={(p) =>
                onOpenEnquiry?.({
                  type: 'package',
                  package_id: p.id,
                  package_title: p.title,
                  destination_name: p.destination_name,
                })
              }
            />
          ))}
        </div>
      </section>
    </div>
  );
}
