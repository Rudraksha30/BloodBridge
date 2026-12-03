import { useEffect, useState } from "react";

import {
  getCountries,
  getStates,
  getCities,
  getLocalities,
} from "../../services/locationService";

function LocationSelector({ onLocalityChange }) {
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [localities, setLocalities] = useState([]);

  const [countryId, setCountryId] = useState("");
  const [stateId, setStateId] = useState("");
  const [cityId, setCityId] = useState("");
  const [localityId, setLocalityId] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Load countries when component opens
  useEffect(() => {
    async function loadCountries() {
      try {
        setLoading(true);

        const data = await getCountries();
        setCountries(data);

        const india = data.find((country) => country.name === "India");

        if (india) {
          setCountryId(String(india.id));
        }
      } catch (error) {
        setError("Unable to load countries.");
      } finally {
        setLoading(false);
      }
    }

    loadCountries();
  }, []);

  // Load states when country changes
  useEffect(() => {
    if (!countryId) return;

    async function loadStates() {
      try {
        setLoading(true);
        setError("");

        const data = await getStates(countryId);
        setStates(data);

        const maharashtra = data.find((state) => state.name === "Maharashtra");

        if (maharashtra) {
          setStateId(String(maharashtra.id));
        }
      } catch (error) {
        setError("Unable to load states.");
      } finally {
        setLoading(false);
      }
    }

    loadStates();
  }, [countryId]);

  // Load cities when state changes
  useEffect(() => {
    if (!stateId) return;

    async function loadCities() {
      try {
        setLoading(true);
        setError("");

        const data = await getCities(stateId);
        setCities(data);
      } catch (error) {
        setError("Unable to load cities.");
      } finally {
        setLoading(false);
      }
    }

    loadCities();
  }, [stateId]);

  // Load localities when city changes
  useEffect(() => {
    if (!cityId) return;

    async function loadLocalities() {
      try {
        setLoading(true);
        setError("");

        const data = await getLocalities(cityId);
        setLocalities(data);
      } catch (error) {
        setError("Unable to load localities.");
      } finally {
        setLoading(false);
      }
    }

    loadLocalities();
  }, [cityId]);

  function handleCountryChange(event) {
    setCountryId(event.target.value);

    setStateId("");
    setCityId("");
    setLocalityId("");

    setStates([]);
    setCities([]);
    setLocalities([]);

    onLocalityChange("");
  }

  function handleStateChange(event) {
    setStateId(event.target.value);

    setCityId("");
    setLocalityId("");

    setCities([]);
    setLocalities([]);

    onLocalityChange("");
  }

  function handleCityChange(event) {
    setCityId(event.target.value);

    setLocalityId("");
    setLocalities([]);

    onLocalityChange("");
  }

  function handleLocalityChange(event) {
    const selectedId = event.target.value;

    setLocalityId(selectedId);
    onLocalityChange(selectedId);
  }

  return (
    <div className="location-selector">
      <label>Country</label>
      <select value={countryId} onChange={handleCountryChange} required>
        <option value="">Select country</option>

        {countries.map((country) => (
          <option key={country.id} value={country.id}>
            {country.name}
          </option>
        ))}
      </select>

      <label>State</label>
      <select
        value={stateId}
        onChange={handleStateChange}
        required
        disabled={!states.length}
      >
        <option value="">Select state</option>

        {states.map((state) => (
          <option key={state.id} value={state.id}>
            {state.name}
          </option>
        ))}
      </select>

      <label>City</label>
      <select
        value={cityId}
        onChange={handleCityChange}
        required
        disabled={!stateId || !cities.length}
      >
        <option value="">Select city</option>

        {cities.map((city) => (
          <option key={city.id} value={city.id}>
            {city.name}
          </option>
        ))}
      </select>

      <label>Locality</label>
      <select
        value={localityId}
        onChange={handleLocalityChange}
        required
        disabled={!cityId || !localities.length}
      >
        <option value="">Select locality</option>

        {localities.map((locality) => (
          <option key={locality.id} value={locality.id}>
            {locality.name}
          </option>
        ))}
      </select>

      {loading && <p>Loading location options...</p>}

      {error && <p className="form-error">{error}</p>}
    </div>
  );
}

export default LocationSelector;
