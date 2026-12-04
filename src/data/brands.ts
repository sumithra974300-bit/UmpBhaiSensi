import type {BrandMeta, BrandName, DevicePlatform} from '../types/sensitivity.ts';

export const ALLOWED_BRANDS: BrandName[] = [
  'Apple / iPhone',
  'Samsung',
  'Xiaomi',
  'Redmi',
  'POCO',
  'Realme',
  'OPPO',
  'Vivo',
  'OnePlus',
  'iQOO',
  'Motorola',
  'Google Pixel',
  'Nothing',
  'Infinix',
  'TECNO',
];

export const BRAND_CATALOG: BrandMeta[] = [
  {
    name: 'Apple / iPhone',
    shortCode: 'AP',
    os: 'iOS',
    tagline: 'iPhone 6s to iPhone 18 Pro Max',
    officialUrl: 'https://www.apple.com/iphone/',
  },
  {
    name: 'Samsung',
    shortCode: 'SM',
    os: 'Android',
    tagline: 'Galaxy S, A, M, F, Z, Note & FE',
    officialUrl: 'https://www.samsung.com/in/smartphones/',
  },
  {
    name: 'Xiaomi',
    shortCode: 'XM',
    os: 'Android',
    tagline: 'Xiaomi Number, T, Civi & Mi series',
    officialUrl: 'https://www.mi.com/in/',
  },
  {
    name: 'Redmi',
    shortCode: 'RM',
    os: 'Android',
    tagline: 'Redmi, Note, K & Turbo series',
    officialUrl: 'https://www.mi.com/in/redmi/',
  },
  {
    name: 'POCO',
    shortCode: 'PC',
    os: 'Android',
    tagline: 'POCO F, X, M & C series',
    officialUrl: 'https://www.po.co/global/',
  },
  {
    name: 'Realme',
    shortCode: 'RL',
    os: 'Android',
    tagline: 'GT, Number, Narzo, P & C series',
    officialUrl: 'https://www.realme.com/in/',
  },
  {
    name: 'OPPO',
    shortCode: 'OP',
    os: 'Android',
    tagline: 'Find, Reno, F, K & A series',
    officialUrl: 'https://www.oppo.com/in/',
  },
  {
    name: 'Vivo',
    shortCode: 'VV',
    os: 'Android',
    tagline: 'X, V, T & Y series',
    officialUrl: 'https://www.vivo.com/in/',
  },
  {
    name: 'OnePlus',
    shortCode: '1+',
    os: 'Android',
    tagline: 'Number, R, Nord & Open series',
    officialUrl: 'https://www.oneplus.in/',
  },
  {
    name: 'iQOO',
    shortCode: 'IQ',
    os: 'Android',
    tagline: 'Flagship, Neo & Z series',
    officialUrl: 'https://www.iqoo.com/in/',
  },
  {
    name: 'Motorola',
    shortCode: 'MT',
    os: 'Android',
    tagline: 'Edge, Razr, Moto G & E series',
    officialUrl: 'https://www.motorola.in/',
  },
  {
    name: 'Google Pixel',
    shortCode: 'PX',
    os: 'Android',
    tagline: 'Pixel, Pro, Pro XL, A & Fold',
    officialUrl: 'https://store.google.com/category/phones',
  },
  {
    name: 'Nothing',
    shortCode: 'NT',
    os: 'Android',
    tagline: 'Phone (1), (2), (2a), (3) & CMF',
    officialUrl: 'https://in.nothing.tech/',
  },
  {
    name: 'Infinix',
    shortCode: 'IX',
    os: 'Android',
    tagline: 'GT, Zero, Note, Hot & Smart',
    officialUrl: 'https://www.infinixmobiles.in/',
  },
  {
    name: 'TECNO',
    shortCode: 'TC',
    os: 'Android',
    tagline: 'Phantom, Camon, Pova, Spark & Pop',
    officialUrl: 'https://www.tecno-mobile.in/',
  },
];

export function getBrandMeta(brand: BrandName): BrandMeta {
  return BRAND_CATALOG.find((b) => b.name === brand) || BRAND_CATALOG[0];
}

export function getBrandsForPlatform(platform: DevicePlatform): BrandMeta[] {
  if (platform === 'iPhone') {
    return BRAND_CATALOG.filter((b) => b.name === 'Apple / iPhone');
  }
  return BRAND_CATALOG.filter((b) => b.os === 'Android');
}
