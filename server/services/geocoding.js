// Latitude and longitude
// US Census Geocoder API
const GEOCODING_URL =
  "https://geocoding.geo.census.gov/geocoder/locations/onelineaddress";

// Retrieve latitude and longitude using a property address.
export async function geocodeAddress(address, city, state, zipCode) {

  // A street address and ZIP code or city/state are needed.
    if (!address || (!zipCode && !(city && state))) {
        return null;
  }

    const fullAddress = [address, city, state, zipCode]
        .filter(Boolean)
        .join(", ");

    const params = new URLSearchParams({
        address: fullAddress,
        benchmark: "Public_AR_Current",
        format: "json",
    });

    const response = await fetch(`${GEOCODING_URL}?${params}`, {
        signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
        throw new Error("Unable to retrieve property coordinates.");
    }

    const data = await response.json();

    // Use the first matching address.
    const match = data.result?.addressMatches?.[0];

    if (!match) {
        return null;
    }

    return {
        latitude: match.coordinates.y,
        longitude: match.coordinates.x,
    };
}