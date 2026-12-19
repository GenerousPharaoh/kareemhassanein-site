// The Services jump links and the matching case filters share names and URLs.
export const SERVICE_AREAS = [
  { id: 'websites', label: 'Websites and online stores' },
  { id: 'search-and-ads', label: 'Search and advertising' },
  { id: 'interactive-tools', label: 'Apps and interactive tools' },
  { id: 'enquiries-and-booking', label: 'Enquiries, booking and tracking' },
] as const;

export type ServiceId = (typeof SERVICE_AREAS)[number]['id'];

// Keep the filter controls independent of the server-side case and media catalogue.
export type PlaceId = 'ads' | 'booking' | 'tracking' | 'site' | 'search';

export type Place = { id: PlaceId; label: string; status: string };

export const PLACES: Place[] = [
  { id: 'ads', label: 'In the ad account', status: 'Showing cases where the problem was in the ad account.' },
  { id: 'booking', label: 'In the booking system', status: 'Showing cases where the problem was in the booking system.' },
  { id: 'tracking', label: 'In the tracking', status: 'Showing cases where the problem was in the tracking.' },
  { id: 'site', label: 'On the site itself', status: 'Showing cases where the problem was on the site itself.' },
  { id: 'search', label: 'In search', status: 'Showing cases where the problem was in search.' },
];
