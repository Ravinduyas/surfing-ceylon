'use client';
import { useEffect } from 'react';
import { API } from '@/lib/booking';
import { BASE, CONTACT_EMAIL, SITE_URL } from '@/lib/pages';

const CAMP_OVERVIEW = {
  name: 'Surfing Ceylon',
  location: 'Beach Road, Weligama, Southern Province, Sri Lanka (2-minute walk to Weligama Bay)',
  coordinates: { latitude: 5.975, longitude: 80.4297 },
  season: { open: 'November to April (daily)', closed: 'May to October (East Coast / Arugam Bay season)' },
  waterTemperatureC: 28,
  typicalSwellFt: '2-5',
  coachingRatio: '3:1 (maximum 3 surfers per instructor)',
  dailySessions: 2,
  videoReviewsPerWeek: 5,
  dailySchedule: [
    { time: '06:00', activity: 'Tea, bananas, wax up' },
    { time: '06:30', activity: 'Coached surf session one (dawn patrol)' },
    { time: '09:00', activity: 'Big Sri Lankan breakfast' },
    { time: '11:00', activity: 'Video review and surf theory' },
    { time: '13:00', activity: 'Home-cooked rice and curry lunch, then rest' },
    { time: '16:00', activity: 'Sunset surf session' },
    { time: '19:30', activity: 'Dinner at the long table' }
  ],
  quiverIncluded: ["Foamie 8'0", "Mini-mal 7'6", "Longboard 9'2", "Fish 5'10", "Shortboard 6'1"],
  contact: { email: CONTACT_EMAIL, bookingUrl: SITE_URL + '/book', contactUrl: SITE_URL + '/contact' }
};

const STATIC_CATALOGUE = {
  currency: 'USD',
  packages: [
    { id: 'dip', name: 'The Dip', nights: 3, sessions: 4, priceUsd: 290, includes: ['Shared room', 'Breakfast daily', 'Four coached surf sessions', 'One video review', 'Board and rash vest'] },
    { id: 'week', name: 'The Full Week', nights: 7, sessions: 10, priceUsd: 590, popular: true, includes: ['Shared or private room option', 'Breakfast and dinner daily', 'Ten coached surf sessions', 'Video review five days a week', 'Reef trip to Midigama', 'Airport pick-up from Colombo'] },
    { id: 'salty', name: 'Stay Salty', nights: 14, sessions: 20, priceUsd: 1050, includes: ['Everything in The Full Week twice', 'Two reef trips', 'Day trip to Hiriketiya', 'Whale-watching morning', 'Yoga three evenings a week'] }
  ],
  rooms: [
    { id: 'shared', name: 'Shared Room', sleeps: 1, supplementPerNightUsd: 0, summary: 'Four beds, shared bathroom, fan, mosquito net, locker.' },
    { id: 'double', name: 'Private Double', sleeps: 2, supplementPerNightUsd: 20, summary: 'One or two guests, private bathroom, air conditioning, hot-water shower, garden veranda.' },
    { id: 'cabana', name: 'Garden Cabana', sleeps: 2, supplementPerNightUsd: 35, summary: 'Two guests, standalone cabin, air conditioning, outdoor shower under the palms.' }
  ],
  extras: [
    { id: 'lesson', name: 'Single surf lesson, 90 minutes', priceUsd: 25, unit: 'lesson' },
    { id: 'board', name: 'Board hire', priceUsd: 8, unit: 'day' },
    { id: 'private', name: 'Private coaching session', priceUsd: 45, unit: 'session' },
    { id: 'yoga', name: 'Yoga class', priceUsd: 8, unit: 'class' },
    { id: 'whales', name: 'Whale-watching morning from Mirissa', priceUsd: 40, unit: 'person' },
    { id: 'transfer', name: 'Airport transfer', priceUsd: 70, unit: 'each way' }
  ]
};

