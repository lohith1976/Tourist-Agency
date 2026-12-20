import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Star,
  Play,
  X,
  Compass,
  SlidersHorizontal,
  ShieldCheck,
  Quote,
} from 'lucide-react';
import { apiFetch, formatINR } from '../lib/api';
import PackageCard from '../components/PackageCard';

const HERO_SLIDES = [
  {
    badge: 'Incredible India · 2027 Departures',
    title: 'Discover India, One Journey at a Time.',
    subtitle:
      'From the peaceful mountains of Kashmir to the tropical beauty of Kerala, explore unforgettable journeys crafted with local expertise.',
    image: 'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1920&q=85',
    ctaLink: '/destinations/kashmir',
    ctaLabel: 'Explore Kashmir',
  },
  {
    badge: 'Backwaters & Tea Hills',
    title: 'Serene Kerala Houseboats & Munnar Mist',
    subtitle:
      'Private kettuvallam cruises, rolling emerald tea estates, and handpicked boutique hill resorts.',
    image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1920&q=85',
    ctaLink: '/destinations/munnar',
    ctaLabel: 'Explore Kerala',
  },
  {
    badge: 'Royal Heritage Circuits',
    title: 'Palaces of Jaipur, Udaipur & Taj Mahal',
    subtitle:
      'Experience Rajput grandeur, heritage haveli stays, and historian-guided monument tours.',
    image: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1920&q=85',
    ctaLink: '/destinations/jaipur',
    ctaLabel: 'Explore Rajasthan',
  },
];

const QUICK_TABS = [
  { label: 'All Holidays', to: '/packages' },
  { label: 'Domestic India', to: '/domestic-tours' },
  { label: 'International', to: '/international-tours' },
  { label: 'Honeymoon', to: '/packages?theme=Honeymoon' },
  { label: 'Family Tours', to: '/packages?theme=Family' },
  { label: 'Group Tours', to: '/packages?tour_mode=Group%20Tour' },
];

const TRAVEL_VIDEOS = [
  {
    id: 'kashmir',
    title: 'Kashmir: Dal Lake & Gulmarg Snow Trails',
    duration: '02:15',
    location: 'Jammu & Kashmir',
    poster: 'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1200&q=80',
    embedUrl: 'https://www.youtube-nocookie.com/embed/J9888j5nL9s?autoplay=1&rel=0',
    link: '/destinations/kashmir',
  },
  {
    id: 'kerala',
    title: 'Kerala: Munnar Tea Hills & Alleppey Backwaters',
    duration: '01:50',
    location: 'Kerala, South India',
    poster: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80',
    embedUrl: 'https://www.youtube-nocookie.com/embed/R83BlU5nnbs?autoplay=1&rel=0',
    link: '/destinations/munnar',
  },
  {
    id: 'rajasthan',
    title: 'Royal Rajasthan: Jaipur Forts & Udaipur Lakes',
    duration: '02:40',
    location: 'Rajasthan, North India',
    poster: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1200&q=80',
    embedUrl: 'https://www.youtube-nocookie.com/embed/sJ-g28z7l3I?autoplay=1&rel=0',
    link: '/destinations/jaipur',
  },
];

const EXPERIENCES = [
  {
    name: 'Mountain Escapes',
    subtitle: 'Kashmir, Manali, Ooty & Darjeeling',
    image: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1000&q=80',
    query: '/packages?theme=Adventure',
    span: 'lg:col-span-2 lg:row-span-2',
  },
  {
    name: 'Beach Holidays',
    subtitle: 'Goa, Bali & Thailand',
    image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=900&q=80',
    query: '/destinations/goa',
    span: '',
  },
  {
    name: 'Heritage Journeys',
    subtitle: 'Jaipur, Udaipur & Agra',
    image: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=900&q=80',
    query: '/packages?theme=Cultural',
    span: '',
  },
  {
    name: 'Nature Retreats',
    subtitle: 'Munnar, Coorg & Kodaikanal',
    image: 'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=900&q=80',
    query: '/destinations/munnar',
    span: '',
  },
  {
    name: 'Romantic Getaways',
    subtitle: 'Alleppey Houseboats & Bali Villas',
    image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=900&q=80',
    query: '/packages?theme=Honeymoon',
    span: '',
  },
];

