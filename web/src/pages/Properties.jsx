// React state for property information, form inputs, and search. 
import { useState } from "react";
import { supabase } from ".../lib/supabase.js";

const sunlightLevels = [
  {
    value: "full_sun",
    label: "Full Sun",
    description: "6+ hours of direct sunlight",
  },
  {
    value: "partial_sun",
    label: "Partial Sun",
    description: "3-6 hours of direct sunlight",
  },
  {
    value: "partial_shade",
    label: "Partial Shade",
    description: "3-6 hours, protected from intense sun",
  },
  {
    value: "full_shade",
    label: "Full Shade",
    description: "Under 3 hours of direct sunlight",
  },
  {
    value: "unknown",
    label: "Not Sure",
    description: "Determine later",
  },
];

const initialForm = {
  name: "",
  address: "",
  city: "",
  state: "",
  zip_code: "",
  yard_size_sqft: "",
  sunlight_level: "",

  // Coordinates from the US Census Geocoder.
  latitude: null,
  longitude: null,

  // Estimated soil texture from USDA NRCS Soil Data Access.
  soil_type: null,

  // Growing zone from the USDA Plant Hardiness Zone dataset.
  hardiness_zone: null,
};

const buttonStyle =
  "rounded-md border px-4 py-2.5 text-sm font-medium cursor-pointer hover:opacity-70 focus-visible:outline-2";

const inputStyle =
  "mt-2 block w-full rounded-md border px-3 py-2.5 text-sm";

function InputField({ label, className = "", ...props }) {
  return (
    <label className={`block text-sm font-medium ${className}`}>
      {label}
      <input className={inputStyle} {...props} />
    </label>
  );
}

// Displays a read-only property information card.
// Shows a default message when information is unavailable.
function InformationCard({ label, value }) {
  return (
    <div className="rounded-lg border p-5">
      <p className="text-sm opacity-70">{label}</p>

      <p className="mt-2 break-words text-lg font-medium">
        {value || "Not specified"}
      </p>
    </div>
  );
}

// Helpers 

// Formats the yard size(2500 becomes "2,500 sq. ft)."
function formatYardSize(size) {
  if (size == null || size === "") {
    return "Not specified";
  }

  return `${size.toLocaleString()} sq. ft.`;
}

function formatLocation(property) {
  const location = [property.city, property.state]
    .filter(Boolean)
    .join(", ");

  return location || "Location not specified";
}

// Converts a stored sunlight value into its display label.
// Example: "full_sun" becomes "Full Sun".
function getSunlightLabel(value) {
  const sunlight = sunlightLevels.find(
    (option) => option.value === value
  );

  return sunlight?.label || "Not specified";
}

