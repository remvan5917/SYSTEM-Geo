
export interface CountryFeature {
  type: string;
  id: string;
  properties: {
    name: string;
  };
  geometry: any;
}

export interface CountryData {
  name: { common: string };
  cca3: string;
  population: number;
  region: string;
  subregion: string;
  flags: { svg: string };
  currencies: Record<string, { name: string; symbol: string }>;
  borders: string[];
}

export interface IntelLog {
  id: string;
  timestamp: string;
  message: string;
  type: 'info' | 'error' | 'success';
}