const SURF_SPOTS = [
  { name: 'Weligama Bay', level: 'beginner', bottom: 'Sand', wave: 'Beach break, lefts and rights', distanceFromCamp: 'Two minutes on foot', summary: 'Wide sandy bay with slow, forgiving whitewater and gentle green waves.' },
  { name: 'Lazy Left (Midigama)', level: 'improver-intermediate', bottom: 'Reef', wave: 'Long, soft left', distanceFromCamp: 'About ten minutes by tuk-tuk', summary: 'Mellow left peeling slowly over a deep reef; ideal step up from Weligama Bay.' },
  { name: 'Coconuts (Midigama)', level: 'intermediate', bottom: 'Reef', wave: 'Right-hand reef break', distanceFromCamp: 'About ten minutes by tuk-tuk', summary: 'Right-hander at the eastern end of Midigama with more push for clean bottom turns.' },
  { name: 'Kabalana (The Rock)', level: 'intermediate-advanced', bottom: 'Reef', wave: 'A-frame, left and right', distanceFromCamp: 'About twenty minutes by tuk-tuk', summary: 'Swell-magnet A-frame peak that often has waves when Weligama Bay is small.' },
  { name: 'Mirissa', level: 'intermediate', bottom: 'Reef', wave: 'Right-hand reef point', distanceFromCamp: 'About fifteen minutes by tuk-tuk', summary: 'Faster, hollower right-hand reef tucked under the western headland.' },
  { name: 'Hiriketiya', level: 'all', bottom: 'Sand and reef', wave: 'Beach break and left point', distanceFromCamp: 'About an hour by van', summary: 'Jungle-ringed horseshoe bay with beginner waves in the middle and a left point along the rocks.' }
];

function asToolResult(payload) {
  return { content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }] };
}

function getModelContext() {
  if (typeof window === 'undefined') return null;
  return window.toolManager ?? document.modelContext ?? navigator.modelContext ?? null;
}

