// Hardiness zone
// USDA 2023 Plant Hardiness Zone API
const HARDINESS_URL =
  "https://services8.arcgis.com/1WIA3UeOTguiTsKg/arcgis/rest/services/USDS_2023_Plant_Hardiness_Zones_Vector_Tile_From_Pro/FeatureServer/0/query";

// Retrieve plant hardiness zone using geographic coordinates.
export async function getHardinessZone(latitude, longitude) {

  // Validate geographic coordinates.
    if (
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude) ||
        Math.abs(latitude) > 90 ||
        Math.abs(longitude) > 180
    ) {
        return null;
    }

  // Find the hardiness zone containing the property.
    const params = new URLSearchParams({
        geometry: `${longitude},${latitude}`,
        geometryType: "esriGeometryPoint",
        inSR: "4326",
        spatialRel: "esriSpatialRelIntersects",
        outFields: "full_zone",
        returnGeometry: "false",
        f: "json",
    });

    const response = await fetch(`${HARDINESS_URL}?${params}`, {
        signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
        throw new Error("Unable to retrieve hardiness zone.");
    }

    const data = await response.json();

    if (data.error) {
        throw new Error(data.error.message);
    }

    // Return the property's hardiness zone.
    return data.features?.[0]?.attributes?.full_zone ?? null;
}