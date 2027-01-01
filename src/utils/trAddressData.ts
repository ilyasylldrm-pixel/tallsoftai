export interface TrAddressOption {
  id: number;
  name: string;
}

export interface TrProvinceMeta {
  ilceler: TrAddressOption[];
  mahalleler: Record<string, TrAddressOption[]>;
}

export type TrDistrictStreets = Record<string, string[]>;

const BASE_DATA_URL = `${import.meta.env.BASE_URL.replace(/\/$/, '')}/data/tr-adres`;

let provincesPromise: Promise<TrAddressOption[]> | null = null;
const provinceMetaCache = new Map<number, Promise<TrProvinceMeta>>();
const districtStreetsCache = new Map<string, Promise<TrDistrictStreets>>();

export function normalizeTurkish(value: string): string {
  return value.trim().toLocaleLowerCase('tr-TR');
}

export function fetchProvinces(): Promise<TrAddressOption[]> {
  if (!provincesPromise) {
    provincesPromise = fetch(`${BASE_DATA_URL}/iller.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`İl verisi yüklenemedi (${res.status})`);
        return res.json() as Promise<TrAddressOption[]>;
      })
      .catch((err) => {
        provincesPromise = null;
        throw err;
      });
  }
  return provincesPromise;
}

export function fetchProvinceMeta(ilId: number): Promise<TrProvinceMeta> {
  const existing = provinceMetaCache.get(ilId);
  if (existing) return existing;

  const promise = fetch(`${BASE_DATA_URL}/il-${ilId}/meta.json`)
    .then((res) => {
      if (!res.ok) throw new Error(`İlçe ve mahalle verisi yüklenemedi (${res.status})`);
      return res.json() as Promise<TrProvinceMeta>;
    })
    .catch((err) => {
      provinceMetaCache.delete(ilId);
      throw err;
    });

  provinceMetaCache.set(ilId, promise);
  return promise;
}

export function fetchDistrictStreets(
  ilId: number,
  ilceId: number,
): Promise<TrDistrictStreets> {
  const cacheKey = `${ilId}-${ilceId}`;
  const existing = districtStreetsCache.get(cacheKey);
  if (existing) return existing;

  const promise = fetch(`${BASE_DATA_URL}/il-${ilId}/sokaklar/${ilceId}.json`)
    .then((res) => {
      if (!res.ok) throw new Error(`Sokak verisi yüklenemedi (${res.status})`);
      return res.json() as Promise<TrDistrictStreets>;
    })
    .catch((err) => {
      districtStreetsCache.delete(cacheKey);
      throw err;
    });

  districtStreetsCache.set(cacheKey, promise);
  return promise;
}
