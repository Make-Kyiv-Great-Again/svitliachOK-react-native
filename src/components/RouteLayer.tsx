import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Marker, Polyline, Circle, Polygon } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import { RouteResult, RoutePlace } from '../types/routing';

interface RouteLayerProps {
  selectedOrigin: { latitude: number; longitude: number } | null;
  selectedDestination: { latitude: number; longitude: number } | null;
  quickRoute: RouteResult | null;
  safeRoute: RouteResult | null;
  lamps: { latitude: number; longitude: number }[];
  places: RoutePlace[];
  onPlacePress: (place: RoutePlace) => void;
}

const getIconName = (type?: string): any => {
  const t = type?.toLowerCase() || '';
  if (t.includes('cafe') || t.includes('coffee') || t.includes('tea')) return 'cafe';
  if (t.includes('restaurant') || t.includes('food') || t.includes('dining') || t.includes('fast_food')) return 'restaurant';
  if (t.includes('pub') || t.includes('bar') || t.includes('beer')) return 'beer';
  if (t.includes('gym') || t.includes('fitness') || t.includes('sport') || t.includes('leisure')) return 'barbell';
  if (t.includes('shop') || t.includes('supermarket') || t.includes('grocery') || t.includes('convenience') || t.includes('market')) return 'cart';
  if (t.includes('library') || t.includes('school') || t.includes('book')) return 'book';
  return 'business';
};

export const RouteLayer: React.FC<RouteLayerProps> = ({
  selectedOrigin,
  selectedDestination,
  quickRoute,
  safeRoute,
  lamps,
  places,
  onPlacePress,
}) => {
  return (
    <>
      {selectedOrigin && (
        <Marker
          key="origin-marker"
          coordinate={selectedOrigin}
          title="Origin"
          anchor={{ x: 0.5, y: 1 }}
          zIndex={5}
        >
          <View style={styles.markerContainer}>
            <View style={[styles.markerRing, { backgroundColor: '#00e676' }]}>
              <Text style={styles.markerText}>A</Text>
            </View>
            <View style={styles.triangle} />
          </View>
        </Marker>
      )}

      {selectedDestination && (
        <Marker
          key="destination-marker"
          coordinate={selectedDestination}
          title="Destination"
          anchor={{ x: 0.5, y: 1 }}
          zIndex={5}
        >
          <View style={styles.markerContainer}>
            <View style={[styles.markerRing, { backgroundColor: '#ff3b30' }]}>
              <Text style={styles.markerText}>B</Text>
            </View>
            <View style={styles.triangle} />
          </View>
        </Marker>
      )}

      {quickRoute && quickRoute.polylines.map((coords, index) => (
        <Polyline
          key={`quick-polyline-${index}`}
          coordinates={coords}
          strokeColor="#F59E0B"
          strokeWidth={6}
          lineJoin="round"
          lineCap="round"
          zIndex={1}
        />
      ))}

      {safeRoute && safeRoute.polylines.map((coords, index) => (
        <Polyline
          key={`safe-polyline-${index}`}
          coordinates={coords}
          strokeColor="#10B981"
          strokeWidth={6}
          lineJoin="round"
          lineCap="round"
          zIndex={2}
        />
      ))}

      {lamps.map((lamp, index) => {
        const innerFill = 'rgba(253, 224, 71, 0.95)';
        const innerStroke = '#facc15'; // yellow-400
        const outerFill = 'rgba(253, 224, 71, 0.15)';
        const outerStroke = 'rgba(234, 179, 8, 0.25)';

        return (
          <React.Fragment key={`lamp-group-${index}`}>
            {/* Outer Glow Halo */}
            <Circle
              center={lamp}
              radius={10}
              fillColor={outerFill}
              strokeColor={outerStroke}
              strokeWidth={1}
              zIndex={3}
            />
            {/* Inner Shiny Bulb */}
            <Circle
              center={lamp}
              radius={3}
              fillColor={innerFill}
              strokeColor={innerStroke}
              strokeWidth={1.5}
              zIndex={4}
            />
          </React.Fragment>
        );
      })}

      {places.map((place) => (
        <Marker
          key={`place-${place.id}`}
          coordinate={{ latitude: place.lat, longitude: place.lng }}
          anchor={{ x: 0.5, y: 0.5 }}
          zIndex={3}
          onPress={(e) => {
            e.stopPropagation();
            onPlacePress(place);
          }}
        >
          <View style={styles.placeMarker}>
            <Ionicons name={getIconName(place.type)} size={14} color="#ffffff" />
          </View>
        </Marker>
      ))}
    </>
  );
};

const styles = StyleSheet.create({
  markerContainer: {
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
  },
  markerRing: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2.5,
    borderColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  triangle: {
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#ffffff',
    marginTop: -1.5,
  },
  markerText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800',
    marginTop: -1, // slight optical adjustment
  },
  placeMarker: {
    width: 24,
    height: 24,
    borderRadius: 5,
    backgroundColor: '#06b6d4', // cyan-500
    borderWidth: 1.5,
    borderColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1.5 },
    shadowOpacity: 0.2,
    shadowRadius: 1.5,
    elevation: 3,
  },
});
