import { LatLng } from 'react-native-maps';

export interface RouteResult {
  polylines: LatLng[][];
  distance: number; // in meters
  duration: number; // in seconds
  geojsonFeatures: any[];
}

export interface RoutePlace {
  id: number;
  type: string;
  lat: number;
  lng: number;
  name: string;
  metadata?: any;
}

export const EMPTY_ROUTE: RouteResult = {
  polylines: [],
  distance: 0,
  duration: 0,
  geojsonFeatures: [],
};
