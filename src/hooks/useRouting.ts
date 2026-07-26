import { useState, useEffect } from 'react';
import { LatLng } from 'react-native-maps';
import * as turf from '@turf/turf';
import { BuildingPolygon } from '../types/api';
import { RouteResult, RoutePlace } from '../types/routing';

export type AppMode = 'INSPECT' | 'ROUTING';

interface UseRoutingParams {
  appMode: AppMode;
  transportMode?: 'Walking';
  buildingPolygons?: BuildingPolygon[];
}

function getCoordinatesEvery100m(polylines: LatLng[][]): LatLng[] {
  const sampledPoints: LatLng[] = [];

  polylines.forEach(polyline => {
    if (polyline.length < 2) return;
    try {
      const turfCoords = polyline.map(p => [p.longitude, p.latitude]);
      const line = turf.lineString(turfCoords);
      const totalLength = turf.length(line, { units: 'meters' });
      const interval = 100;

      for (let distance = 0; distance <= totalLength; distance += interval) {
        const point = turf.along(line, distance, { units: 'meters' });
        const [longitude, latitude] = point.geometry.coordinates;
        sampledPoints.push({ latitude, longitude });
      }

      // Always include the endpoint
      const lastPt = polyline[polyline.length - 1];
      sampledPoints.push(lastPt);
    } catch (err) {
      console.warn('Error sampling polyline coordinates:', err);
    }
  });

  return sampledPoints;
}

