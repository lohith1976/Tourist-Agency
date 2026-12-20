import { Link } from 'react-router-dom';
import { MapPin, ArrowRight } from 'lucide-react';
import { formatINR } from '../lib/api';

export default function DestinationCard({ dest }) {
  return (
    <Link
      to={`/destinations/${dest.slug}`}
      className="group bg-white rounded-xl border border-[#E2E8F0] overflow-hidden hover:border-[#0054A6] hover:shadow-md transition-all flex flex-col h-full"
    >
      <div className="relative h-48 overflow-hidden bg-[#E6EEF8]/40 shrink-0">
        <img
          src={dest.image_url}
          alt={`${dest.name}, ${dest.country}`}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <span className="absolute top-3 left-3 px-3 py-1 rounded bg-[#0054A6]/95 text-white text-xs font-semibold">
          {dest.sub_region || (dest.region_type === 'international' ? 'International' : 'India')}
        </span>
      </div>
      <div className="p-5 flex-1 flex flex-col justify-between gap-3.5">
        <div>
          <p className="text-xs font-medium text-[#64748B] flex items-center gap-1.5 mb-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#0054A6] shrink-0" /> {dest.country}
          </p>
          <h3 className="font-display text-xl font-bold text-[#0054A6] group-hover:text-[#003B75] transition leading-snug mb-1.5">
            {dest.name}
          </h3>
          <p className="text-sm text-[#1E293B]/85 line-clamp-2 leading-relaxed">{dest.tagline}</p>
        </div>
        <div className="pt-3 border-t border-[#E6EEF8] flex items-center justify-between text-sm mt-auto">
          <span className="font-bold text-[#0054A6]">
            {dest.starting_price ? `From ${formatINR(dest.starting_price)}` : dest.best_time}
          </span>
          <span className="text-[#0054A6] font-semibold inline-flex items-center gap-1 group-hover:translate-x-0.5 transition">
            Explore <ArrowRight className="w-4 h-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}
