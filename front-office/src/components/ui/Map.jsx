import { useState, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, FeatureGroup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-draw/dist/leaflet.draw.css';
import { EditControl } from "react-leaflet-draw";
import L from 'leaflet';
import SearchBox from './SearchControlMap';

// fix marker icons
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const customIcon = L.icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/684/684908.png',
  iconSize: [40, 40],
  iconAnchor: [20, 40],
  popupAnchor: [0, -40],
});

export default function App({setCoordinates}) {
  const [selected, setSelected] = useState(null);
  const [selectedPosition, setSelectedPosition] = useState(null);
  const [polygons, setPolygons] = useState([]);
  const [editMode, setEditMode] = useState(false);
  const featureGroupRef = useRef(null);

  const drawOptions = {
    draw: {
      polygon: { allowIntersection: false, shapeOptions: { color: 'blue' } },
      circle: false,
      marker: false,
      rectangle: false,
      polyline: false
    },
    edit: {
      edit: {},
      remove: true
    }
  };

  const _onCreated = (e) => {
    const layer = e.layer;
    if (layer instanceof L.Polygon) {
      const coords = layer.getLatLngs()[0].map(latlng => [latlng.lat, latlng.lng]);
      setPolygons([...polygons, coords]);
    //   console.log("Polygon coords:", coords);
      setCoordinates(coords);
      // setSelectedPosition(coords[0])
    }
  };

 function MoveToLocation({ position }) {
  const map = useMap();
  if (position) {
    // Move to the search result only if there are no polygons yet
    if (!polygons.length) {
      map.setView(position, 13); // zoom level you want for search
    }
  }
  return null;
}


  return (
    <>
      <div style={{ padding: '12px' }}  className="flex-1 overflow-visible p-4">
        
        <SearchBox
          lang="fr"
          placeholder="Recherche: Tunis, Sfax, Sousse..."
          onSelect={(place) => {
            const lat = parseFloat(place.lat);
            const lon = parseFloat(place.lon);
            setSelectedPosition([lat, lon]);
            setPolygons([]); // reset polygons
            setSelected({ lat, lon, name: place.display_name });
          }}
        />
      </div>

      <div style={{ height: '90%', width: '100%' }}>
        <MapContainer
          center={selected ? [selected.lat, selected.lon] : [24.0, 15.0]}
          zoom={4}
          style={{ height: '100%', width: '100%' }}
        >
           <TileLayer
    url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
    attribution='Tiles &copy; Esri &mdash; Source: Esri'
  />

          {selected && (
            <Marker position={[selected.lat, selected.lon]} icon={customIcon}>
              <Popup>{selected.name}</Popup>
            </Marker>
          )}

          {/* FeatureGroup obligatoire pour EditControl */}
          <FeatureGroup ref={featureGroupRef}>
            <EditControl
              position="topright"
              draw={drawOptions.draw}
              edit={{ ...drawOptions.edit, featureGroup: featureGroupRef.current }}
              onCreated={_onCreated}
            />
          </FeatureGroup>

          <MoveToLocation position={selectedPosition} />
        </MapContainer>
      </div>
    </>
  );
}