const JOURNEY_STEPS = [
  {
    step: '01',
    icon: Compass,
    title: 'Discover Destinations',
    desc: 'Browse our 12 curated Indian regions and 3 handpicked international getaways with seasonal guides.',
  },
  {
    step: '02',
    icon: SlidersHorizontal,
    title: 'Enquire or Check Itinerary',
    desc: 'Request a callback, send a travel enquiry, or submit your draft itinerary for expert review.',
  },
  {
    step: '03',
    icon: ShieldCheck,
    title: 'Personalised Plan & Support',
    desc: 'Our specialists contact you personally with tailored hotels, pricing, and 24×7 trip support.',
  },
];

const TESTIMONIALS = [
  {
    name: 'Kanan Nanavati',
    date: 'June, 2025',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=160&q=80',
    quote:
      'We completed our Kashmir & Himalayan family trip in June 2025 as a group of six. Despite weather changes, the Pack Your Bags team ensured smooth transfers and memorable sightseeing throughout Srinagar and Gulmarg.',
  },
  {
    name: 'Geetha Guruswamy',
    date: 'January, 2026',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=160&q=80',
    quote:
      'It was a pleasure travelling with Pack Your Bags again—first Kerala Backwaters, now Bali—both trips were fantastic! We loved the hotels, itinerary, food, and our Tour Manager’s engaging guidance.',
  },
  {
    name: 'Lawrence Yesudass',
    date: 'December, 2025',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=160&q=80',
    quote:
      'My family and I enjoyed a wonderful Royal Rajasthan holiday with Pack Your Bags last December. From Jaipur’s Amber Fort to Udaipur’s Lake Pichola, the entire trip was well-planned, seamless, and truly memorable.',
  },
  {
    name: 'Arpita Deshmukh',
    date: 'February, 2026',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=160&q=80',
    quote:
      'Our Munnar & Alleppey private houseboat retreat was effortless from start to finish. Transparent pricing, punctual drivers, and wonderful local recommendations.',
  },
];

