import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import styled from 'styled-components';
import { LocationUpdate, ActiveUser, User } from '../../types';

// Fix for default markers in react-leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const MapWrapper = styled.div`
  height: 500px;
  width: 100%;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);

  .leaflet-container {
    height: 100%;
    width: 100%;
  }
`;

const LocationButton = styled.button`
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 1000;
  background: white;
  border: 2px solid #ccc;
  border-radius: 5px;
  padding: 8px;
  cursor: pointer;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);

  &:hover {
    background: #f0f0f0;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

interface MapComponentProps {
  userLocations: Map<string, LocationUpdate>;
  currentUser: User;
  onLocationUpdate?: (location: { latitude: number; longitude: number }) => void;
  center?: [number, number];
  zoom?: number;
}

// Component to handle map centering
const MapController: React.FC<{ center: [number, number] }> = ({ center }) => {
  const map = useMap();
  
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);

  return null;
};

const MapComponent: React.FC<MapComponentProps> = ({
  userLocations,
  currentUser,
  onLocationUpdate,
  center = [40.7128, -74.0060], // Default to NYC
  zoom = 13,
}) => {
  const [currentLocation, setCurrentLocation] = useState<[number, number] | null>(null);
  const [isGettingLocation, setIsGettingLocation] = useState(false);

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by this browser.');
      return;
    }

    setIsGettingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const newLocation: [number, number] = [latitude, longitude];
        setCurrentLocation(newLocation);
        
        if (onLocationUpdate) {
          onLocationUpdate({ latitude, longitude });
        }
        
        setIsGettingLocation(false);
      },
      (error) => {
        console.error('Error getting location:', error);
        alert('Unable to get your location. Please check your browser settings.');
        setIsGettingLocation(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  };

  // Create custom icons for different users
  const createUserIcon = (isCurrentUser: boolean) => {
    return L.divIcon({
      className: 'custom-marker',
      html: `
        <div style="
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background-color: ${isCurrentUser ? '#4CAF50' : '#2196F3'};
          border: 3px solid white;
          box-shadow: 0 2px 5px rgba(0,0,0,0.3);
        "></div>
      `,
      iconSize: [20, 20],
      iconAnchor: [10, 10],
    });
  };

  const mapCenter = currentLocation || center;

  return (
    <div style={{ position: 'relative' }}>
      <LocationButton
        onClick={getCurrentLocation}
        disabled={isGettingLocation}
        title="Get my location"
      >
        {isGettingLocation ? '📍...' : '📍'}
      </LocationButton>
      
      <MapWrapper>
        <MapContainer
          center={mapCenter}
          zoom={zoom}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          
          <MapController center={mapCenter} />
          
          {/* Current user's location */}
          {currentLocation && (
            <Marker
              position={currentLocation}
              icon={createUserIcon(true)}
            >
              <Popup>
                <div>
                  <strong>You are here</strong>
                  <br />
                  {currentUser.displayName}
                </div>
              </Popup>
            </Marker>
          )}
          
          {/* Other users' locations */}
          {Array.from(userLocations.entries()).map(([userId, location]) => {
            if (userId === currentUser._id) return null;
            
            return (
              <Marker
                key={userId}
                position={[location.latitude, location.longitude]}
                icon={createUserIcon(false)}
              >
                <Popup>
                  <div>
                    <strong>User: {userId}</strong>
                    <br />
                    Last updated: {new Date(location.timestamp).toLocaleTimeString()}
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </MapWrapper>
    </div>
  );
};

export default MapComponent;