export function useRouting({ appMode }: UseRoutingParams) {
  const [selectedOrigin, setSelectedOriginState] = useState<LatLng | null>(null);
  const [selectedDestination, setSelectedDestinationState] = useState<LatLng | null>(null);
  const [quickRoute, setQuickRoute] = useState<RouteResult | null>(null);
  const [safeRoute, setSafeRoute] = useState<RouteResult | null>(null);
  const [lamps, setLamps] = useState<LatLng[]>([]);
  const [places, setPlaces] = useState<RoutePlace[]>([]);
  const [isLoadingRoute, setIsLoadingRoute] = useState(false);
  const [isLoadingPlaces, setIsLoadingPlaces] = useState(false);

  // Clear routing state and abort active tasks when switching to INSPECT
  useEffect(() => {
    if (appMode === 'INSPECT') {
      clearRoute();
    }
  }, [appMode]);

  useEffect(() => {
    if (appMode !== 'ROUTING' || !selectedOrigin || !selectedDestination) return;

    let cancelled = false;
    const controller = new AbortController();

    (async () => {
      setIsLoadingRoute(true);
      setIsLoadingPlaces(false);
      setQuickRoute(null);
      setSafeRoute(null);
      setLamps([]);
      setPlaces([]);

      try {
        const [resQuick, resSafe] = await Promise.all([
          fetch('https://svitliachok.api.slupx.site/api/v1/routing/path', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              start_lat: selectedOrigin.latitude,
              start_lon: selectedOrigin.longitude,
              end_lat: selectedDestination.latitude,
              end_lon: selectedDestination.longitude,
              route_type: 'quick',
            }),
            signal: controller.signal,
          }),
          fetch('https://svitliachok.api.slupx.site/api/v1/routing/path', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              start_lat: selectedOrigin.latitude,
              start_lon: selectedOrigin.longitude,
              end_lat: selectedDestination.latitude,
              end_lon: selectedDestination.longitude,
              route_type: 'safe',
            }),
            signal: controller.signal,
          }),
        ]);

        if (cancelled) return;

        if (!resQuick.ok || !resSafe.ok) {
          throw new Error('Failed to fetch routes from server');
        }

        const quickGj = await resQuick.json();
        const safeGj = await resSafe.json();

        if (cancelled) return;

        // Parse quick route
        const quickPolylines: LatLng[][] = [];
        let quickKm = 0;
        const quickFeatures = quickGj.features || [];
        quickFeatures.forEach((f: any) => {
          quickKm += f.properties?.km || 0;
          if (f.geometry?.type === 'LineString') {
            const line = f.geometry.coordinates.map((c: number[]) => ({
              latitude: c[1],
              longitude: c[0]
            }));
            quickPolylines.push(line);
          }
        });

        const quickRouteResult: RouteResult = {
          polylines: quickPolylines,
          distance: quickKm * 1000,
          duration: (quickKm / 5) * 3600, // 5 km/h walking speed
          geojsonFeatures: quickFeatures,
        };

        // Parse safe route
        const safePolylines: LatLng[][] = [];
        let safeKm = 0;
        const safeFeatures = safeGj.features || [];
        safeFeatures.forEach((f: any) => {
          safeKm += f.properties?.km || 0;
          if (f.geometry?.type === 'LineString') {
            const line = f.geometry.coordinates.map((c: number[]) => ({
              latitude: c[1],
              longitude: c[0]
            }));
            safePolylines.push(line);
          }
        });

        const safeRouteResult: RouteResult = {
          polylines: safePolylines,
          distance: safeKm * 1000,
          duration: (safeKm / 5) * 3600, // 5 km/h walking speed
          geojsonFeatures: safeFeatures,
        };

        if (cancelled) return;

        setQuickRoute(quickRouteResult);
        setSafeRoute(safeRouteResult);

        // Calculate 100m coordinates along both routes and fetch nearby places
        const sampledPoints = getCoordinatesEvery100m([...quickPolylines, ...safePolylines]);

        if (sampledPoints.length > 0) {
          setIsLoadingPlaces(true);
          const placesPromises = sampledPoints.map(pt =>
            fetch(`https://svitlo-finder.xyz/api/v1/nearby?lat=${pt.latitude}&lng=${pt.longitude}&radius=50`, {
              signal: controller.signal,
            })
              .then(res => res.ok ? res.json() : [])
              .catch(() => [])
          );

          Promise.all(placesPromises).then(results => {
            if (cancelled) return;
            const allPlaces: RoutePlace[] = [];
            const seenIds = new Set<number>();
            results.flat().forEach((place: any) => {
              if (place && place.id !== undefined && !seenIds.has(place.id)) {
                seenIds.add(place.id);
                allPlaces.push(place);
              }
            });
            setPlaces(allPlaces);
            setIsLoadingPlaces(false);
          }).catch(err => {
            console.warn('Error fetching nearby places:', err);
            setIsLoadingPlaces(false);
          });
        }

        // Fetch lamps near the combined routes
        const allFeatures = [...quickFeatures, ...safeFeatures];
        if (allFeatures.length > 0) {
          const resLamps = await fetch('https://svitliachok.api.slupx.site/api/v1/lighting/lamps-near-route', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              features: allFeatures,
              radius_m: 40,
            }),
            signal: controller.signal,
          });

          if (cancelled) return;

          if (resLamps.ok) {
            const lampsGj = await resLamps.json();
            const lampsCoords: LatLng[] = (lampsGj.features || [])
              .filter((f: any) => f.geometry?.type === 'Point')
              .map((f: any) => ({
                latitude: f.geometry.coordinates[1],
                longitude: f.geometry.coordinates[0],
              }));

            if (cancelled) return;
            setLamps(lampsCoords);
          }
        }
      } catch (err: any) {
        if (err.name === 'AbortError') {
          // Silent ignore aborts
          return;
        }
        console.warn('Routing hook error:', err);
      } finally {
        if (!cancelled) {
          setIsLoadingRoute(false);
        }
      }
    })();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [selectedOrigin, selectedDestination, appMode]);

  const setOrigin = (coord: LatLng) => {
    setSelectedOriginState(coord);
    setSelectedDestinationState(null);
    setQuickRoute(null);
    setSafeRoute(null);
    setLamps([]);
    setPlaces([]);
    setIsLoadingPlaces(false);
  };

  const setDestination = (coord: LatLng) => {
    setSelectedDestinationState(coord);
  };

  const clearRoute = () => {
    setSelectedOriginState(null);
    setSelectedDestinationState(null);
    setQuickRoute(null);
    setSafeRoute(null);
    setLamps([]);
    setPlaces([]);
    setIsLoadingRoute(false);
    setIsLoadingPlaces(false);
  };

  return {
    selectedOrigin,
    selectedDestination,
    quickRoute,
    safeRoute,
    lamps,
    places,
    isLoadingRoute,
    isLoadingPlaces,
    setOrigin,
    setDestination,
    clearRoute,
  };
}
