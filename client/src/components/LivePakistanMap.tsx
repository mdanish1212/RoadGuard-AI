import { useCallback, useEffect, useRef, useState } from "react";
import { MapView } from "@/components/Map";

export type LiveLocationSelection = {
  label: string;
  latitude: number;
  longitude: number;
};

type LivePakistanMapProps = {
  location: LiveLocationSelection;
  focusToken: number;
  onLocationSelect: (location: LiveLocationSelection) => void;
  fallbackLocations?: LiveLocationSelection[];
};

const referenceCities = [
  { name: "Islamabad", latitude: 33.6844, longitude: 73.0479 },
  { name: "Lahore", latitude: 31.5204, longitude: 74.3587 },
  { name: "Karachi", latitude: 24.8607, longitude: 67.0011 },
  { name: "Peshawar", latitude: 34.0151, longitude: 71.5249 },
  { name: "Quetta", latitude: 30.1798, longitude: 66.975 },
  { name: "Multan", latitude: 30.1575, longitude: 71.5249 },
  { name: "Gilgit", latitude: 35.9208, longitude: 74.3145 },
];

function isWithinPakistanMapExtent(latitude: number, longitude: number) {
  return latitude >= 23.2 && latitude <= 37.2 && longitude >= 60.8 && longitude <= 77.9;
}

export default function LivePakistanMap({ location, focusToken, onLocationSelect, fallbackLocations = [] }: LivePakistanMapProps) {
  const mapRef = useRef<google.maps.Map | null>(null);
  const liveMarkerRef = useRef<google.maps.Marker | null>(null);
  const [mapFallback, setMapFallback] = useState(false);

  const onMapReady = useCallback(
    (map: google.maps.Map) => {
      setMapFallback(false);
      mapRef.current = map;
      map.setOptions({ mapTypeId: google.maps.MapTypeId.ROADMAP });
      new google.maps.TrafficLayer().setMap(map);

      referenceCities.forEach(city => {
        new google.maps.Marker({
          map,
          position: { lat: city.latitude, lng: city.longitude },
          title: city.name,
          label: { text: city.name.slice(0, 1), color: "#071018", fontWeight: "700" },
          icon: {
            path: google.maps.SymbolPath.CIRCLE,
            fillColor: "#35d7e8",
            fillOpacity: 0.96,
            scale: 6,
            strokeColor: "#e5fbff",
            strokeWeight: 1,
          },
        });
      });

      liveMarkerRef.current = new google.maps.Marker({
        map,
        position: { lat: location.latitude, lng: location.longitude },
        title: location.label,
        zIndex: 3,
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          fillColor: "#ff7869",
          fillOpacity: 1,
          scale: 9,
          strokeColor: "#ffffff",
          strokeWeight: 2,
        },
      });

      map.addListener("click", (event: google.maps.MapMouseEvent) => {
        const point = event.latLng;
        if (!point) return;
        const latitude = point.lat();
        const longitude = point.lng();
        if (!isWithinPakistanMapExtent(latitude, longitude)) return;
        onLocationSelect({
          label: `Selected Pakistan point · ${latitude.toFixed(3)}, ${longitude.toFixed(3)}`,
          latitude,
          longitude,
        });
      });
    },
    [location.latitude, location.label, location.longitude, onLocationSelect],
  );

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const point = { lat: location.latitude, lng: location.longitude };
    map.panTo(point);
    map.setZoom(8);
    liveMarkerRef.current?.setPosition(point);
    liveMarkerRef.current?.setTitle(location.label);
  }, [focusToken, location.latitude, location.label, location.longitude]);

  return (
    <div className="live-map-wrap">
      <MapView
        className="live-pakistan-map"
        initialCenter={{ lat: 30.3753, lng: 69.3451 }}
        initialZoom={5}
        onMapReady={onMapReady}
        onMapError={() => setMapFallback(true)}
        fallback={<iframe className="live-pakistan-map live-map-fallback" title="Pakistan geographic context map" src="https://www.openstreetmap.org/export/embed.html?bbox=60.8%2C23.2%2C77.9%2C37.2&amp;layer=mapnik" />}
      />
      <div className="live-map-status"><span className="live-dot" /> {mapFallback ? "OpenStreetMap geographic fallback · traffic layer unavailable" : "Google Maps traffic layer enabled where coverage is available"}</div>
      <div className="live-map-instruction">{mapFallback ? "Live weather remains available. Google traffic coverage will appear once Maps access is available." : "Select a point in Pakistan to refresh its live weather context"}</div>
      {mapFallback && <div className="fallback-location-picker" aria-label="Select a Pakistan live weather location">{fallbackLocations.map(city => <button key={`${city.latitude}-${city.longitude}`} className={location.label.startsWith(city.label.split(",")[0]) ? "active" : ""} onClick={() => onLocationSelect(city)}>{city.label.split(",")[0]}</button>)}</div>}
    </div>
  );
}
