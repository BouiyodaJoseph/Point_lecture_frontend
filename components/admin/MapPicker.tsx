"use client";

import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.webpack.css';
import 'leaflet-defaulticon-compatibility';
import { LatLngExpression } from 'leaflet'; // Import du type pour la position

/**
 * Interface pour les propriétés du composant MapPicker.
 */
interface MapPickerProps {
    latitude: number;
    longitude: number;
    // Callback qui sera appelé avec les nouvelles coordonnées
    onPositionChange: (position: { lat: number, lng: number }) => void;
}

/**
 * Composant interne pour écouter les événements sur la carte.
 * C'est une pratique standard avec react-leaflet, car les hooks
 * comme `useMapEvents` doivent être à l'intérieur d'un <MapContainer>.
 */
function MapEventsHandler({ onPositionChange }: { onPositionChange: MapPickerProps['onPositionChange'] }) {
    useMapEvents({
        // Se déclenche quand l'utilisateur clique sur la carte
        click(e) {
            onPositionChange(e.latlng);
        },
    });
    // Ce composant ne rend rien visuellement
    return null;
}

/**
 * Le composant MapPicker affiche une carte OpenStreetMap interactive
 * avec un marqueur déplaçable pour sélectionner des coordonnées GPS.
 */
export default function MapPicker({ latitude, longitude, onPositionChange }: MapPickerProps) {
    // La position doit être formatée en [latitude, longitude] pour Leaflet.
    const position: LatLngExpression = [latitude, longitude];

    return (
        <MapContainer 
            center={position} 
            zoom={13} 
            scrollWheelZoom={true} // Autoriser le zoom avec la molette
            style={{ height: '100%', width: '100%' }}
        >
            {/* Couche de la carte, utilisant les tuiles d'OpenStreetMap (gratuit) */}
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            
            {/* Le marqueur affiché sur la carte */}
            <Marker 
                position={position}
                draggable={true} // Permettre à l'utilisateur de glisser-déposer le marqueur
                eventHandlers={{
                    // Se déclenche quand l'utilisateur a fini de déplacer le marqueur
                    dragend: (e) => {
                        onPositionChange(e.target.getLatLng());
                    },
                }}
            />

            {/* Le composant qui gère les clics sur la carte */}
            <MapEventsHandler onPositionChange={onPositionChange} />
        </MapContainer>
    );
}