// Properties page 
export default function Properties() {

  const [properties, setProperties] = useState([]);

  // Stores the ID of the property currently being viewed.
  const [selectedPropertyId, setSelectedPropertyId] = useState(null);
  const [propertyForm, setPropertyForm] = useState(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Finds the selected property using its unique ID.
  const selectedProperty = properties.find(
    (property) => property.id === selectedPropertyId
  );

  // Filters properties by name, address, city, state, or ZIP code.
  const filteredProperties = properties.filter((property) => {
    const searchText = [
      property.name,
      property.address,
      property.city,
      property.state,
      property.zip_code,
    ]
      .join(" ")
      .toLowerCase();

    return searchText.includes(search.trim().toLowerCase());
  });

  // Opens form for creating or editing a property.
  function openForm(property = null) {

    // If a property is provided, populate the information.
    if (property) {
      setPropertyForm({
        ...property,
        address: property.address ?? "",
        city: property.city ?? "",
        state: property.state ?? "",
        zip_code: property.zip_code ?? "",
        yard_size_sqft: property.yard_size_sqft ?? "",
        sunlight_level: property.sunlight_level ?? "",
      });
    } else {

      // Otherwise, open an empty form for a new property.
      setPropertyForm({ ...initialForm });
    }

    // Remove previous messages.
    setError("");
  }

  // Closes form and clears messages.
  function closeForm() {
    setPropertyForm(null);
    setError("");
  }

  // Selects a property and displays its overview.
  function selectProperty(propertyId) {
    setSelectedPropertyId(propertyId);
    closeForm();
  }

  // Updates form and clears outdated environmental information.
  function handleChange(event) {
    const { name, value } = event.target;
    const locationFields = ["address", "city", "state", "zip_code"];

    setPropertyForm((previous) => {
      const updatedForm = { ...previous, [name]: value };

      // A changed location requires a new environmental lookup.
      if (locationFields.includes(name) && previous[name] !== value) {
        updatedForm.latitude = null;
        updatedForm.longitude = null;
        updatedForm.soil_type = null;
        updatedForm.hardiness_zone = null;
      }

      return updatedForm;
    });

    setError("");
  }

// Create and Update

  // Validates and saves the property when the form is submitted.
  async function handleSubmit(event) {

    // Prevent browser from refreshing when submitting the form.
    event.preventDefault();
    if (isSaving) return;

    // Remove whitespace.
    const name = propertyForm.name.trim();
    const zipCode = propertyForm.zip_code.trim();

    // Convert the yard size input from a string into a number.
    // Store null if the user leaves the field empty.
    const yardSize =
      propertyForm.yard_size_sqft === "" ? null : Number(propertyForm.yard_size_sqft);

    if (!name) {
      setError("Property name is required.");
      return;
    }

    if (zipCode && !/^\d{5}(-\d{4})?$/.test(zipCode)) {
      setError("Enter a valid ZIP code.");
      return;
    }

    // Must be non negative and whole number
    if (
      yardSize !== null &&
      (!Number.isInteger(yardSize) || yardSize < 0)
    ) {
      setError("Enter a valid yard size.");
      return;
    }

    const property = {
      ...propertyForm,
      id: propertyForm.id || crypto.randomUUID(),
      name,
      address: propertyForm.address.trim(),
      city: propertyForm.city.trim(),
      state: propertyForm.state.trim(),
      zip_code: zipCode,
      yard_size_sqft: yardSize,
    };

    // Retrieve coordinates, soil texture, and hardiness zone from Express.
    setIsSaving(true);
    setError("");

    try {
      // Retrieve the current user's Supabase session.
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();

      // Verify that the user has a session.
      if (sessionError || !session) {
        setError("Please log in to manage your properties.");
        return;
      }

      // Connect to the Express backend.
      const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:8000";

      // Retrieve enviromental information using an authenticated request.
      const response = await fetch(`${apiUrl}/api/properties/environment`, {
        method: "POST",
        headers: {
          "Content-Type":"application/json",
          Authorization: `Bearer $ {session.access_token}`,
        },
        body: JSON.stringify({
          address: property.address,
          city: property.city,
          state: property.state,
          zip_code: property.zip_code,
        }),
        signal: AbortSignal.timout(45000),
    });

      if (!response.ok) {
        throw new Error("Environmental lookup failed.");
      }

      const data = await response.json();
      property.latitude = data.latitude ?? null;
      property.longitude = data.longitude ?? null;
      property.soil_type = data.soil_type ?? null;
      property.hardiness_zone = data.hardiness_zone ?? null;
    } catch (error) {
      console.error("Environmental lookup error:", error);
      setError("Unable to retrieve environmental information. Check the backend and try again.");
      return;
    } finally {
      setIsSaving(false);
    }

    // Update an existing property.
    if (propertyForm.id) {
      setProperties((previous) =>
        previous.map((item) =>
          item.id === property.id ? property : item
        )
      );

    } else {

      // Add a new property.
      setProperties((previous) => [...previous, property]);
    }

    // Display saved property.
    setSelectedPropertyId(property.id);

    // Reset the search so the saved property is visible.
    setSearch("");

    // Close form after saving.
    closeForm();
  }

  // Deletes selected property.
  function handleDelete() {

    // Remove the selected property from the property list.
    const remainingProperties = properties.filter(
      (property) => property.id !== selectedPropertyId
    );

    setProperties(remainingProperties);

    // Select the first remaining property, if one exists.
    // Otherwise, return to the empty state.
    setSelectedPropertyId(remainingProperties[0]?.id ?? null);

    setSearch("");
    closeForm();
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

      {/* Page title, description, and property creation button */}
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b pb-6">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">
            My Properties
          </h1>

          <p className="mt-2 text-sm opacity-70">
            Manage your outdoor spaces and their growing environments.
          </p>
        </div>

        <button
          type="button"
          className={buttonStyle}
          onClick={() => openForm()}
          disabled={isSaving}
        >
          New Property
        </button>
      </header>

      {/* Responsive */}
      <div className="grid items-start gap-8 lg:grid-cols-[280px_minmax(0,1fr)]">

        {/*Sidebar*/}
        <aside className="space-y-4">
          <div className="flex items-center justify-between text-sm">
            <h2 className="font-semibold">All Properties</h2>
            <span>{properties.length}</span>
          </div>

          {/* Search properties by name or location */}
          <input
            type="search"
            aria-label="Search properties"
            placeholder="Search properties..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className={inputStyle}
          />
          {filteredProperties.map((property) => (
            <button
              key={property.id}
              type="button"
              aria-pressed={selectedPropertyId === property.id}
              disabled={isSaving}
              onClick={() => selectProperty(property.id)}
              className={`w-full cursor-pointer rounded-sm border p-4 text-left hover:opacity-70 ${
                selectedPropertyId === property.id ? "ring-1 ring-current" : "" }`}>
              <p className="break-words text-sm font-semibold">{property.name}</p>
              <p className="mt-1 text-xs opacity-70">{formatLocation(property)}</p>
              <p className="mt-2 text-xs">{formatYardSize(property.yard_size_sqft)}</p>
            </button>
          ))}
          {filteredProperties.length === 0 && (
            <p className="rounded-sm border border-dashed p-6 text-center text-sm opacity-70">
              {properties.length ? "No matching properties.": "No properties yet."}
            </p>
          )}
        </aside>

        <section className="min-w-0 ">

          {propertyForm ? (<form onSubmit={handleSubmit}>
              <fieldset disabled={isSaving} className="min-w-0">
              <div className="border-b p-6">
                <h2 className="text-2xl font-semibold">
                  {propertyForm.id ? "Edit Property" : "Create a Property"}
                </h2>
              </div>

              <div className="space-y-8 p-6 md:p-8">

                {/* Display form validation errors.*/}
                {error && (
                  <p role="alert" className="rounded-md border p-3 text-sm">
                    {error}
                  </p>
                )}

                <div className="grid gap-6 xl:grid-cols-[180px_minmax(0,1fr)]">
                  <div>
                    <h3 className="font-semibold">Property Details</h3>

                    <p className="mt-2 text-sm opacity-70">Information and location of your space.</p>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <InputField
                      label="Property Name *" name="name" placeholder="e.g. Home Garden" value={propertyForm.name}
                      onChange={handleChange} className="sm:col-span-2"required
                    />

                    <InputField
                      label="Street Address" name="address" placeholder="Enter street address" value={propertyForm.address}
                      onChange={handleChange} className="sm:col-span-2"
                    />

                    <InputField
                      label="City" name="city" placeholder="Enter city" value={propertyForm.city} onChange={handleChange}
                    />

                    <InputField
                      label="State" name="state" placeholder="Enter state" value={propertyForm.state} onChange={handleChange}
                    />

                    <InputField
                      label="ZIP Code" name="zip_code" placeholder="Enter ZIP code" value={propertyForm.zip_code} onChange={handleChange}
                    />

                  </div>
                </div>

                <div className="grid gap-6 border-t pt-8 xl:grid-cols-[180px_minmax(0,1fr)]">
                  <div>
                    <h3 className="font-semibold">Growing Environment</h3>

                    <p className="mt-2 text-sm opacity-70">Describe the size and sunlight conditions of your property.</p>
                  </div>

                  <div className="space-y-6">
                    <InputField
                      label="Yard Area (sq. ft.)" name="yard_size_sqft" type="number"
                      min="0" step="1" placeholder="e.g. 2500" value={propertyForm.yard_size_sqft} onChange={handleChange}
                    />

                    <fieldset>
                      <legend className="mb-3 text-sm font-medium">Sun Exposure</legend>

                      <div className="grid gap-3 sm:grid-cols-2">

                        {sunlightLevels.map((sunlight) => (
                          <label
                            key={sunlight.value}
                            className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 hover:opacity-70 focus-within:outline-2 ${
                              propertyForm.sunlight_level === sunlight.value
                                ? "ring-1 ring-current": ""}`}>
                            <input
                              type="radio" name="sunlight_level" value={sunlight.value} 
                              checked={propertyForm.sunlight_level === sunlight.value}
                              onChange={handleChange} className="mt-1"
                            />

                            <span>
                              <span className="block text-sm font-medium">
                                {sunlight.label}
                              </span>

                              <span className="mt-1 block text-xs opacity-70">
                                {sunlight.description}
                              </span>
                            </span>
                          </label>
                        ))}
                      </div>
                    </fieldset>

                  </div>
                </div>

                <div className="grid gap-6 border-t pt-8 xl:grid-cols-[180px_minmax(0,1fr)]">
                  <div>
                    <h3 className="font-semibold">Location-Based Information</h3>
                    <p className="mt-2 text-sm opacity-70">
                      Environmental information based on your property location.
                    </p>
                  </div>

                  <div>
                    <div className="grid gap-4 sm:grid-cols-2">

                      <InformationCard
                        label="Estimated Soil Type"
                        value={propertyForm.soil_type || "Not available yet"}
                      />

                      <InformationCard
                        label="Hardiness Zone"
                        value={propertyForm.hardiness_zone
                          ? `Zone ${propertyForm.hardiness_zone}`
                          : "Not available yet"}
                      />

                    </div>
                    <p className="mt-3 text-xs opacity-70">
                      Soil type and hardiness zone will be determined automatically
                      when you save the property.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap justify-end gap-3 border-t p-6">
                <button type="button" className={buttonStyle} onClick={closeForm}>Cancel</button>

                <button type="submit" className={buttonStyle}>
                  {isSaving ? "Retrieving environmental information..." : propertyForm.id ? "Save Changes" : "Create Property"}
                </button>
              </div>
              </fieldset>
            </form>

          ) : selectedProperty ? (

            <>
              <div className="flex flex-wrap items-start justify-between gap-4 border-b p-6 md:p-8">
                <div className="min-w-0">
                  <p className="text-xs opacity-70">Property Overview</p>

                  <h2 className="mt-1 break-words text-2xl font-semibold">{selectedProperty.name}</h2>
                  <p className="mt-2 text-sm opacity-70">{formatLocation(selectedProperty)}</p>
                </div>

                <button type="button" className={buttonStyle} onClick={() => openForm(selectedProperty)}
                >Edit Property</button>
              </div>

              <div className="space-y-8 p-6 md:p-8">
                <div>
                  <h3 className="text-lg font-semibold">Growing Environment</h3>

                  <div className="mt-5 grid gap-4 sm:grid-cols-2">

                    <InformationCard
                      label="Yard Area" value={formatYardSize(selectedProperty.yard_size_sqft)}
                    />

                    <InformationCard
                      label="Sun Exposure" value={getSunlightLabel(selectedProperty.sunlight_level)}
                    />
      
                    <InformationCard
                      label="Estimated Soil Type" value={
                        selectedProperty.soil_type || "Not available yet"}
                    />

                    <InformationCard
                      label="Hardiness Zone"
                      value={selectedProperty.hardiness_zone? `Zone ${selectedProperty.hardiness_zone}`
                        : "Not available yet"}
                    />

                  </div>
                </div>

                <div className="border-t pt-8">
                  <h3 className="text-lg font-semibold">
                    Property Location
                  </h3>

                  <div className="mt-6 grid gap-6 sm:grid-cols-2">
                    {[
                      ["Street Address", selectedProperty.address],
                      ["City", selectedProperty.city],
                      ["State", selectedProperty.state],
                      ["ZIP Code", selectedProperty.zip_code],
                    ].map(([label, value]) => (
                      <div key={label}>
                        <p className="text-sm opacity-70">{label}</p>
                        <p className="mt-1 break-words font-medium">{value || "Not specified"}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-end border-t p-6">
                <button type="button" className={buttonStyle} onClick={handleDelete}>Delete Property</button>
              </div>
            </>

          ) : (

            <div className="flex min-h-[400px] flex-col items-center justify-center p-8 text-center">
              <h2 className="text-2xl font-semibold">
                {properties.length? "Select a Property" : ""}
              </h2>

              <p className="mt-3 max-w-sm text-sm opacity-70">{properties.length
                  ? "Choose a property to view and manage its information."
                  : "Add your property to begin your projects."}
              </p>

              {properties.length === 0 && (
                <button type="button" className={`${buttonStyle} mt-6`} onClick={() => openForm()}>
                  Create Your Property
                </button>
              )}
            </div>

          )}
        </section>
      </div>
    </div>
  );
}
