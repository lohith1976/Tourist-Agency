import { useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Calendar, Coins, FileCheck2, MapPin, ArrowLeft, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { apiFetch } from '../lib/api';
import PackageCard from '../components/PackageCard';

export default function DestinationDetailPage({ onOpenEnquiry }) {
  const { slug } = useParams();
  const [destination, setDestination] = useState(null);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const galleryScrollRef = useRef(null);

  function scrollGallery(dir) {
    if (!galleryScrollRef.current) return;
    galleryScrollRef.current.scrollBy({ left: dir * 400, behavior: 'smooth' });
  }

  useEffect(() => {
    setLoading(true);
    setError('');
    setLightboxIdx(null);
    apiFetch(`/api/destinations/${slug}`)
      .then((d) => {
        setDestination(d.destination);
        setPackages(d.packages);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="w-full px-4 sm:px-6 lg:px-10 py-12">
        <div className="h-80 rounded-xl bg-[#E6EEF8] animate-pulse" />
      </div>
    );
  }

  if (error || !destination) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="font-display text-3xl font-bold text-[#0054A6] mb-2">Destination Not Found</h1>
        <p className="text-sm text-[#64748B] mb-6">{error}</p>
        <Link to="/destinations" className="px-5 py-2.5 rounded-lg bg-[#0054A6] text-white text-sm font-semibold">
          Back to Destinations
        </Link>
      </div>
    );
  }

  const gallery = destination.gallery?.length ? destination.gallery : [destination.image_url];

  return (
    <div>
      {/* Hero */}
      <section className="relative h-64 sm:h-72 bg-[#0054A6]">
        <img src={destination.image_url} alt={destination.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0054A6]/90 via-[#0054A6]/45 to-transparent" />
        <div className="absolute inset-0 w-full px-4 sm:px-6 lg:px-10 flex flex-col justify-end pb-10 text-white">
          <Link
            to="/destinations"
            className="inline-flex items-center gap-1.5 text-xs text-white/85 hover:text-white mb-3 w-fit"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> All Destinations
          </Link>
          <p className="text-xs uppercase tracking-[0.2em] text-[#E6EEF8] font-semibold flex items-center gap-1.5 mb-1">
            <MapPin className="w-3.5 h-3.5" /> {destination.country}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold">{destination.name} Holidays</h1>
          <p className="text-sm sm:text-base text-white/90 mt-2 max-w-2xl">{destination.tagline}</p>
        </div>
      </section>

      <div className="w-[94%] max-w-[1720px] mx-auto py-8 space-y-10">
        {/* Scrollable Related Destination Photo Gallery */}
        <section>
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#0054A6]">
                {destination.name} Photo Gallery
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                {gallery.length} Photos · Scroll or click any photo to open full view
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => scrollGallery(-1)}
                className="w-9 h-9 rounded-full bg-white border border-[#CBD5E1] hover:border-[#0054A6] text-[#0054A6] flex items-center justify-center cursor-pointer transition"
                aria-label="Scroll gallery left"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollGallery(1)}
                className="w-9 h-9 rounded-full bg-white border border-[#CBD5E1] hover:border-[#0054A6] text-[#0054A6] flex items-center justify-center cursor-pointer transition"
                aria-label="Scroll gallery right"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            ref={galleryScrollRef}
            className="flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-2"
          >
            {gallery.map((imgUrl, idx) => (
              <button
                key={`${imgUrl}-${idx}`}
                type="button"
                onClick={() => setLightboxIdx(idx)}
                className="group relative min-w-[260px] sm:min-w-[340px] lg:min-w-[380px] h-52 sm:h-60 rounded-xl overflow-hidden border border-[#E2E8F0] snap-start shrink-0 cursor-pointer"
              >
                <img
                  src={imgUrl}
                  alt={`${destination.name} view ${idx + 1}`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-[#0054A6]/0 group-hover:bg-[#0054A6]/15 transition" />
                <span className="absolute bottom-2.5 right-2.5 px-2.5 py-0.5 rounded bg-black/60 text-white text-[11px] font-medium">
                  {idx + 1} / {gallery.length}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Destination Info Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-xl border border-[#E2E8F0] p-6 sm:p-8">
            <h2 className="font-display text-2xl font-bold text-[#0054A6] mb-3">
              About {destination.name}
            </h2>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">{destination.description}</p>
          </div>
          <div className="bg-white rounded-xl border border-[#E2E8F0] p-6 space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <Calendar className="w-5 h-5 text-[#0054A6] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#0054A6]">Best Time to Visit</p>
                <p className="text-xs text-[#64748B]">{destination.best_time}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Coins className="w-5 h-5 text-[#0054A6] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#0054A6]">Local Currency</p>
                <p className="text-xs text-[#64748B]">{destination.currency}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <FileCheck2 className="w-5 h-5 text-[#0054A6] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#0054A6]">Visa &amp; Entry</p>
                <p className="text-xs text-[#64748B]">{destination.visa_info}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Packages */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <h2 className="font-display text-3xl font-bold text-[#0054A6]">
              {packages.length} {destination.name} Tour Package{packages.length === 1 ? '' : 's'}
            </h2>
            <button
              type="button"
              onClick={() =>
                onOpenEnquiry?.({
                  type: 'travel_enquiry',
                  destination_name: destination.name,
                  title: `Customise Your ${destination.name} Trip`,
                })
              }
              className="px-5 py-2.5 rounded-lg bg-[#F7B500] hover:bg-[#E0A400] text-[#003B75] text-xs font-semibold cursor-pointer"
            >
              Enquire About {destination.name}
            </button>
          </div>

          {packages.length === 0 ? (
            <div className="bg-white rounded-xl border border-[#E2E8F0] p-10 text-center">
              <p className="text-sm text-[#64748B]">
                No fixed departures listed yet — send an enquiry for a custom itinerary!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {packages.map((pkg) => (
                <PackageCard
                  key={pkg.id}
                  pkg={pkg}
                  onEnquire={(p) =>
                    onOpenEnquiry?.({
                      type: 'travel_enquiry',
                      package_id: p.id,
                      package_title: p.title,
                      destination_name: destination.name,
                    })
                  }
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Lightbox Modal with Thumbnail Strip */}
      {lightboxIdx !== null && (
        <div className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-center p-4 gap-4">
          <div className="w-full max-w-5xl flex items-center justify-between text-white">
            <span className="text-sm font-medium">
              {destination.name} · Photo {lightboxIdx + 1} of {gallery.length}
            </span>
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              className="p-2 rounded-full bg-white/15 hover:bg-white/25 text-white cursor-pointer"
              aria-label="Close gallery"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="relative flex items-center justify-center w-full max-w-5xl">
            <button
              type="button"
              onClick={() => setLightboxIdx((i) => (i - 1 + gallery.length) % gallery.length)}
              className="absolute left-2 sm:left-4 p-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white cursor-pointer"
              aria-label="Previous photo"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <img
              src={gallery[lightboxIdx]}
              alt={`${destination.name} gallery ${lightboxIdx + 1}`}
              className="max-h-[68vh] max-w-[88vw] rounded-xl object-contain"
            />
            <button
              type="button"
              onClick={() => setLightboxIdx((i) => (i + 1) % gallery.length)}
              className="absolute right-2 sm:right-4 p-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white cursor-pointer"
              aria-label="Next photo"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>

          {/* Clickable Thumbnail Strip inside Lightbox */}
          <div className="flex items-center gap-2.5 overflow-x-auto max-w-full py-1">
            {gallery.map((thumb, idx) => (
              <button
                key={`thumb-${idx}`}
                type="button"
                onClick={() => setLightboxIdx(idx)}
                className={`w-16 h-12 rounded-lg overflow-hidden border-2 shrink-0 cursor-pointer transition ${
                  idx === lightboxIdx ? 'border-[#F7B500] opacity-100' : 'border-transparent opacity-60 hover:opacity-100'
                }`}
              >
                <img src={thumb} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
