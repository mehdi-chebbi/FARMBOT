import { useState, useRef, useEffect } from 'react';
import { MapContainer, TileLayer, Polygon, FeatureGroup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-draw/dist/leaflet.draw.css';
import { EditControl } from 'react-leaflet-draw';
import L from 'leaflet';
import SearchBox from './SearchControlMap';

export default function EditFarmMap({ setCoordinates, initialCoordinates = [], editable = true }) {
  const [selectedPosition, setSelectedPosition] = useState(
    initialCoordinates?.length ? initialCoordinates[0] : [24.0, 15.0]
  );

  const [polygons, setPolygons] = useState([]);

  const featureGroupRef = useRef(null);

  // Update polygon only when farm actually changes
  useEffect(() => {
    if (initialCoordinates?.length) {
      setPolygons([initialCoordinates]);
      setSelectedPosition(initialCoordinates[0]);
    }
  }, [initialCoordinates]);

  /** 🔹 Draw handlers */
  const onCreated = (e) => {
    const layer = e.layer;
    if (layer instanceof L.Polygon) {
      const coords = layer.getLatLngs()[0].map((latlng) => [latlng.lat, latlng.lng]);
      setPolygons([coords]);
      setCoordinates?.(coords);
    }
  };

  const onEdited = (e) => {
    e.layers.eachLayer((layer) => {
      if (layer instanceof L.Polygon) {
        const coords = layer.getLatLngs()[0].map((latlng) => [latlng.lat, latlng.lng]);
        setPolygons([coords]);
        setCoordinates?.(coords);
      }
    });
  };

  const onDeleted = () => {
    setPolygons([]);
    setCoordinates?.([]);
  };

  function MoveToLocation({ position }) {
    const map = useMap();
    const prevPosRef = useRef();

    useEffect(() => {
      if (!position) return;

      // Only move map if the position really changed
      if (
        !prevPosRef.current ||
        prevPosRef.current[0] !== position[0] ||
        prevPosRef.current[1] !== position[1]
      ) {
        map.setView(position, map.getZoom()); // keep current zoom
        prevPosRef.current = position;
      }
    }, [position, map]);

    return null;
  }

  function FitBounds({ polygons }) {
    const map = useMap();
    const prevBoundsRef = useRef();

    useEffect(() => {
      if (!polygons?.length) return;

      const validCoords = polygons[0].filter(
        (coord) =>
          Array.isArray(coord) && coord.length === 2 && !isNaN(coord[0]) && !isNaN(coord[1])
      );

      if (validCoords.length > 0) {
        const bounds = L.latLngBounds(validCoords);
        // Only fit if bounds actually changed
        if (!prevBoundsRef.current || !prevBoundsRef.current.equals(bounds)) {
          map.fitBounds(bounds, { padding: [20, 20] });
          prevBoundsRef.current = bounds;
        }
      }
    }, [polygons, map]);

    return null;
  }

  return (
    <div style={{ width: '100%', height: '100%' }}>
      {editable && (
        <div style={{ padding: '12px' }}>
          <SearchBox
            lang="fr"
            placeholder="Recherche: Tunis, Sfax, Sousse..."
            onSelect={(place) => {
              const lat = parseFloat(place.lat);
              const lon = parseFloat(place.lon);
              setSelectedPosition([lat, lon]);
              setPolygons([]); // reset old farm shape
              setCoordinates?.([]);
            }}
          />
        </div>
      )}

      <MapContainer
        center={selectedPosition}
        zoom={selectedPosition ? 17 : 4} // default zoom if no position
        style={{ height: '90%', width: '100%' }}
      >
        <TileLayer
          url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
          attribution="Tiles &copy; Esri &mdash; Source: Esri"
        />

        {/* Search moves map */}
        <MoveToLocation position={selectedPosition} />

        {/* Farm polygon */}
        {polygons.map((coords, idx) => (
          <Polygon key={idx} positions={coords} color="blue" />
        ))}

        {/* Auto-fit farm bounds */}
        {polygons.length > 0 && <FitBounds polygons={polygons} />}

        <FeatureGroup ref={featureGroupRef}>
          {editable && (
            <EditControl
              position="topright"
              draw={{
                polygon: { allowIntersection: false, shapeOptions: { color: 'blue' } },
                rectangle: false,
                circle: false,
                polyline: false,
                marker: false,
              }}
              edit={{
                featureGroup: featureGroupRef.current,
              }}
              onCreated={onCreated}
              onEdited={onEdited}
              onDeleted={onDeleted}
            />
          )}
        </FeatureGroup>
      </MapContainer>
    </div>
  );
}
