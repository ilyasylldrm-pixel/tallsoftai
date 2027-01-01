export type PackageCategory = 'eimza' | 'efatura' | 'kurumsal';

export interface ServiceItem {
  id: string;
  number: string;
  kicker: string;
  title: string;
  summary: string;
  detailDescription: string;
  highlights: string[];
  requirements: string[];
  deliveryNote: string;
  slaLabel: string;
  image: string;
  imageAlt: string;
  basePrice: number;
}

export interface ProductMenuLink {
  id: string;
  label: string;
  subtitle: string;
}

export interface EfaturaKontorTier {
  id: string;
  label: string;
  price: number;
}

export interface CompanyInfo {
  brandName: string;
  domain: string;
  foundedYear: string;
  phoneDisplay: string;
  phoneHref: string;
  email: string;
  addressLine1: string;
  addressLine2: string;
  districtCity: string;
  workingHours: string;
  etbisUrl: string;
  bankAccountHolder: string;
  bankIbanRaw: string;
  bankIbanFormatted: string;
}

export interface BlogArticleSummary {
  slug: string;
  title: string;
  excerpt: string;
  category: 'genel' | 'il' | 'ilce';
  province?: string;
  district?: string;
  publishedAt: string;
}
