export type PolicySlug =
  | 'kvkk'
  | 'gizlilik-sozlesmesi'
  | 'geri-iade-politikasi'
  | 'kargo-ve-teslimat'
  | 'entegre-yonetim-sistemi'
  | 'veri-imha-politikasi'
  | 'cerez-politikasi'
  | 'toplumsal-firsat-esitligi';

export interface PolicyDocument {
  slug: PolicySlug;
  navLabel: string;
  title: string;
  subtitle: string;
  updatedAt: string;
  sections: { heading: string; paragraphs: string[] }[];
}
