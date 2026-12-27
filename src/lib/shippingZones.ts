import { COUNTRIES } from '@/app/admin/(dashboard)/shipping/countries';

export const ZONE_EU = 'Union Européenne (UE)';
export const ZONE_NON_EU = 'International (Hors UE)';
export const ZONE_WORLDWIDE = 'Monde entier (Partout dans le monde)';

export const REGIONAL_ZONES = [
  ZONE_EU,
  ZONE_NON_EU,
  ZONE_WORLDWIDE,
] as const;

export const EU_COUNTRIES = new Set<string>([
  'Austria',
  'Belgium',
  'Bulgaria',
  'Croatia',
  'Cyprus',
  'Czech Republic',
  'Denmark',
  'Estonia',
  'Finland',
  'France',
  'Germany',
  'Greece',
  'Hungary',
  'Ireland',
  'Italy',
  'Latvia',
  'Lithuania',
  'Luxembourg',
  'Malta',
  'Netherlands',
  'Poland',
  'Portugal',
  'Romania',
  'Slovakia',
  'Slovenia',
  'Spain',
  'Sweden',
]);

export function isEuCountry(country: string): boolean {
  return EU_COUNTRIES.has(country);
}

export function isRegionalZone(name: string): boolean {
  return (REGIONAL_ZONES as readonly string[]).includes(name);
}

/**
 * Resolves the best matching active shipping zone for a given country.
 * Priority:
 * 1. Exact country zone match (e.g. "Switzerland", "France")
 * 2. "Union Européenne (UE)" if country is in EU
 * 3. "International (Hors UE)" if country is outside EU
 * 4. "Monde entier (Partout dans le monde)" as global fallback
 */
export function resolveShippingZoneForCountry<
  T extends { name: string; methods?: Array<any> }
>(country: string, zones: T[]): T | undefined {
  if (!country || !zones || zones.length === 0) return undefined;

  // 1. Exact match
  const exact = zones.find((z) => z.name === country && (!z.methods || z.methods.length > 0));
  if (exact) return exact;

  // 2. EU zone
  if (isEuCountry(country)) {
    const euZone = zones.find((z) => z.name === ZONE_EU && (!z.methods || z.methods.length > 0));
    if (euZone) return euZone;
  } else {
    // 3. International non-EU zone
    const nonEuZone = zones.find((z) => z.name === ZONE_NON_EU && (!z.methods || z.methods.length > 0));
    if (nonEuZone) return nonEuZone;
  }

  // 4. Worldwide fallback
  const worldwideZone = zones.find((z) => z.name === ZONE_WORLDWIDE && (!z.methods || z.methods.length > 0));
  if (worldwideZone) return worldwideZone;

  return undefined;
}

/**
 * Returns the sorted list of all selectable countries covered by the active zones.
 */
export function getAvailableCountriesForZones<T extends { name: string; methods?: Array<any> }>(
  zones: T[]
): string[] {
  const covered = new Set<string>();
  const activeZones = zones.filter((z) => !z.methods || z.methods.length > 0);

  const hasEu = activeZones.some((z) => z.name === ZONE_EU);
  const hasNonEu = activeZones.some((z) => z.name === ZONE_NON_EU);
  const hasWorldwide = activeZones.some((z) => z.name === ZONE_WORLDWIDE);

  if (hasWorldwide) {
    COUNTRIES.forEach((c) => covered.add(c));
  } else {
    if (hasEu) {
      EU_COUNTRIES.forEach((c) => covered.add(c));
    }
    if (hasNonEu) {
      COUNTRIES.forEach((c) => {
        if (!EU_COUNTRIES.has(c)) covered.add(c);
      });
    }
  }

  // Always include any explicit individual country zones
  activeZones.forEach((z) => {
    if (!isRegionalZone(z.name)) {
      covered.add(z.name);
    }
  });

  return Array.from(covered).sort((a, b) => a.localeCompare(b));
}
