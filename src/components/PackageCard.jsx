import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plane,
  Hotel,
  Camera,
  FileCheck2,
  Utensils,
  UserCheck,
  Star,
  ChevronLeft,
  ChevronRight,
  GitCompareArrows,
} from 'lucide-react';
import { formatINR } from '../lib/api';
import { useCompare } from '../context/CompareContext';

export default function PackageCard({ pkg, viewMode = 'grid', onEnquire }) {
  const { compareList, toggleCompare } = useCompare();
  const [imgIndex, setImgIndex] = useState(0);

  const gallery = pkg.gallery?.length
    ? pkg.gallery
    : ['https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1000&q=80'];
  const isCompared = compareList.some((p) => p.id === pkg.id);

  const inclusions = [
    { label: 'Flights', icon: Plane, active: pkg.flight_included },
    { label: 'Hotels', icon: Hotel, active: true },
    { label: 'Tours', icon: Camera, active: pkg.sightseeing_included },
    { label: 'Visa', icon: FileCheck2, active: pkg.visa_included },
    { label: 'Meals', icon: Utensils, active: pkg.meals_included },
    { label: 'Guide', icon: UserCheck, active: pkg.tour_manager_included },
  ];

  const isList = viewMode === 'list';

  return (
    <div
      className={`group bg-white rounded-xl border border-[#E2E8F0] overflow-hidden hover:border-[#0054A6] transition-colors flex h-full ${
        isList ? 'flex-col md:flex-row' : 'flex-col'
      }`}
    >
      {/* Image section */}
      <div className={`relative overflow-hidden bg-[#E6EEF8]/40 shrink-0 ${isList ? 'md:w-72 h-48 md:h-auto' : 'h-44'}`}>
        <img
          src={gallery[imgIndex]}
          alt={pkg.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0054A6]/60 via-transparent to-transparent pointer-events-none" />

        {/* Top badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
          {pkg.tags?.[0] && (
            <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-[#F7B500] text-[#003B75]">
              {pkg.tags[0]}
            </span>
          )}
          <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-[#0054A6]/90 text-white">
            {pkg.duration_nights}N / {pkg.duration_days}D
          </span>
        </div>

        {/* Compare toggle */}
        <button
          type="button"
          onClick={() => toggleCompare(pkg)}
          title="Compare package"
          className={`absolute top-2.5 right-2.5 px-2 py-0.5 rounded text-[10px] font-semibold flex items-center gap-1 transition cursor-pointer ${
            isCompared
              ? 'bg-[#0054A6] text-white'
              : 'bg-white/95 text-[#1E293B] hover:bg-white'
          }`}
        >
          <GitCompareArrows className="w-3 h-3" />
          <span>{isCompared ? 'Added' : 'Compare'}</span>
        </button>

        {/* Carousel arrows */}
        {gallery.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                setImgIndex((i) => (i - 1 + gallery.length) % gallery.length);
              }}
              className="absolute left-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded bg-white/90 text-[#1E293B] flex items-center justify-center opacity-0 group-hover:opacity-100 transition cursor-pointer"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                setImgIndex((i) => (i + 1) % gallery.length);
              }}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded bg-white/90 text-[#1E293B] flex items-center justify-center opacity-0 group-hover:opacity-100 transition cursor-pointer"
              aria-label="Next image"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </>
        )}

        {/* Bottom rating */}
        <div className="absolute bottom-2.5 left-2.5 flex items-center gap-1.5 text-white text-[11px]">
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-black/45 font-semibold">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            {pkg.rating}
          </span>
          <span className="text-white/90">({pkg.review_count?.toLocaleString()})</span>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-3.5">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#64748B] mb-1.5">
            <span className="text-[#0054A6] font-semibold">{pkg.destination_name}</span>
            <span>·</span>
            <span>{pkg.tour_mode}</span>
            <span>·</span>
            <span className="px-2 py-0.5 rounded bg-[#F4F6F9] border border-[#E2E8F0] text-[#1E293B] text-[11px]">
              {pkg.tier}
            </span>
          </div>

          <Link to={`/packages/${pkg.slug}`}>
            <h3 className="font-display text-lg font-bold text-[#0054A6] group-hover:text-[#003B75] transition leading-snug line-clamp-2 min-h-[3.25rem]">
              {pkg.title}
            </h3>
          </Link>

          <p className="text-xs text-[#64748B] mt-1.5 line-clamp-1">
            {pkg.cities_breakdown?.join(' · ')}
          </p>

          {/* 6 Inclusions */}
          <div className="grid grid-cols-6 gap-1 mt-3 pt-2.5 border-t border-[#E6EEF8]/60">
            {inclusions.map((inc) => {
              const Icon = inc.icon;
              return (
                <div
                  key={inc.label}
                  className={`flex flex-col items-center text-center gap-0.5 ${
                    inc.active ? 'text-[#1E293B]' : 'text-[#C5BEB2] line-through'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${inc.active ? 'text-[#0054A6]' : 'text-[#CBD5E1]'}`} />
                  <span className="text-[9px] font-medium leading-none">{inc.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Pricing & CTAs */}
        <div className="pt-3.5 border-t border-[#E6EEF8] flex items-end justify-between gap-2 mt-auto">
          <div>
            {pkg.discount_percent > 0 && (
              <div className="flex items-center gap-1.5 mb-0.5">
                <span className="text-xs text-[#64748B] line-through">{formatINR(pkg.mrp_per_adult)}</span>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#F7B500] text-[#003B75]">
                  {pkg.discount_percent}% OFF
                </span>
              </div>
            )}
            <p className="text-xl font-bold text-[#0054A6] leading-none">{formatINR(pkg.price_per_adult)}</p>
            <p className="text-xs text-[#64748B] mt-1">per adult</p>
          </div>

          <div className="flex items-center gap-2">
            {onEnquire && (
              <button
                type="button"
                onClick={() => onEnquire(pkg)}
                className="px-3 py-2 rounded-lg border border-[#CBD5E1] text-xs font-semibold text-[#1E293B] hover:border-[#0054A6] hover:bg-[#F4F6F9] transition cursor-pointer"
              >
                Enquire
              </button>
            )}
            <Link
              to={`/packages/${pkg.slug}`}
              className="px-3.5 py-2 rounded-lg bg-[#0054A6] hover:bg-[#003B75] text-white text-xs font-semibold transition whitespace-nowrap"
            >
              View Details
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
