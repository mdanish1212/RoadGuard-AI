export type PakistanReferenceLocation = {
  code: string;
  name: string;
  province: string;
  latitude: number;
  longitude: number;
};

export type PakistanReferenceCorridor = {
  code: string;
  name: string;
  city: string;
  province: string;
  roadClass: string;
  latitude: number;
  longitude: number;
};

export const PAKISTAN_REFERENCE_LOCATIONS: PakistanReferenceLocation[] = [
  { code: "PK-ISB", name: "Islamabad", province: "Islamabad Capital Territory", latitude: 33.6844, longitude: 73.0479 },
  { code: "PK-LHE", name: "Lahore", province: "Punjab", latitude: 31.5204, longitude: 74.3587 },
  { code: "PK-KHI", name: "Karachi", province: "Sindh", latitude: 24.8607, longitude: 67.0011 },
  { code: "PK-PEW", name: "Peshawar", province: "Khyber Pakhtunkhwa", latitude: 34.0151, longitude: 71.5249 },
  { code: "PK-QUE", name: "Quetta", province: "Balochistan", latitude: 30.1798, longitude: 66.9750 },
  { code: "PK-MUX", name: "Multan", province: "Punjab", latitude: 30.1575, longitude: 71.5249 },
  { code: "PK-FSD", name: "Faisalabad", province: "Punjab", latitude: 31.4504, longitude: 73.1350 },
  { code: "PK-GLT", name: "Gilgit", province: "Gilgit-Baltistan", latitude: 35.9208, longitude: 74.3145 },
  { code: "PK-MZF", name: "Muzaffarabad", province: "Azad Jammu and Kashmir", latitude: 34.37, longitude: 73.4711 },
];

export const PAKISTAN_REFERENCE_CORRIDORS: PakistanReferenceCorridor[] = [
  { code: "PK-ISB-ZP", name: "Islamabad Expressway / Zero Point", city: "Islamabad", province: "Islamabad Capital Territory", roadClass: "urban arterial", latitude: 33.6844, longitude: 73.0479 },
  { code: "PK-LHE-BS", name: "Lahore Ring Road / Babu Sabu", city: "Lahore", province: "Punjab", roadClass: "ring road", latitude: 31.5585, longitude: 74.3016 },
  { code: "PK-KHI-SG", name: "Karachi M-9 / Sohrab Goth", city: "Karachi", province: "Sindh", roadClass: "motorway approach", latitude: 24.946, longitude: 67.104 },
  { code: "PK-PEW-HB", name: "Peshawar Ring Road / Hayatabad", city: "Peshawar", province: "Khyber Pakhtunkhwa", roadClass: "ring road", latitude: 33.9898, longitude: 71.4461 },
  { code: "PK-QUE-WB", name: "Quetta Western Bypass", city: "Quetta", province: "Balochistan", roadClass: "bypass", latitude: 30.1501, longitude: 66.9041 },
];

export function filterPakistanReferenceLocations(province?: string) {
  return province && province !== "All Pakistan"
    ? PAKISTAN_REFERENCE_LOCATIONS.filter(location => location.province === province)
    : PAKISTAN_REFERENCE_LOCATIONS;
}

export function filterPakistanReferenceCorridors(filters: { province?: string; city?: string }) {
  return PAKISTAN_REFERENCE_CORRIDORS.filter(corridor =>
    (!filters.province || filters.province === "All Pakistan" || corridor.province === filters.province) &&
    (!filters.city || filters.city === "All cities" || corridor.city === filters.city),
  );
}
