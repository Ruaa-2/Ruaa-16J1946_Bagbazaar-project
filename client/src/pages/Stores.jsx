import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchNearestStores } from "../features/StoreSlice";

// Location-based service: gets the user's REAL position from the browser,
// then the server ranks the stores by distance (Haversine formula).
// Note: browsers only allow location on https:// pages or on localhost.
const Stores = () => {
  const dispatch = useDispatch();
  const { stores, isLoading, isError, message } = useSelector(state => state.stores);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState("");
  const [searched, setSearched] = useState(false);

  function findStores() {
    setGeoError("");
    if (!navigator.geolocation) {
      setGeoError("Your browser does not support location.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      position => {
        setLocating(false);
        setSearched(true);
        dispatch(fetchNearestStores({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        }));
      },
      error => {
        setLocating(false);
        setGeoError(
          error.code === 1
            ? "Location permission was denied. Allow location access and try again."
            : "Could not get your location. Try again."
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  return (
    <main className="container">
      <div className="page-title">
        <h1>Find a Store</h1>
        <p>See the BagBazaar pickup points closest to you.</p>
      </div>

      <button className="primary-button" onClick={findStores} disabled={locating || isLoading}>
        {locating ? "Getting your location..." : isLoading ? "Finding stores..." : "Use my location"}
      </button>

      {geoError && <p className="form-error">{geoError}</p>}
      {isError && <p className="form-error">{message}</p>}

      <div className="store-list">
        {stores.map(store => (
          <div className="store-card" key={store._id}>
            <div>
              <h3>{store.name}</h3>
              <p>{store.address}</p>
            </div>
            <strong>{store.distanceKm} km</strong>
          </div>
        ))}
        {searched && !isLoading && !isError && stores.length === 0 && (
          <p className="empty-message">No open stores found.</p>
        )}
      </div>
    </main>
  );
};
export default Stores;
