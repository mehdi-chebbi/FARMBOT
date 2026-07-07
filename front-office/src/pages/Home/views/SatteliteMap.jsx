import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Polygon, FeatureGroup, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import useGeoLocation from '../../../utils/useGeoLocation';
import L from 'leaflet';
import { ScaleControl } from 'react-leaflet';
import Legend from './Legend';

const markerIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const SatteliteMap = ({ data, selectedImageUrl, renderImageGallery, selectedImageType }) => {
  const location = useGeoLocation();
  const mapRef = useRef(null);
  const imageOverlayRef = useRef(null);

  const [polygonCoords, setPolygonCoords] = useState([]);
  const [markers, setMarkers] = useState([]);
  const [bounds, setBounds] = useState(null);
  const [mapCenter, setMapCenter] = useState([0, 0]);
  const [zoomLevel, setZoomLevel] = useState(2); // default zoom when no data

  useEffect(() => {
    if (!mapRef.current || data.length === 0) return;

    // Reset map if no coordinates
    if (!data[0]?.coordinates) {
      console.log('No coordinates, resetting map...');
      setPolygonCoords([]); // Reset polygon coordinates
      setMarkers([]); // Reset markers
      setBounds(null); // Reset bounds
      setMapCenter([0, 0]); // Reset center
      setZoomLevel(2); // Set default zoom level
      mapRef.current.setView([0, 0], 2); // Reset map view
      return;
    }

    const field = data[0];

    // Parse coordinates
    try {
      const parsedCoords = JSON.parse(field.coordinates);
      console.log('updated');

      if (!Array.isArray(parsedCoords) || parsedCoords.length === 0) {
        console.log('Invalid coordinates format, resetting map...');
        setPolygonCoords([]); // Reset polygon coordinates
        setMarkers([]); // Reset markers
        setBounds(null); // Reset bounds
        setMapCenter([0, 0]); // Reset center
        setZoomLevel(2); // Set default zoom level
        mapRef.current.setView([0, 0], 2); // Reset map view
        return;
      }

      // Format the coordinates as [lat, lon]
      const formattedCoords = parsedCoords.map((c) => [Number(c[0]), Number(c[1])]);
      console.log('Formatted Coordinates:', formattedCoords);

      // Set polygon coordinates
      setPolygonCoords(formattedCoords);

      // Set the marker with [lat, lon]
      setMarkers([Number(field.latitude), Number(field.longitude)]);

      // Fit map to polygon bounds
      const lats = formattedCoords.map((c) => c[0]);
      const lngs = formattedCoords.map((c) => c[1]);
      const newBounds = [
        [Math.min(...lats), Math.min(...lngs)],
        [Math.max(...lats), Math.max(...lngs)],
      ];

      setBounds(newBounds);
      mapRef.current.fitBounds(newBounds); // Ensure map view is updated

      // Update map center and zoom
      setMapCenter([formattedCoords[0][0], formattedCoords[0][1]]);
      setZoomLevel(14); // Set appropriate zoom level

      console.log('Bounds:', newBounds);
      console.log('Map Center:', [formattedCoords[0][0], formattedCoords[0][1]]);
      console.log('Zoom Level:', 14);
    } catch (e) {
      console.error('Error parsing coordinates:', e);
      setPolygonCoords([]); // Reset polygon coordinates
      setMarkers([]); // Reset markers
      setBounds(null); // Reset bounds
      setMapCenter([0, 0]); // Reset center
      setZoomLevel(2); // Set default zoom level
      mapRef.current.setView([0, 0], 2); // Reset map view
    }
  }, [data, data[0].farmId]); // Listen to data and field coordinates for changes

  // Handle selected image overlay
  useEffect(() => {
    if (!mapRef.current || !selectedImageUrl || !bounds) return;

    if (imageOverlayRef.current) imageOverlayRef.current.remove();

    imageOverlayRef.current = L.imageOverlay(selectedImageUrl, bounds, {
      opacity: 1,
      interactive: true,
    }).addTo(mapRef.current);

    mapRef.current.fitBounds(bounds);

    return () => {
      if (imageOverlayRef.current) imageOverlayRef.current.remove();
    };
  }, [selectedImageUrl, bounds]);
  return (
    <div>
      <MapContainer
        ref={mapRef}
        style={{ borderRadius: 20, boxShadow: '1px 1px 10px #bbb', height: 300 }}
        zoom={zoomLevel}
        center={mapCenter}
        whenCreated={(map) => {
          mapRef.current = map;
        }}
      >
        <FeatureGroup>
          <ScaleControl position="bottomleft" />
        </FeatureGroup>

        <TileLayer
          maxNativeZoom={18}
          maxZoom={20}
          url="https://{s}.google.com/vt/lyrs=s,h&x={x}&y={y}&z={z}"
          subdomains={['mt0', 'mt1', 'mt2', 'mt3']}
        />

        {location.loaded && !location.error && markers.length > 0 && (
          <Marker position={[markers[0], markers[1]]} icon={markerIcon}>
            <Popup>{data[0]?.farmName}</Popup>
          </Marker>
        )}

        {polygonCoords.length > 0 && (
          <Polygon
            pathOptions={{ color: '#28A6B7', weight: 2, fillOpacity: 0.3 }}
            positions={polygonCoords}
          />
        )}

        <Legend map={mapRef.current} selectedType={selectedImageType} />
      </MapContainer>

      <div style={{ marginTop: 20 }}>{renderImageGallery()}</div>
    </div>
  );
};

export default SatteliteMap;
