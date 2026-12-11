import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import iconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
import shadowUrl from 'leaflet/dist/images/marker-shadow.png';

// Correction nécessaire avec Vite pour afficher l'icône par défaut de Leaflet
L.Icon.Default.mergeOptions({ iconUrl, iconRetinaUrl, shadowUrl });

const DEFAULT_CENTER = [33.5731, -7.5898]; // Casablanca par défaut

// Recentre la carte quand la position principale change
const RecenterMap = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center);
  }, [center, map]);
  return null;
};

// Permet de cliquer sur la carte pour choisir un point
const ClickHandler = ({ onSelect }) => {
  useMapEvents({
    click(event) {
      if (onSelect) {
        onSelect(event.latlng.lat, event.latlng.lng);
      }
    },
  });
  return null;
};

const MapView = ({
  center,
  zoom = 12,
  markers = [],
  selected = null,
  onSelect = null,
  radiusKm = null,
  height = '320px',
}) => {
  const mapCenter =
    center ||
    (selected ? [selected.lat, selected.lng] : null) ||
    (markers.length > 0 ? [markers[0].lat, markers[0].lng] : DEFAULT_CENTER);

  return (
    <div className="map-box" style={{ height }}>
      <MapContainer center={mapCenter} zoom={zoom} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution="&copy; OpenStreetMap"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <RecenterMap center={mapCenter} />
        {onSelect && <ClickHandler onSelect={onSelect} />}

        {/* Marqueur sélectionné (clic sur carte ou position du technicien) */}
        {selected && (
          <Marker position={[selected.lat, selected.lng]}>
            <Popup>
              Position choisie ({selected.lat.toFixed(4)}, {selected.lng.toFixed(4)})
            </Popup>
          </Marker>
        )}

        {/* Cercle de rayon (recherche technicien) */}
        {selected && radiusKm > 0 && (
          <Circle
            center={[selected.lat, selected.lng]}
            radius={radiusKm * 1000}
            pathOptions={{ color: '#0b3aab', fillOpacity: 0.08 }}
          />
        )}

        {/* Liste des marqueurs (sites ou interventions) */}
        {markers.map((item) => (
          <Marker key={item.id} position={[item.lat, item.lng]}>
            <Popup>
              <strong>{item.title}</strong>
              {item.subtitle && (
                <>
                  <br />
                  <span>{item.subtitle}</span>
                </>
              )}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default MapView;