export default function HomePage({ onOpenEnquiry }) {
  const navigate = useNavigate();
  const [slide, setSlide] = useState(0);
  const [searchInput, setSearchInput] = useState('');
  const [trendingTab, setTrendingTab] = useState('domestic');
  const [destinations, setDestinations] = useState([]);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeVideo, setActiveVideo] = useState(null);
  const [testimonialIdx, setTestimonialIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlide((s) => (s + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    Promise.all([apiFetch('/api/destinations'), apiFetch('/api/packages')])
      .then(([dRes, pRes]) => {
        setDestinations(dRes.destinations);
        setPackages(pRes.packages);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  function handleHeroSearch(e) {
    e.preventDefault();
    navigate(`/packages?q=${encodeURIComponent(searchInput.trim())}`);
  }

  const currentHero = HERO_SLIDES[slide];
  const trendingDestinations =
    trendingTab === 'domestic'
      ? destinations.filter((d) => d.region_type === 'domestic').slice(0, 6)
      : destinations.filter((d) => d.region_type === 'international').slice(0, 3);

  const featuredPackages = packages.filter((p) => p.featured).slice(0, 4);
  const domesticTours = packages.filter((p) => p.region_type === 'domestic').slice(0, 4);
  const specialOffers = packages.filter((p) => p.discount_percent >= 15).slice(0, 3);

  // Asymmetric bento layout classes for the 6 featured Indian destinations
  const bentoSpans = [
    'md:col-span-2 md:row-span-2',
    'md:col-span-1 md:row-span-2',
    'md:col-span-1',
    'md:col-span-1',
    'md:col-span-2',
    'md:col-span-2',
  ];

  return (
    <div>
      {/* 1. Panoramic Hero Section */}
      <section className="relative min-h-[480px] lg:min-h-[540px] flex items-center bg-[#0054A6] overflow-hidden">
        {HERO_SLIDES.map((s, idx) => (
          <img
            key={s.title}
            src={s.image}
            alt={s.title}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
              idx === slide ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0054A6]/90 via-[#0054A6]/60 to-[#0054A6]/20" />

        <div className="relative w-[94%] max-w-[1720px] mx-auto pt-12 pb-20 sm:py-16">
          <div className="max-w-3xl text-white">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#F7B500] mb-2">
              {currentHero.badge}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold leading-[1.15] mb-3">
              {currentHero.title}
            </h1>
            <p className="text-sm sm:text-base text-white/90 mb-6 max-w-2xl leading-relaxed">
              {currentHero.subtitle}
            </p>

            {/* Creative Search Panel */}
            <div className="bg-white/95 backdrop-blur-md rounded-xl p-2.5 shadow-xl border border-[#E2E8F0] max-w-2xl">
              <div className="flex flex-wrap gap-1.5 px-2 pt-1 pb-2.5 border-b border-[#E6EEF8] mb-2.5">
                {QUICK_TABS.map((t) => (
                  <Link
                    key={t.label}
                    to={t.to}
                    className="px-3 py-1 rounded text-xs font-medium text-[#0054A6] hover:bg-[#E6EEF8]/60 transition"
                  >
                    {t.label}
                  </Link>
                ))}
              </div>
              <form onSubmit={handleHeroSearch} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <div className="flex items-center gap-2.5 px-3 flex-1">
                  <Search className="w-4 h-4 text-[#F7B500] shrink-0" />
                  <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder='Search "Kashmir", "Munnar", "Jaipur", "Bali"...'
                    className="w-full py-2 text-sm text-[#1E293B] placeholder:text-[#64748B] outline-none bg-transparent"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-lg bg-[#F7B500] hover:bg-[#E0A400] text-[#003B75] font-semibold text-sm transition cursor-pointer shrink-0"
                >
                  Search Holidays
                </button>
              </form>
            </div>

            <div className="flex flex-wrap items-center gap-4 mt-5">
              <Link
                to="/destinations"
                className="text-xs sm:text-sm font-semibold text-[#E6EEF8] hover:text-white inline-flex items-center gap-1.5"
              >
                Explore All 15 Destinations <ArrowRight className="w-4 h-4" />
              </Link>
              <span className="text-white/30">|</span>
              <Link
                to={currentHero.ctaLink}
                className="text-xs sm:text-sm font-semibold text-white hover:text-[#E6EEF8] inline-flex items-center gap-1.5"
              >
                {currentHero.ctaLabel} <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* Carousel Arrows */}
        <div className="absolute bottom-6 right-6 lg:right-12 flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setSlide((s) => (s - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
            className="w-10 h-10 rounded-lg bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer backdrop-blur-sm"
            aria-label="Previous slide"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setSlide((s) => (s + 1) % HERO_SLIDES.length)}
            className="w-10 h-10 rounded-lg bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer backdrop-blur-sm"
            aria-label="Next slide"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </section>

      {/* 2. Asymmetric Destination Showcase (Editorial Bento Grid) */}
      <section className="w-[94%] max-w-[1720px] mx-auto py-12 lg:py-14">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-7">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-[28px] font-semibold text-[#0054A6] mb-1.5">
              Trending Destinations
            </h2>
            <p className="text-sm sm:text-[15px] text-[#475569] leading-relaxed">
              Handpicked Indian hill stations, royal heritage cities, coastal retreats, and three short-haul international getaways.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="inline-flex p-1 rounded-lg bg-white border border-[#E2E8F0]">
              <button
                type="button"
                onClick={() => setTrendingTab('domestic')}
                className={`px-4 py-2 rounded text-xs font-semibold transition cursor-pointer ${
                  trendingTab === 'domestic'
                    ? 'bg-[#0054A6] text-white'
                    : 'text-[#1E293B] hover:bg-[#F4F6F9]'
                }`}
              >
                India &amp; Around (12)
              </button>
              <button
                type="button"
                onClick={() => setTrendingTab('international')}
                className={`px-4 py-2 rounded text-xs font-semibold transition cursor-pointer ${
                  trendingTab === 'international'
                    ? 'bg-[#0054A6] text-white'
                    : 'text-[#1E293B] hover:bg-[#F4F6F9]'
                }`}
              >
                International (3)
              </button>
            </div>
            <Link
              to="/destinations"
              className="px-4 py-2.5 rounded-lg border border-[#0054A6] text-xs font-semibold text-[#0054A6] hover:bg-[#0054A6] hover:text-white transition"
            >
              View All 15
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-64 rounded-xl bg-[#E6EEF8]/50 animate-pulse" />
            ))}
          </div>
        ) : trendingTab === 'domestic' ? (
          <div className="grid grid-cols-1 md:grid-cols-4 auto-rows-[230px] gap-5">
            {trendingDestinations.map((dest, idx) => (
              <Link
                key={dest.id}
                to={`/destinations/${dest.slug}`}
                className={`group relative rounded-xl overflow-hidden border border-[#E2E8F0] ${bentoSpans[idx] || ''}`}
              >
                <img
                  src={dest.image_url}
                  alt={dest.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0054A6]/90 via-[#0054A6]/20 to-transparent" />
                <span className="absolute top-3.5 left-3.5 px-2.5 py-1 rounded bg-white/95 text-[#0054A6] text-[11px] font-semibold">
                  {dest.sub_region}
                </span>
                <div className="absolute bottom-4 left-5 right-5 text-white flex items-end justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#E6EEF8] flex items-center gap-1 mb-0.5">
                      <MapPin className="w-3.5 h-3.5 text-[#F7B500]" /> {dest.country}
                    </p>
                    <h3 className="font-display text-xl sm:text-2xl font-semibold leading-tight">
                      {dest.name}
                    </h3>
                  </div>
                  <span className="px-3 py-1.5 rounded-lg bg-[#F7B500] text-[#003B75] text-xs font-semibold shrink-0">
                    {dest.starting_price ? `From ${formatINR(dest.starting_price)}` : 'Explore'}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {trendingDestinations.map((dest) => (
              <Link
                key={dest.id}
                to={`/destinations/${dest.slug}`}
                className="group relative h-[360px] rounded-xl overflow-hidden border border-[#E2E8F0]"
              >
                <img
                  src={dest.image_url}
                  alt={dest.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0054A6]/90 via-[#0054A6]/25 to-transparent" />
                <span className="absolute top-3.5 left-3.5 px-2.5 py-1 rounded bg-white/95 text-[#0054A6] text-[11px] font-semibold">
                  International Getaway
                </span>
                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <p className="text-xs text-[#E6EEF8] flex items-center gap-1 mb-1">
                    <MapPin className="w-3.5 h-3.5 text-[#F7B500]" /> {dest.country}
                  </p>
                  <h3 className="font-display text-2xl font-semibold mb-1">{dest.name}</h3>
                  <p className="text-xs text-white/85 line-clamp-2 mb-3">{dest.tagline}</p>
                  <span className="inline-block px-3.5 py-1.5 rounded-lg bg-[#F7B500] text-[#003B75] text-xs font-semibold">
                    {dest.starting_price ? `From ${formatINR(dest.starting_price)}` : 'Explore'}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* 3. Glassmorphism Featured Tour Packages Showcase */}
      <section className="bg-[#0054A6] text-white py-12 lg:py-14">
        <div className="w-[94%] max-w-[1720px] mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
            <div>
              <h2 className="font-display text-2xl sm:text-[28px] font-semibold">
                Featured Tour Packages
              </h2>
              <p className="text-sm text-white/80 mt-1">
                Our most popular all-inclusive itineraries across India
              </p>
            </div>
            <Link
              to="/packages"
              className="px-5 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition self-start"
            >
              View All Packages →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredPackages.map((pkg) => (
              <Link
                key={pkg.id}
                to={`/packages/${pkg.slug}`}
                className="group relative h-[430px] rounded-xl overflow-hidden border border-white/15 block"
              >
                <img
                  src={pkg.gallery?.[0]}
                  alt={pkg.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

                <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded bg-[#0054A6]/90 text-[#E6EEF8] text-[11px] font-semibold">
                    {pkg.duration_nights}N / {pkg.duration_days}D
                  </span>
                  {pkg.discount_percent > 0 && (
                    <span className="px-2.5 py-1 rounded bg-[#F7B500] text-[#003B75] text-[11px] font-semibold">
                      {pkg.discount_percent}% OFF
                    </span>
                  )}
                </div>

                {/* Frosted Glassmorphism Info Panel */}
                <div className="absolute bottom-3.5 left-3.5 right-3.5 p-4 rounded-xl backdrop-blur-md bg-[#0054A6]/75 border border-white/20 space-y-2.5">
                  <p className="text-[11px] text-[#E6EEF8] font-medium flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-[#F7B500]" /> {pkg.destination_name} · {pkg.tour_mode}
                  </p>
                  <h3 className="font-display text-base font-semibold text-white leading-snug line-clamp-2">
                    {pkg.title}
                  </h3>
                  <div className="flex items-center justify-between pt-1">
                    <span className="inline-flex items-center gap-1 text-xs text-amber-300 font-semibold">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      {pkg.rating} <span className="text-white/75 font-normal">({pkg.review_count})</span>
                    </span>
                    <span className="px-3 py-1 rounded-lg bg-[#F7B500] text-[#003B75] text-xs font-semibold">
                      from {formatINR(pkg.price_per_adult)}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Visual Journey Representation (3-Step Progression Timeline) */}
      <section className="w-[94%] max-w-[1720px] mx-auto py-12 lg:py-14">
        <div className="max-w-2xl mb-8">
          <h2 className="font-display text-2xl sm:text-[28px] font-semibold text-[#0054A6] mb-1.5">
            Book Your Holiday in 3 Simple Steps
          </h2>
          <p className="text-sm sm:text-[15px] text-[#475569] leading-relaxed">
            A seamless planning experience designed for clarity, comfort, and instant confirmation.
          </p>
        </div>

        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="hidden md:block absolute top-8 left-12 right-12 h-0.5 bg-[#E6EEF8]" />
          {JOURNEY_STEPS.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.step} className="relative bg-white rounded-xl border border-[#E2E8F0] p-6 sm:p-7">
                <div className="flex items-center justify-between mb-5">
                  <div className="w-12 h-12 rounded-xl bg-[#0054A6] text-[#E6EEF8] flex items-center justify-center relative z-10">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="font-display text-3xl font-bold text-[#E6EEF8]">{s.step}</span>
                </div>
                <h3 className="font-display text-xl font-semibold text-[#0054A6] mb-2">{s.title}</h3>
                <p className="text-sm text-[#1E293B]/80 leading-relaxed">{s.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Travel Experiences Showcase */}
      <section className="bg-[#E6EEF8]/45 border-y border-[#E2E8F0] py-12 lg:py-14">
        <div className="w-[94%] max-w-[1720px] mx-auto">
          <div className="max-w-2xl mb-7">
            <h2 className="font-display text-2xl sm:text-[28px] font-semibold text-[#0054A6] mb-1.5">
              Curated Travel Experiences
            </h2>
            <p className="text-sm sm:text-[15px] text-[#475569] leading-relaxed">
              Whether you seek alpine snow, tranquil backwaters, or centuries-old royal architecture.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 auto-rows-[210px] gap-5">
            {EXPERIENCES.map((exp) => (
              <Link
                key={exp.name}
                to={exp.query}
                className={`group relative rounded-xl overflow-hidden border border-[#E2E8F0] ${exp.span}`}
              >
                <img
                  src={exp.image}
                  alt={exp.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0054A6]/90 via-[#0054A6]/25 to-transparent" />
                <div className="absolute bottom-4 left-5 right-5 text-white">
                  <h3 className="font-display text-xl font-semibold">{exp.name}</h3>
                  <p className="text-xs text-[#E6EEF8] mt-1">{exp.subtitle}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Promotional Advertisement & Offers Strip */}
      <section className="w-[94%] max-w-[1720px] mx-auto py-12 lg:py-14 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl bg-[#0054A6] text-white p-7 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
            <div className="space-y-2">
              <span className="inline-block px-2.5 py-1 rounded bg-[#F7B500] text-[#003B75] text-xs font-semibold">
                Save Up To 18% · Seasonal Offer
              </span>
              <h3 className="font-display text-xl sm:text-2xl font-semibold">
                Grand Indian Summer &amp; Festive Sale
              </h3>
              <p className="text-sm text-white/85 leading-relaxed">
                Zero convenience fee on Kashmir, Kerala &amp; Rajasthan departures. Code{' '}
                <strong className="text-[#F7B500]">INDIA2027</strong>.
              </p>
            </div>
            <Link
              to="/packages?tag=Deal%20Available"
              className="px-5 py-3 rounded-lg bg-[#F7B500] hover:bg-[#E0A400] text-[#003B75] text-sm font-semibold whitespace-nowrap transition shrink-0"
            >
              Grab Offer →
            </Link>
          </div>

          <div className="rounded-xl bg-white text-[#1E293B] p-7 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 border border-[#E2E8F0]">
            <div className="space-y-2">
              <span className="inline-block px-2.5 py-1 rounded bg-[#E6EEF8] text-[#0054A6] text-xs font-semibold">
                Honeymoon &amp; Villa Offer
              </span>
              <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#0054A6]">
                Complimentary Backwater &amp; Spa Upgrades
              </h3>
              <p className="text-sm text-[#475569] leading-relaxed">
                Enjoy private houseboat upgrades in Alleppey or couple spa rituals in Bali on 5N+ stays.
              </p>
            </div>
            <Link
              to="/packages?theme=Honeymoon"
              className="px-5 py-3 rounded-lg bg-[#0054A6] hover:bg-[#003B75] text-white text-sm font-semibold whitespace-nowrap transition shrink-0"
            >
              Explore Specials →
            </Link>
          </div>
        </div>

        {/* Offers For You */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
            <h2 className="font-display text-2xl font-semibold text-[#0054A6]">Offers For You</h2>
            <Link to="/packages?tag=Deal%20Available" className="text-xs font-semibold text-[#F7B500] hover:underline">
              View all deals →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {specialOffers.map((p) => (
              <Link
                key={p.id}
                to={`/packages/${p.slug}`}
                className="bg-[#F4F6F9] rounded-xl border border-[#E2E8F0] p-5 flex items-center justify-between gap-4 hover:border-[#0054A6] transition"
              >
                <div className="min-w-0">
                  <span className="inline-block px-2 py-0.5 rounded bg-[#F7B500] text-[#003B75] text-[10px] font-semibold mb-1.5">
                    SAVE {p.discount_percent}%
                  </span>
                  <p className="font-semibold text-sm text-[#0054A6] truncate">{p.title}</p>
                  <p className="text-xs text-[#64748B] mt-1">
                    {p.destination_name} · From <strong className="text-[#0054A6]">{formatINR(p.price_per_adult)}</strong>
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#F7B500] shrink-0" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Video Section — Explore India in Motion */}
      <section className="w-[94%] max-w-[1720px] mx-auto pb-12 lg:pb-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <h2 className="font-display text-2xl sm:text-[28px] font-semibold text-[#0054A6]">
              Explore India in Motion
            </h2>
            <p className="text-sm text-[#475569] mt-1">Watch destination highlights from Kashmir, Kerala, and Rajasthan</p>
          </div>
          <Link to="/destinations" className="text-sm font-semibold text-[#0054A6] hover:underline">
            Explore all destinations →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TRAVEL_VIDEOS.map((vid) => (
            <button
              key={vid.id}
              type="button"
              onClick={() => setActiveVideo(vid)}
              className="group relative h-64 rounded-xl overflow-hidden border border-[#E2E8F0] text-left cursor-pointer"
            >
              <img
                src={vid.poster}
                alt={vid.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-[#0054A6]/45 group-hover:bg-[#0054A6]/30 transition" />
              <div className="absolute top-3 right-3 px-2.5 py-0.5 rounded bg-black/60 text-white text-[11px] font-semibold">
                {vid.duration}
              </div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-14 h-14 rounded-full bg-[#F7B500] text-[#003B75] flex items-center justify-center shadow-lg group-hover:scale-110 transition">
                  <Play className="w-6 h-6 fill-current ml-0.5" />
                </div>
              </div>
              <div className="absolute bottom-4 left-5 right-5 text-white">
                <p className="text-xs text-[#E6EEF8] font-medium">{vid.location}</p>
                <h3 className="font-display text-lg font-semibold leading-snug">{vid.title}</h3>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 8. Popular Domestic Tours */}
      <section className="bg-white border-y border-[#E2E8F0] py-12 lg:py-14">
        <div className="w-[94%] max-w-[1720px] mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
            <div>
              <h2 className="font-display text-2xl sm:text-[28px] font-semibold text-[#0054A6]">
                Popular Domestic Tours
              </h2>
              <p className="text-sm text-[#475569] mt-1">Handpicked packages across North, South, East &amp; West India</p>
            </div>
            <Link to="/domestic-tours" className="text-sm font-semibold text-[#0054A6] hover:underline flex items-center gap-1">
              Explore Domestic Tours <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {domesticTours.map((pkg) => (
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
        </div>
      </section>

      {/* 9. Why Customers Love Pack Your Bags (Stats + Interactive Carousel) */}
      <section className="bg-[#E6EEF8]/45 border-t border-[#E2E8F0] py-14 lg:py-16">
        <div className="w-[94%] max-w-[1720px] mx-auto">
          <div className="text-center mb-10">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0054A6] mb-8">
              Why Customers Love Pack Your Bags
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 max-w-4xl mx-auto divide-y sm:divide-y-0 sm:divide-x divide-[#CBD5E1]">
              {[
                { val: '14+', label: 'Years of Legacy' },
                { val: '4,000+', label: 'Tours Curated' },
                { val: '1M+', label: 'Happy Travelers' },
                { val: '50+', label: 'Industry Awards' },
              ].map((stat) => (
                <div key={stat.label} className="px-6 py-3 text-center">
                  <p className="font-display text-3xl sm:text-4xl font-bold text-[#0054A6]">{stat.val}</p>
                  <p className="text-xs sm:text-sm text-[#64748B] mt-1 font-medium">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[0, 1, 2].map((offset) => {
              const t = TESTIMONIALS[(testimonialIdx + offset) % TESTIMONIALS.length];
              return (
                <div
                  key={`${t.name}-${offset}`}
                  className="bg-white rounded-xl border border-[#E2E8F0] p-6 sm:p-7 shadow-sm flex flex-col justify-between min-h-[260px]"
                >
                  <div>
                    <Quote className="w-7 h-7 text-[#F7B500] mb-3" />
                    <p className="text-sm text-[#1E293B] leading-relaxed mb-6">{t.quote}</p>
                  </div>
                  <div className="flex items-center gap-3 pt-4 border-t border-[#E2E8F0]">
                    <img
                      src={t.avatar}
                      alt={t.name}
                      className="w-11 h-11 rounded-full object-cover border border-[#E2E8F0] shrink-0"
                    />
                    <div>
                      <p className="font-semibold text-sm text-[#0054A6]">{t.name}</p>
                      <p className="text-xs text-[#64748B]">{t.date}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-center gap-3 mt-8">
            <button
              type="button"
              onClick={() =>
                setTestimonialIdx((i) => (i - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)
              }
              className="w-10 h-10 rounded-full bg-white border border-[#CBD5E1] hover:border-[#0054A6] text-[#0054A6] flex items-center justify-center shadow-sm cursor-pointer transition"
              aria-label="Previous testimonials"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setTestimonialIdx((i) => (i + 1) % TESTIMONIALS.length)}
              className="w-10 h-10 rounded-full bg-white border border-[#CBD5E1] hover:border-[#0054A6] text-[#0054A6] flex items-center justify-center shadow-sm cursor-pointer transition"
              aria-label="Next testimonials"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 10. Call-to-Action */}
      <section className="w-[94%] max-w-[1720px] mx-auto py-12">
        <div className="bg-[#0054A6] rounded-xl p-8 sm:p-10 text-white flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold mb-2">
              Plan Your Next Journey With Us
            </h2>
            <p className="text-sm sm:text-base text-white/85 leading-relaxed">
              Tell us where you want to go. Our travel experts will help you plan the perfect trip.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onOpenEnquiry?.({ type: 'callback', title: 'Request a Callback' })}
              className="px-5 py-3 rounded-lg bg-[#F7B500] hover:bg-[#E0A400] text-[#003B75] font-semibold text-sm transition cursor-pointer"
            >
              Request a Callback
            </button>
            <button
              type="button"
              onClick={() => onOpenEnquiry?.({ type: 'travel_enquiry', title: 'Send a Travel Enquiry' })}
              className="px-5 py-3 rounded-lg bg-white text-[#0054A6] hover:bg-[#E6EEF8] font-semibold text-sm transition cursor-pointer"
            >
              Send an Enquiry
            </button>
            <Link
              to="/check-itinerary"
              className="px-5 py-3 rounded-lg bg-white/15 hover:bg-white/25 text-white font-semibold text-sm transition"
            >
              Get a Custom Itinerary
            </Link>
          </div>
        </div>
      </section>

      {/* Interactive Video Modal */}
      {activeVideo && (
        <div className="fixed inset-0 z-50 bg-[#0054A6]/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-3xl rounded-xl overflow-hidden shadow-2xl border border-[#E2E8F0]">
            <div className="bg-[#0054A6] text-white px-5 py-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-[#E6EEF8] font-medium">{activeVideo.location}</p>
                <h3 className="font-display text-lg font-semibold">{activeVideo.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-black aspect-video">
              <iframe
                src={activeVideo.embedUrl}
                title={activeVideo.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full border-0"
              />
            </div>
            <div className="p-4 flex items-center justify-between bg-[#F4F6F9]">
              <span className="text-xs text-[#64748B]">
                Inspired by {activeVideo.location}? Explore curated itineraries.
              </span>
              <Link
                to={activeVideo.link}
                onClick={() => setActiveVideo(null)}
                className="px-4 py-2 rounded-lg bg-[#F7B500] hover:bg-[#E0A400] text-[#003B75] text-xs font-semibold"
              >
                View Destination Packages →
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
