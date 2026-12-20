import { Link } from 'react-router-dom';
import { X, GitCompareArrows, Check, Minus } from 'lucide-react';
import { useCompare } from '../context/CompareContext';
import { formatINR } from '../lib/api';

export default function CompareDrawer() {
  const { compareList, toggleCompare, clearCompare, drawerOpen, setDrawerOpen } = useCompare();

  if (compareList.length === 0) return null;

  return (
    <>
      {/* Floating compare bar */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 bg-[#0054A6] text-white px-5 py-3 rounded-xl shadow-lg border border-white/15 flex items-center gap-4 max-w-[95vw]">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <GitCompareArrows className="w-4 h-4 text-[#E6EEF8]" />
          <span>{compareList.length} / 3 Selected</span>
        </div>
        <div className="hidden sm:flex items-center gap-2">
          {compareList.map((p) => (
            <span
              key={p.id}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 text-xs max-w-[140px]"
            >
              <span className="truncate">{p.title}</span>
              <button
                type="button"
                onClick={() => toggleCompare(p)}
                className="hover:text-[#F5B09A] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="px-4 py-1.5 rounded-lg bg-[#F7B500] hover:bg-[#E0A400] text-xs font-semibold transition cursor-pointer"
        >
          Compare Now
        </button>
        <button
          type="button"
          onClick={clearCompare}
          className="text-xs text-white/70 hover:text-white cursor-pointer"
        >
          Clear
        </button>
      </div>

      {/* Comparison modal */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 bg-[#0F2A36]/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl border border-[#E7E0D5] overflow-hidden max-h-[88vh] flex flex-col">
            <div className="px-6 py-4 bg-[#0F2A36] text-white flex items-center justify-between">
              <h3 className="font-display text-2xl font-bold">Compare Tour Packages</h3>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 rounded-full hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-auto">
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E7E0D5]">
                    <th className="py-3 pr-4 text-xs uppercase text-[#5A6B75] w-36">Feature</th>
                    {compareList.map((p) => (
                      <th key={p.id} className="py-3 px-3 min-w-[200px]">
                        <p className="font-display text-lg font-bold text-[#0F2A36]">{p.title}</p>
                        <p className="text-xs font-normal text-[#5A6B75]">{p.destination_name}</p>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0EAE1]">
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[#5A6B75]">Price / Adult</td>
                    {compareList.map((p) => (
                      <td key={p.id} className="py-3 px-3 font-bold text-[#D95D39] text-base">
                        {formatINR(p.price_per_adult)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[#5A6B75]">Duration</td>
                    {compareList.map((p) => (
                      <td key={p.id} className="py-3 px-3">
                        {p.duration_nights} Nights / {p.duration_days} Days
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[#5A6B75]">Tour Mode & Tier</td>
                    {compareList.map((p) => (
                      <td key={p.id} className="py-3 px-3">
                        {p.tour_mode} · {p.tier}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[#5A6B75]">Flights Included</td>
                    {compareList.map((p) => (
                      <td key={p.id} className="py-3 px-3">
                        {p.flight_included ? (
                          <Check className="w-4 h-4 text-[#1E7F5C]" />
                        ) : (
                          <Minus className="w-4 h-4 text-[#8B9AA3]" />
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[#5A6B75]">Visa Assistance</td>
                    {compareList.map((p) => (
                      <td key={p.id} className="py-3 px-3">
                        {p.visa_included ? (
                          <Check className="w-4 h-4 text-[#1E7F5C]" />
                        ) : (
                          <Minus className="w-4 h-4 text-[#8B9AA3]" />
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[#5A6B75]">Cities</td>
                    {compareList.map((p) => (
                      <td key={p.id} className="py-3 px-3 text-xs text-[#5A6B75]">
                        {p.cities_breakdown?.join(', ')}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4" />
                    {compareList.map((p) => (
                      <td key={p.id} className="py-3 px-3">
                        <Link
                          to={`/packages/${p.slug}`}
                          onClick={() => setDrawerOpen(false)}
                          className="inline-block px-4 py-2 rounded-xl bg-[#0F2A36] text-white text-xs font-semibold hover:bg-[#183E4F]"
                        >
                          View Package
                        </Link>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