export default function WebMcpTools() {
  useEffect(() => {
    const mc = getModelContext();
    if (!mc || typeof mc.registerTool !== 'function') return undefined;

    const controller = new AbortController();
    const tools = [
      {
        name: 'get_camp_overview',
        description: 'Get verified facts about Surfing Ceylon surf camp in Weligama Bay, Sri Lanka, including Nov-Apr season, 28C water, 3:1 coaching, daily timetable, surfboard quiver, and contact details.',
        inputSchema: {
          type: 'object',
          properties: {},
          additionalProperties: false
        },
        execute: async () => asToolResult(CAMP_OVERVIEW)
      },
      {
        name: 'list_surf_packages',
        description: 'List Surfing Ceylon surf camp packages (The Dip, The Full Week, Stay Salty), accommodation rooms, and optional extras with USD pricing.',
        inputSchema: {
          type: 'object',
          properties: {
            includeExtras: {
              type: 'boolean',
              description: 'Whether to include optional a-la-carte lessons, board hire, yoga, whale-watching, and airport transfers.'
            }
          },
          additionalProperties: false
        },
        execute: async ({ includeExtras = true } = {}) => {
          try {
            const res = await fetch(API + '/api/catalogue');
            if (res.ok) {
              const live = await res.json();
              return asToolResult(includeExtras ? live : { ...live, extras: undefined });
            }
          } catch {
            // Fall back to static catalogue when hosted without the live booking backend.
          }
          return asToolResult(includeExtras ? STATIC_CATALOGUE : { ...STATIC_CATALOGUE, extras: undefined });
        }
      },
      {
        name: 'list_surf_spots',
        description: 'List the 6 south coast Sri Lanka surf breaks near Surfing Ceylon (Weligama Bay, Lazy Left, Coconuts, Kabalana, Mirissa, Hiriketiya), optionally filtered by surfer skill level.',
        inputSchema: {
          type: 'object',
          properties: {
            level: {
              type: 'string',
              enum: ['all', 'beginner', 'improver', 'intermediate', 'advanced'],
              description: 'Optional surfer skill level filter.'
            }
          },
          additionalProperties: false
        },
        execute: async ({ level = 'all' } = {}) => {
          const norm = String(level || 'all').toLowerCase();
          const spots = norm === 'all'
            ? SURF_SPOTS
            : SURF_SPOTS.filter((s) => s.level === 'all' || s.level.includes(norm));
          return asToolResult({ season: 'November to April (South Coast Sri Lanka)', count: spots.length, spots });
        }
      },
      {
        name: 'check_room_availability',
        description: 'Check live bed and room availability per night at Surfing Ceylon surf camp in Weligama between two YYYY-MM-DD dates.',
        inputSchema: {
          type: 'object',
          properties: {
            from: {
              type: 'string',
              description: 'Check-in / start date in YYYY-MM-DD format (Nov-Apr season).'
            },
            to: {
              type: 'string',
              description: 'Check-out / end date in YYYY-MM-DD format (up to 400 days after from).'
            }
          },
          required: ['from', 'to'],
          additionalProperties: false
        },
        execute: async ({ from, to }) => {
          try {
            const res = await fetch(`${API}/api/availability?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`);
            const data = await res.json();
            return asToolResult(res.ok ? data : { error: data.error || 'Availability check failed.' });
          } catch {
            return asToolResult({
              error: 'Live availability API is unreachable on this host. Open the booking page or send an enquiry on /contact.',
              bookingUrl: SITE_URL + '/book'
            });
          }
        }
      },
      {
        name: 'calculate_stay_quote',
        description: 'Calculate an exact USD price quote for a Surfing Ceylon stay given a package, room type, arrival date, and number of surfers.',
        inputSchema: {
          type: 'object',
          properties: {
            packageId: {
              type: 'string',
              enum: ['dip', 'week', 'salty'],
              description: 'Surf camp package ID: dip (3 nights), week (7 nights), or salty (14 nights).'
            },
            roomId: {
              type: 'string',
              enum: ['shared', 'double', 'cabana'],
              description: 'Room type ID: shared (Shared Room), double (Private Double), or cabana (Garden Cabana).'
            },
            arrival: {
              type: 'string',
              description: 'Arrival date in YYYY-MM-DD format during the November to April season.'
            },
            guests: {
              type: 'integer',
              minimum: 1,
              maximum: 6,
              description: 'Number of surfers booking together (1 to 6).'
            }
          },
          required: ['packageId', 'roomId', 'arrival', 'guests'],
          additionalProperties: false
        },
        execute: async ({ packageId, roomId, arrival, guests }) => {
          try {
            const res = await fetch(API + '/api/quote', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ packageId, roomId, arrival, guests, extras: {} })
            });
            const data = await res.json();
            return asToolResult(res.ok ? data : { error: data.error || 'Could not calculate quote.' });
          } catch {
            return asToolResult({
              error: 'Live quote API is unreachable on this host.',
              bookingUrl: `${SITE_URL}/book?package=${encodeURIComponent(packageId)}`
            });
          }
        }
      },
      {
        name: 'open_booking_page',
        description: 'Open the Surfing Ceylon online booking page so the guest can review dates, rooms, and complete their reservation.',
        inputSchema: {
          type: 'object',
          properties: {
            packageId: {
              type: 'string',
              enum: ['dip', 'week', 'salty', 'lessons'],
              description: 'Optional package ID to pre-select on the booking page.'
            }
          },
          additionalProperties: false
        },
        execute: async ({ packageId } = {}) => {
          const qs = packageId ? `?package=${encodeURIComponent(packageId)}` : '';
          const target = `${BASE}/book${qs}`;
          window.location.assign(target);
          return asToolResult({ navigatedTo: target });
        }
      }
    ];

    const registered = [];
    for (const tool of tools) {
      try {
        if (typeof mc.unregisterTool === 'function') {
          try { mc.unregisterTool(tool.name); } catch { /* ignore if not registered */ }
        }
        const maybePromise = mc.registerTool(tool, { signal: controller.signal });
        registered.push(tool.name);
        if (maybePromise && typeof maybePromise.catch === 'function') {
          maybePromise.catch(() => {});
        }
      } catch {
        // Fallback if implementation takes a single argument without options
        try {
          const p = mc.registerTool(tool);
          registered.push(tool.name);
          if (p && typeof p.catch === 'function') p.catch(() => {});
        } catch { /* ignore */ }
      }
    }

    return () => {
      controller.abort();
      if (typeof mc.unregisterTool === 'function') {
        for (const name of registered) {
          try { mc.unregisterTool(name); } catch { /* ignore */ }
        }
      }
    };
  }, []);

  return null;
}
