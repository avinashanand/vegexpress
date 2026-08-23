import * as Location from 'expo-location';

export interface ResolvedAddress {
  line1: string;
  locality: string;
  city: string;
  pincode: string;
  lat: number;
  lng: number;
}

// Ask for location permission, read the GPS fix, and reverse-geocode it into the
// address fields we need so the customer barely has to type. Returns null if the
// user declines or the fix/geocode fails — the form then falls back to manual entry.
export async function detectAddress(): Promise<ResolvedAddress | null> {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return null;

    const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    const { latitude, longitude } = pos.coords;

    const places = await Location.reverseGeocodeAsync({ latitude, longitude });
    const g = places[0] || ({} as Location.LocationGeocodedAddress);

    const line1 = [g.name, g.street].filter(Boolean).join(', ');
    const locality = g.district || g.subregion || g.city || '';
    const city = g.city || g.region || '';
    return {
      line1: line1 && line1 !== city ? line1 : '',
      locality,
      city,
      pincode: g.postalCode || '',
      lat: latitude,
      lng: longitude,
    };
  } catch {
    return null;
  }
}
