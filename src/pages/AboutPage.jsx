import { Link } from 'react-router-dom';
import { Award, Globe2, ShieldCheck, Users, ArrowRight } from 'lucide-react';

export default function AboutPage() {
  const milestones = [
    { year: '2012', title: 'Founded in Mumbai', desc: 'Started with bespoke European rail & alpine itineraries.' },
    { year: '2016', title: 'Pan-India Expansion', desc: 'Launched escorted group departures from 8 major Indian hubs.' },
    { year: '2021', title: 'Digital Concierge & Visa Desk', desc: 'Introduced transparent online price builders & 24×7 tour support.' },
    { year: '2026', title: '50,000+ Happy Travellers', desc: 'Rated 4.7/5 across international & domestic curated holidays.' },
  ];

  return (
    <div className="w-full px-4 sm:px-6 lg:px-10 py-8 space-y-10">
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0054A6] mb-2">
            Our Story
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#0054A6] leading-tight mb-4">
            Crafting Unhurried, Memorable Journeys Since 2012
          </h1>
          <p className="text-sm sm:text-base text-[#64748B] leading-relaxed mb-6">
            Pack Your Bags is a full-service travel & holiday company dedicated to thoughtful pacing,
            central 4-star & 5-star accommodations, transparent pricing, and warm Indian hospitality—whether
            you travel on an escorted group tour or a private customized escape.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/packages"
              className="px-6 py-3 rounded-xl bg-[#F7B500] hover:bg-[#E0A400] text-[#003B75] text-sm font-semibold transition inline-flex items-center gap-2"
            >
              Explore Packages <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/contact"
              className="px-6 py-3 rounded-xl border border-[#0054A6] text-[#0054A6] text-sm font-semibold hover:bg-[#0054A6] hover:text-white transition"
            >
              Contact Our Team
            </Link>
          </div>
        </div>
        <div className="h-80 sm:h-96 rounded-xl overflow-hidden shadow-xl">
          <img
            src="https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1200&q=80"
            alt="Pack Your Bags travel"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          { icon: Globe2, val: '28+ Countries', label: 'Curated international & domestic routes' },
          { icon: Users, val: '50,000+', label: 'Travellers hosted with 4.7★ average rating' },
          { icon: ShieldCheck, val: '100% Clear', label: 'Upfront pricing with zero hidden fees' },
          { icon: Award, val: 'IATA Accredited', label: 'Trusted airline & hospitality partnerships' },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.val} className="bg-white rounded-xl p-6 border border-[#E2E8F0]">
              <Icon className="w-7 h-7 text-[#F7B500] mb-3" />
              <p className="font-display text-3xl font-bold text-[#0054A6]">{item.val}</p>
              <p className="text-xs text-[#64748B] mt-1">{item.label}</p>
            </div>
          );
        })}
      </section>

      <section className="bg-white rounded-xl border border-[#E2E8F0] p-8 sm:p-10">
        <h2 className="font-display text-3xl font-bold text-[#0054A6] mb-6">Our Journey</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {milestones.map((m) => (
            <div key={m.year} className="border-l-2 border-[#F7B500] pl-4">
              <span className="text-xs font-bold text-[#F7B500]">{m.year}</span>
              <h3 className="font-semibold text-base text-[#0054A6] mt-1">{m.title}</h3>
              <p className="text-xs text-[#64748B] mt-1 leading-relaxed">{m.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
