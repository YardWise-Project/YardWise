// Estimated soil type
// USDA NRCS Soil Data Access API
const SOIL_URL =
    "https://sdmdataaccess.sc.egov.usda.gov/Tabular/post.rest";

// Retrieve estimated surface soil texture using coordinates.
export async function getSoilType(latitude, longitude) {

    // Validate geographic coordinates.
    if (
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude) ||
        Math.abs(latitude) > 90 ||
        Math.abs(longitude) > 180
    ) {
        return null;
    }
    // helpful information
    //https://sdmdataaccess.sc.egov.usda.gov/QueryHelp.aspx
    const query = `
        SELECT TOP 1
        chtexturegrp.texdesc
        FROM component
        JOIN chorizon
        ON component.cokey = chorizon.cokey
        JOIN chtexturegrp
        ON chorizon.chkey = chtexturegrp.chkey
        WHERE component.mukey IN (
        SELECT mukey
        FROM SDA_Get_Mukey_from_intersection_with_WktWgs84(
            'POINT(${longitude} ${latitude})'
        )
        )
        AND chtexturegrp.rvindicator = 'Yes'
        AND chtexturegrp.texdesc IS NOT NULL
        AND chorizon.hzdept_r < 15
        ORDER BY
        component.comppct_r DESC,
        chorizon.hzdept_r ASC
    `;

  // Send the SQL query to USDA Soil Data Access.
    const response = await fetch(SOIL_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
            query,
            format: "JSON",
        }),
        signal: AbortSignal.timeout(15000),
    });

        if (!response.ok) {
            throw new Error("Unable to retrieve soil information.");
        }

        const data = await response.json();

    // Return the estimated soil texture.
    return data.Table?.[0]?.[0] ?? null;
}