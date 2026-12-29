import type { RouteLeg } from '../types/trip';

export function buildAmapNavUrl(leg: RouteLeg): string {
  const from = `${leg.fromCoord},${encodeURIComponent(leg.fromName)}`;
  const to = `${leg.toCoord},${encodeURIComponent(leg.toName)}`;
  return `https://uri.amap.com/navigation?from=${from}&to=${to}&mode=${leg.recommendedMode}&callnative=1&src=our-journeys`;
}
