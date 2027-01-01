import { useState } from 'react';
import {
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useMap,
} from '@vis.gl/react-google-maps';
import { Crosshair, ExternalLink, MapPin } from 'lucide-react';
import { COMPANY_INFO } from '../data/tallsoftData';

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

const OFFICE_GOOGLE_MAPS_URL = 'https://maps.app.goo.gl/a8Nj4jW2X54S3PjS9';
const OFFICE_COORDINATES = {
  lat: 37.876656,
  lng: 32.481546,
} as const;

interface ResolvedOfficePlace {
  displayName: string;
  formattedAddress: string;
  location: { lat: number; lng: number };
  googleMapsURI: string;
}

const OFFICE_PLACE: ResolvedOfficePlace = {
  displayName: `${COMPANY_INFO.brandName} · Konya Merkez Ofis`,
  formattedAddress: `${COMPANY_INFO.addressLine1} ${COMPANY_INFO.addressLine2}, ${COMPANY_INFO.districtCity}`,
  location: OFFICE_COORDINATES,
  googleMapsURI: OFFICE_GOOGLE_MAPS_URL,
};

function OfficeMapControls({
  place,
  onReopenInfo,
}: {
  place: ResolvedOfficePlace;
  onReopenInfo: () => void;
}) {
  const map = useMap();

  const handleRecenter = () => {
    if (!map) return;
    map.panTo(place.location);
    map.setZoom(17);
    onReopenInfo();
  };

  return (
    <button
      type="button"
      onClick={handleRecenter}
      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs sm:text-sm font-medium text-[#2b2866] bg-white hover:bg-[#e2e0ff]/60 border border-[#d3d0ff] hover:border-[#6c63ff] rounded-lg transition-colors whitespace-nowrap"
    >
      <Crosshair className="w-4 h-4 text-[#564fcc] shrink-0" aria-hidden="true" />
      <span>Konuma Odakla</span>
    </button>
  );
}

function OfficeMarkerWithInfo({
  place,
  infoOpen,
  onInfoOpenChange,
}: {
  place: ResolvedOfficePlace;
  infoOpen: boolean;
  onInfoOpenChange: (open: boolean) => void;
}) {
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={place.location}
        title={`${COMPANY_INFO.brandName} — ${COMPANY_INFO.districtCity}`}
        onClick={() => onInfoOpenChange(true)}
      >
        <Pin background="#564fcc" borderColor="#201e4c" glyphColor="#ffffff" scale={1.2} />
      </AdvancedMarker>

      {infoOpen && marker && (
        <InfoWindow anchor={marker} maxWidth={290} onCloseClick={() => onInfoOpenChange(false)}>
          <div className="p-1 text-left font-sans">
            <p className="font-display text-sm font-bold text-[#161433]">{place.displayName}</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">{place.formattedAddress}</p>
            <p className="mt-1.5 text-[11px] font-medium text-[#564fcc]">
              {COMPANY_INFO.workingHours}
            </p>
            <a
              href={place.googleMapsURI}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-[#564fcc] hover:text-[#4c45b3] hover:underline"
            >
              <span>Google Haritalar’da Yol Tarifi Al</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

function OfficeMapInner() {
  const [infoOpen, setInfoOpen] = useState(true);

  return (
    <div className="flex flex-col">
      {/* Explicit Height Container for Google Map */}
      <div className="relative w-full h-[380px] sm:h-[440px] lg:h-[480px] bg-[#f0efff]">
        <GoogleMap
          mapId="DEMO_MAP_ID"
          defaultCenter={OFFICE_PLACE.location}
          defaultZoom={17}
          gestureHandling="cooperative"
          mapTypeControl={true}
          streetViewControl={true}
          fullscreenControl={true}
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          className="w-full h-full"
        >
          <OfficeMarkerWithInfo
            place={OFFICE_PLACE}
            infoOpen={infoOpen}
            onInfoOpenChange={setInfoOpen}
          />
        </GoogleMap>
      </div>

      {/* Bottom Action & Address Footer Strip */}
      <div className="border-t border-[#e2e0ff] bg-[#f0efff]/75 px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#564fcc]">
            <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Konya Merkez Ofis Konumu</span>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-[#161433] font-medium">
            {OFFICE_PLACE.formattedAddress}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
          <OfficeMapControls place={OFFICE_PLACE} onReopenInfo={() => setInfoOpen(true)} />
          <a
            href={OFFICE_PLACE.googleMapsURI}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] text-xs sm:text-sm font-semibold text-white bg-[#564fcc] hover:bg-[#4c45b3] rounded-lg transition-colors whitespace-nowrap"
          >
            <span>Yol Tarifi Al</span>
            <ExternalLink className="w-4 h-4 shrink-0 text-[#c4c1ff]" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}

export function OfficeLocationMap() {
  return (
    <div className="bg-white border border-[#d3d0ff] rounded-2xl overflow-hidden shadow-[0_10px_30px_rgba(86,79,204,0.08)]">
      <div className="px-5 sm:px-6 py-4 border-b border-[#e2e0ff] bg-white flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-base sm:text-lg font-bold text-[#161433]">
            Google Haritalar Konumu
          </h3>
          <p className="text-xs text-slate-500">
            Hazım Uluşahin İş Merkezi A Blok No: 3E · Selçuklu / Konya
          </p>
        </div>
        <span className="text-xs font-medium text-[#564fcc]">15 Dk Elden Teslim Noktası</span>
      </div>

      {GOOGLE_MAPS_API_KEY ? (
        <OfficeMapInner />
      ) : (
        <div className="flex flex-col">
          <div className="relative w-full h-[380px] sm:h-[440px] lg:h-[480px] bg-[#f0efff]">
            <iframe
              title="TALLSOFT Konya Merkez Ofis Google Haritalar Konumu"
              src={`https://maps.google.com/maps?q=${OFFICE_COORDINATES.lat},${OFFICE_COORDINATES.lng}&hl=tr&z=17&output=embed`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full h-full border-0"
              allowFullScreen
            />
          </div>

          <div className="border-t border-[#e2e0ff] bg-[#f0efff]/75 px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#564fcc]">
                <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Konya Merkez Ofis Konumu</span>
              </div>
              <p className="mt-1 text-xs sm:text-sm text-[#161433] font-medium">
                {OFFICE_PLACE.formattedAddress}
              </p>
            </div>

            <a
              href={OFFICE_PLACE.googleMapsURI}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] text-xs sm:text-sm font-semibold text-white bg-[#564fcc] hover:bg-[#4c45b3] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <span>Yol Tarifi Al</span>
              <ExternalLink className="w-4 h-4 shrink-0 text-[#c4c1ff]" aria-hidden="true" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
