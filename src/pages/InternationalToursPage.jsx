import { useEffect, useState } from 'react';
import { apiFetch } from '../lib/api';
import DestinationCard from '../components/DestinationCard';
import PackageCard from '../components/PackageCard';

export default function InternationalToursPage({ onOpenEnquiry }) {
  const [destinations, setDestinations] = useState([]);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch('/api/destinations?region=international'),
      apiFetch('/api/packages?region=international'),
    ])
      .then(([dRes, pRes]) => {
        setDestinations(dRes.destinations);
        setPackages(pRes.packages);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="w-full px-4 sm:px-6 lg:px-10 py-8 space-y-10">
      <div className="bg-[#0054A6] text-white rounded-xl p-6 sm:p-8">
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#E6EEF8] font-semibold mb-1.5">
          Short-Haul International Escapes
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold mb-2">
          International Tours
        </h1>
        <p className="text-sm sm:text-base text-white/85 max-w-2xl">
          Handpicked tropical and city getaways in Bali, Thailand, and Singapore—complete with visa
          assistance, central 4-star &amp; 5-star stays, and guided excursions.
        </p>
      </div>

      <section>
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0054A6] mb-5">
          Featured International Destinations ({destinations.length})
        </h2>
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-72 rounded-xl bg-[#E6EEF8]/50 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {destinations.map((dest) => (
              <DestinationCard key={dest.id} dest={dest} />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="font-display text-3xl font-bold text-[#0054A6] mb-6">
          International Tour Packages ({packages.length})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
