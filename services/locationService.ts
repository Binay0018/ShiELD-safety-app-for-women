import * as Location from 'expo-location';

export type LocationData = {
  latitude: number;
  longitude: number;
  accuracy: number | null;
  timestamp: number;
};

let locationSubscription: Location.LocationSubscription | null = null;
let currentLocation: LocationData | null = null;

export async function requestPermissions(): Promise<boolean> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  return status === 'granted';
}

export async function getCurrentLocation(): Promise<LocationData | null> {
  try {
    const granted = await requestPermissions();
    if (!granted) return null;

    const loc = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });

    currentLocation = {
      latitude: loc.coords.latitude,
      longitude: loc.coords.longitude,
      accuracy: loc.coords.accuracy,
      timestamp: loc.timestamp,
    };
    return currentLocation;
  } catch {
    return null;
  }
}

export async function startTracking(
  onUpdate: (loc: LocationData) => void
): Promise<boolean> {
  try {
    const granted = await requestPermissions();
    if (!granted) return false;

    locationSubscription = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        timeInterval: 3000,
        distanceInterval: 5,
      },
      (loc) => {
        const data: LocationData = {
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
          accuracy: loc.coords.accuracy,
          timestamp: loc.timestamp,
        };
        currentLocation = data;
        onUpdate(data);
      }
    );
    return true;
  } catch {
    return false;
  }
}

export function stopTracking(): void {
  if (locationSubscription) {
    locationSubscription.remove();
    locationSubscription = null;
  }
}

export function getLastKnownLocation(): LocationData | null {
  return currentLocation;
}

export function formatCoords(loc: LocationData): string {
  return `${loc.latitude.toFixed(5)}, ${loc.longitude.toFixed(5)}`;
}

export function getGoogleMapsUrl(loc: LocationData): string {
  return `https://maps.google.com/?q=${loc.latitude},${loc.longitude}`;
}
