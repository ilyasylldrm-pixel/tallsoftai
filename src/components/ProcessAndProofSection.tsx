import { GoogleBusinessReviews } from './GoogleBusinessReviews';

export function ProcessAndProofSection() {
  return (
    <section
      id="musteri-deneyimleri"
      className="bg-gradient-to-b from-white via-[#f0efff]/60 to-[#e2e0ff]/45 text-[#161433] border-t border-[#d3d0ff] py-8 sm:py-10 lg:py-12"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
        <div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-2.5">
            <div className="max-w-xl">
              <p className="text-xs font-medium text-[#564fcc] tracking-[0.01em]">
                Müşteri Deneyimleri
              </p>
              <h2 className="mt-1 font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#161433]">
                Google üzerindeki müşteri değerlendirmeleri.
              </h2>
            </div>
            <p className="text-xs text-slate-500">
              Konya ve Türkiye genelindeki müşterilerimizin doğrudan değerlendirmeleri
            </p>
          </div>

          {/* Live Google Business Reviews */}
          <GoogleBusinessReviews />
        </div>
      </div>
    </section>
  );
}
