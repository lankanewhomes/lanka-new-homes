import { logCompanyChanges } from '../lib/developer-activity'
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, CollectionConfig, Field, Tab } from 'payload'
import { adminOnly, hiddenUnlessAdmin, publicRead } from './access'
import cities from '../data/cities.json'

// A dropdown shown on top of a PLAIN TEXT field (the column stays text, so existing values, the Supabase sync and the
// public site are untouched): pick a preset or choose "Other (type your own)". See components/payload/TextDropdownField.tsx.
export const textDropdown = (options: string[]) => ({
  path: '@/components/payload/TextDropdownField#TextDropdownField',
  clientProps: { options },
})

// A closed dropdown plus a separate "(Other)" text field for anything not
// in the preset list — same escape-hatch idea as coDevelopers next to
// Additional Developers, just for plain-value fields instead of
// relationships. Returns [select, otherText] to spread into a fields array.
export function selectWithOther(name: string, label: string, options: string[], description?: string): Field[] {
  return [
    {
      name,
      type: 'select',
      label,
      options,
      admin: description ? { description } : undefined,
    },
    {
      name: `${name}_other`,
      type: 'text',
      label: `${label} (Other)`,
      admin: { description: `Custom value, used when ${label} above doesn't have the right option.` },
    },
  ]
}

// Sri Lanka's 9 provinces.
export const PROVINCE_OPTIONS = [
  'Western',
  'Central',
  'Southern',
  'Northern',
  'Eastern',
  'North Western',
  'North Central',
  'Uva',
  'Sabaragamuwa',
]

// Sri Lanka's 25 districts.
export const DISTRICT_OPTIONS = [
  'Colombo', 'Gampaha', 'Kalutara', 'Kandy', 'Matale', 'Nuwara Eliya',
  'Galle', 'Matara', 'Hambantota', 'Jaffna', 'Kilinochchi', 'Mannar',
  'Vavuniya', 'Mullaitivu', 'Batticaloa', 'Ampara', 'Trincomalee',
  'Kurunegala', 'Puttalam', 'Anuradhapura', 'Polonnaruwa', 'Badulla',
  'Monaragala', 'Ratnapura', 'Kegalle',
]

// Every Sri Lankan city/town, from the same src/data/cities.json the
// frontend's district->city picker already uses — plus the district names
// themselves (cities.json is ward/neighborhood-granular, e.g. "Colombo 1"
// through "Colombo 15", and doesn't separately list the plain district
// capital name most listings actually use) — sorted, deduplicated.
export const CITY_OPTIONS: string[] = Array.from(
  new Set([...DISTRICT_OPTIONS, ...(cities as { name_en: string }[]).map((c) => c.name_en)]),
).sort()

export const OWNERSHIP_OPTIONS = [
  'Freehold',
  'Leasehold',
  'Condominium',
  'Transfer commenced',
  'Deed of Transfer',
  'Deed of Gift',
  'Deed of Sale',
  'Partition Deed',
  'Grant / State Grant',
  'Title Certificate',
  'Condominium Title',
  'Apartment Ownership Certificate',
  'Bim Saviya / Title Certificate',
]

export const CONSTRUCTION_STATUS_OPTIONS = [
  'Not Started', 'Foundation', 'Under Construction', 'Structure Complete', 'Finishing', 'Completed', 'Ready to Move In',
]

export const TAP_WATER_OPTIONS = ['Available', 'Metered', 'Not Available', 'Well Water']

export const ELECTRICITY_OPTIONS = ['Available', '3-Phase Available', 'Metered', 'Not Available', 'Solar']

export const ROAD_ACCESS_OPTIONS = ['Carpet Road', 'Tar Road', 'Concrete Road', 'Gravel Road', 'Access Road', 'No Road Access']

export const LAND_USE_OPTIONS = ['Residential', 'Commercial', 'Agricultural', 'Mixed Use']

export const PLAN_TYPE_OPTIONS = [
  'Open Floor Plan', 'Closed Floor Plan', 'Studio Floor Plan', 'Multi-Story Floor Plan',
  'Split-Level Floor Plan', 'Loft', 'Duplex', 'Penthouse',
]

export const BASEMENT_OPTIONS = ['None', 'Unfinished', 'Finished', 'Walkout', 'Partial']

export const GARAGE_OPTIONS = ['None', 'Attached', 'Detached', 'Carport', 'Underground']

export const PARKING_TYPE_OPTIONS = [
  'Indoor', 'Outdoor', 'Covered', 'Underground', 'Garage', 'Driveway', 'Street', 'Assigned', 'Visitor', 'Private (Dedicated)',
]

// Per-floor-plan descriptors (Projects.ts floorPlans array, added
// 2026-09-08). Every one is selectWithOther so a developer's own wording
// still fits when the preset list doesn't.
export const FLOOR_PLAN_VIEW_OPTIONS = [
  'Sea View', 'Ocean View', 'City View', 'Skyline View', 'Garden View', 'Pool View', 'Lake View', 'Mountain View', 'Golf View', 'Courtyard View',
]
export const ASPECT_OPTIONS = ['North', 'North-East', 'East', 'South-East', 'South', 'South-West', 'West', 'North-West']
export const HANDOVER_CONDITION_OPTIONS = ['Bare Shell', 'Semi-Finished', 'Fully Fitted', 'Fully Furnished']
export const FURNISHING_OPTIONS = ['Unfurnished', 'Semi-Furnished', 'Fully Furnished']
export const AC_PROVISION_OPTIONS = ['Provision Only', 'Split Units Included', 'Central AC', 'None']
export const HOT_WATER_OPTIONS = ['Solar', 'Electric Geyser', 'Gas', 'Central', 'None']
export const YES_NO_OPTIONS = ['Yes', 'No']

export const SECURITY_OPTIONS = [
  '24/7 Security Guard', 'CCTV Surveillance', 'Gated Entry', 'Access Control System',
  'Intercom / Video Phone', 'Alarm System', 'Perimeter Fencing', 'Security Patrol',
  'Biometric Access', 'Visitor Management System',
]

// Matches the plural forms already used by src/lib/listing-categories.ts's
// filter logic (project.type === "Apartments" / "Villas").
export const PROJECT_TYPE_OPTIONS = [
  'Apartments', 'Condominium', 'Villas', 'Luxury Villas', 'House', 'Townhouse', 'Serviced Apartment', 'Mixed-Use', 'Luxury Beach Villas', 'Luxury Retirement Cottages',
]

// The site's keyword-targeted pages a project can be paid-featured on (see
// src/lib/listing-categories.ts) — shared by Projects.placements and
// Payments.featured_page.
export const FEATURED_PAGE_OPTIONS = [
  { label: 'Sitewide (homepage)', value: 'sitewide' },
  { label: 'Colombo', value: 'colombo' },
  { label: 'Colombo — Luxury', value: 'colombo-luxury' },
  { label: 'Pre-Construction', value: 'pre-construction' },
  { label: 'Branded Residences', value: 'branded-residences' },
  { label: 'Villas', value: 'villas' },
  { label: 'Beachfront', value: 'beachfront' },
  { label: 'Serviced Apartments', value: 'serviced-apartments' },
  { label: 'Port City Colombo', value: 'port-city-colombo' },
  { label: 'Search Results', value: 'search' },
  { label: 'Land Listings', value: 'land' },
]

// Matches the `SocialLinks` type in src/types/index.ts.
export const socialLinksField: Field = {
  name: 'socialLinks',
  type: 'group',
  label: 'Social Links',
  fields: [
    { name: 'facebook', type: 'text' },
    { name: 'instagram', type: 'text' },
    { name: 'linkedin', type: 'text' },
    { name: 'twitter', type: 'text' },
    { name: 'whatsapp', type: 'text' },
    { name: 'youtube', type: 'text' },
    { name: 'tiktok', type: 'text' },
  ],
}

// Shared with Projects and Lands — matches the `Amenity` name union in
// src/types/index.ts.
export const AMENITY_NAME_OPTIONS = [
  'Pool',
  'Gym',
  'Rooftop',
  'Parking',
  'Security',
  'CCTV',
  'Garden',
  "Children's Area",
  'Clubhouse',
  'EV Charging',
  'Concierge',
  'Padel Court',
  'Basketball Court',
  'Badminton Court',
  'Squash Courts',
  'Spa',
  'Rooftop Restaurant',
  'Rooftop Bar',
  'Rooftop Infinity Pool',
  'Restaurant',
  'Bar',
  'Lounge',
  'Library',
  'Pilates Studio',
  'Hydrotherapy Space',
  'Indoor Cricket',
  'Jogging Track',
  'Cycling Paths',
  'Hiking Trail',
  'Rock Climbing',
  'Outdoor Gym',
  'Yoga Deck',
  'Meditation Garden',
  'Terraces',
  'Cold Plunge',
  'Valet Service',
  'Private Plunge Pool',
  'Beach Club',
  'Water Sports',
  'Salon',
  'Forest Dining',
  'Golf Club Membership',
  'Boat & Seaplane Access',
  'Butler Service',
  'Golf Cart Access',
  'Ayurveda & Wellness',
  'Yoga & Meditation Area',
  'Kids Pool',
  'Poolside Lounge',
  'Sunset Deck',
  'Roof Terrace',
  'BBQ Area',
  'Picnic Area',
  'Camping Area',
  'Bird Watching',
  'Rock Waterfall & Pond',
  'Vegetable Patch',
  'Compost System',
  'Solar-Powered Lighting',
  'Multifunctional Room',
  'Mini Mart',
  'Pet Friendly',
  'Resident Lounge',
  'Private Elevator',
  'Utility Area',
  'Outdoor Kitchen',
  'Infinity Pool',
  'Games Room',
  'Sky Lounge',
  'Retail Mall',
  'Hotel',
  'Gated Community',
  'Beachfront',
  'Sea View',
  'Lake View',
  'Sauna',
  'Steam Room',
  'Jacuzzi',
  'Mini Cinema',
  'Pickleball Court',
  'Function Room',
  'Meeting Room',
  'Karaoke Room',
  'Pavilion',
  'Leisure Deck',
  'Walking Track',
  'Pebble Walk',
  'Viewing Lookout',
  'Laundry Service',
  'Cafe',
  'Outdoor Multipurpose Court',
  'Ambalama Gathering Space',
  'Shared Office',
  'Reception & Lobby',
  'Boutique Shops',
  'Waste Disposal',
  'Elevators',
  'Hot Water System',
  'Power Backup',
  'Fire Detection & Safety',
  'Centralized Gas Supply',
  'Sewage Treatment Plant',
  'Rainwater Harvesting',
  'Uninterrupted Water Supply',
  // Added 2026-12-16 (owner: "add the missing element into the list"): names developers publish that had no option.
  'Intercom',
  'Water Storage Tank',
  'Perimeter Wall',
  'Lightning Protection',
  'Maintenance Staff',
  'Mail Boxes',
  'Changing Rooms',
  'Tennis Court',
  'Housekeeping Service',
  'ATM',
  'Car Wash Bay',
  'Private Beach Access',
  'Outdoor Dining Area',
  'Storage Units',
  'Leisure Wing',
  'Daycare / Crèche',
  'Golf Course',
  'Yacht Harbour Access',
  "Driver's Rest Room",
  'Smart Home System',
  'Robot Delivery Service',
  'Rooftop Reading Garden',
  'High-Speed Internet',
  'Wheelchair Access',
  'Solar Power',
]

export const amenitiesField: Field = {
  name: 'amenities',
  type: 'array',
  fields: [
    { name: 'name', type: 'select', options: AMENITY_NAME_OPTIONS, required: true },
    { name: 'description', type: 'textarea', admin: { description: "The developer's own one- or two-sentence description of this amenity, as published. Blank = the standard line is shown." } },
  ],
}

// Common feature names for Key Feature items (Kitchen -> "Pantry cabinets",
// etc.) — a starting list, extendable via the (Other) fallback. First row is
// indoor-leaning, second row outdoor-leaning, but either can be used under
// either category.
export const KEY_FEATURE_FIELD_OPTIONS = [
  'Bathroom', 'Kitchen', 'Living Areas', 'Bedrooms & Closets',
  'Flooring & Finishes', 'Heating, Cooling & Systems', 'Smart Home & Security',
  'Storage & Utility', 'Additional Spaces',
  'Balcony', 'Garden', 'Pool', 'Parking', 'Outdoor Kitchen', 'View', 'Landscaping',
]

// Common answers for each Key Feature field above — one shared flat list
// rather than a value list scoped per field, same escape-hatch pattern as
// everything else here via selectWithOther's "(Other)" fallback.
export const KEY_FEATURE_VALUE_OPTIONS = [
  // Bathroom
  'Walk-in shower with glass enclosure', 'Soaking tub / freestanding bathtub',
  'Double vanity with quartz/granite countertop', 'Heated flooring', 'Rainfall showerhead',
  'Built-in medicine cabinet with mirror', 'Recessed/LED lighting', 'Exhaust fan with humidity sensor',
  'Bidet or bidet attachment', 'Towel warmer', 'Linen closet / built-in storage',
  'Non-slip tile flooring', 'Water-efficient toilet (dual-flush)', 'Frameless glass shower doors',
  'Ensuite access from primary bedroom',
  // Kitchen
  'Gourmet kitchen with island', 'Stainless steel appliances', 'Granite/quartz countertops',
  'Walk-in pantry', 'Custom cabinetry', 'Wine cellar / wet bar',
  // Living Areas
  'Open-concept living/dining/kitchen layout', 'Gas fireplace', 'Crown moulding / trim work',
  '9-10 ft ceilings', 'Large windows / natural light', 'Skylights',
  // Bedrooms & Closets
  'Walk-in closets',
  // Flooring & Finishes
  'Hardwood/laminate/vinyl plank flooring', 'Pot lights / recessed lighting',
  // Heating, Cooling & Systems
  'Central air conditioning', 'Forced-air heating', 'Central vacuum system',
  // Smart Home & Security
  'Smart home features (thermostat, lighting, locks)', 'Built-in speakers / wired for sound',
  'Security system / cameras', 'Video phone', 'CCTV', '24-hour security guard', 'Gated entry', 'Alarm system',
  // Storage & Utility
  'Laundry room (main/upper floor)',
  // Additional Spaces
  'Finished basement', 'Home office / den', 'Elevator (multi-storey)',
  // Balcony
  'Terrace included', 'Private balcony', 'Wraparound balcony',
  // Garden
  'Private garden', 'Landscaped garden', 'Rooftop garden',
  // Pool
  'Private pool', 'Shared pool access', 'Plunge pool',
  // Parking
  'Covered parking', 'Private garage', 'Visitor parking',
  // Outdoor Kitchen
  'Built-in BBQ', 'Outdoor dining area', 'Covered patio kitchen',
  // View
  'Sea view', 'City view', 'Garden view', 'Mountain view',
  // Landscaping
  'Professionally landscaped', 'Native plants', 'Irrigation system',
]

// The Key Features tabs (owner, 2026-10-16). Facts-sheet data (units, floors, sizes, dates, bedroom counts) and shared facilities that already
// sit in Amenities (communal pool, gym, clubhouse, playground) do NOT belong in Key Features. Recreation & Wellness stays for rows that have
// no matching amenity; Road & Access is for land developments. There is no "Highlights" tab: marketing lines go to the project's Highlights.
const KEY_FEATURE_CATEGORY_LABELS: Record<string, string> = {
  'general-features': 'General Features',
  'building-structure': 'Building & Structure',
  'building-services': 'Building Services',
  indoor: 'Indoor Features',
  outdoor: 'Outdoor Features',
  interior: 'Interior',
  finishes: 'Finishes',
  utilities: 'Utilities & Services',
  'safety-security': 'Safety & Security',
  sustainability: 'Sustainability',
  // Older / specialised categories, kept so existing listings still show their tab name.
  specifications: 'Specifications',
  'recreation-wellness': 'Recreation & Wellness',
  accessibility: 'Accessibility',
  'road-access': 'Road & Access',
}

// Same KeyFeatureCategory shape used by Project.unitFeatures and
// Land.unitFeatures. `key` drives both the section icon ("indoor"/
// "outdoor"/"specifications" get a matching icon on the frontend; anything
// else falls back to a generic one) and the visitor-facing label,
// auto-derived below so there's nothing to re-type — pick a category (or
// type a custom one in the "(Other)" field) and the label follows
// automatically.
export const unitFeaturesField: Field = {
  name: 'unitFeatures',
  type: 'array',
  label: 'Key Features',
  fields: [
    ...selectWithOther('key', 'Category', Object.keys(KEY_FEATURE_CATEGORY_LABELS)),
    {
      name: 'label',
      type: 'text',
      label: 'Category Name',
      admin: { hidden: true },
      hooks: {
        beforeChange: [
          ({ siblingData }) => {
            const other = typeof siblingData.key_other === 'string' ? siblingData.key_other.trim() : ''
            if (other) return other
            return KEY_FEATURE_CATEGORY_LABELS[siblingData.key as string] ?? siblingData.key ?? ''
          },
        ],
      },
    },
    {
      name: 'items',
      type: 'array',
      fields: [
        ...selectWithOther('field', 'Feature', KEY_FEATURE_FIELD_OPTIONS),
        ...selectWithOther('value', 'Value', KEY_FEATURE_VALUE_OPTIONS),
      ],
    },
  ],
}

// "Ownership & Services" section (owner, 2026-10-03): two fixed groups of buyer-facing facts, shown in their own
// boxed section next to Key Features. Same {key,label,items[{field,value}]} shape as unitFeatures so one normaliser serves both.
export const OWNERSHIP_GROUP_OPTIONS = ['Ownership & Purchase', 'After-Sales & Services']
export const OWNERSHIP_FIELD_OPTIONS = [
  'Freehold / Leasehold', 'Foreign Ownership', 'Title Information', 'Buyer Eligibility', 'Purchase Requirements', 'Required Documents', 'Legal Requirements',
  'Warranty', 'Handover Support', 'Property Management', 'Maintenance', 'Resident Services',
]
export const ownershipServicesField: Field = {
  name: 'ownershipServices',
  type: 'array',
  label: 'Ownership & Services',
  admin: { description: 'Shown in the "Ownership & Services" box on the listing. Only what the developer publishes.' },
  fields: [
    ...selectWithOther('key', 'Group', OWNERSHIP_GROUP_OPTIONS),
    {
      name: 'label',
      type: 'text',
      admin: { hidden: true },
      hooks: { beforeChange: [({ siblingData }) => (typeof siblingData.key_other === 'string' && siblingData.key_other.trim() ? siblingData.key_other.trim() : siblingData.key ?? '')] },
    },
    {
      name: 'items',
      type: 'array',
      fields: [
        ...selectWithOther('field', 'Item', OWNERSHIP_FIELD_OPTIONS),
        { name: 'value', type: 'text', required: true },
      ],
    },
  ],
}

export const nearbyField: Field = {
  name: 'nearby',
  type: 'array',
  fields: [
    {
      name: 'category',
      type: 'select',
      required: true,
      options: ['School', 'Hospital', 'Shopping', 'Restaurant', 'Transport', 'Landmark'],
    },
    { name: 'name', type: 'text', required: true },
    { name: 'distanceKm', type: 'number' },
    { name: 'lat', type: 'number', admin: { description: 'Optional. Latitude — puts the place on the project/land map.' } },
    { name: 'lng', type: 'number', admin: { description: 'Optional. Longitude — puts the place on the project/land map.' } },
  ],
}

// Neighborhood pages use a wider nearby list than projects: it adds the buyer-facing
// Accessibility / Major roads / Business districts groups and lets a place carry
// map coordinates. Kept separate so the project and land tables are untouched.
export const neighborhoodNearbyField: Field = {
  name: 'nearby',
  type: 'array',
  fields: [
    {
      name: 'category',
      type: 'select',
      required: true,
      options: ['Access', 'Road', 'School', 'Hospital', 'Shopping', 'Restaurant', 'Business', 'Transport', 'Landmark'],
    },
    { name: 'name', type: 'text', required: true },
    { name: 'distanceKm', type: 'number' },
    { name: 'lat', type: 'number', admin: { description: 'Optional. Latitude — puts the place on the area map.' } },
    { name: 'lng', type: 'number', admin: { description: 'Optional. Longitude — puts the place on the area map.' } },
  ],
}

export const coordinatesField: Field = {
  name: 'coordinates',
  type: 'group',
  fields: [
    { name: 'lat', type: 'number' },
    { name: 'lng', type: 'number' },
    {
      name: 'streetViewAvailable',
      type: 'checkbox',
      defaultValue: true,
      label: 'Street View Available',
      admin: {
        description:
          'Google Street View has no coverage on most roads in Sri Lanka — when there is none at these exact coordinates, the embed silently falls back to a zoomed-out world map instead of hiding itself. There is no live API check wired up (would need a Google Maps API key with billing enabled, which was declined), so this is set manually: uncheck it once you\'ve confirmed (by opening the Street View tab on the live listing) that it just shows the world map, and the tab will stop showing for this listing. Leave checked (the default) for coordinates not yet checked, or already confirmed to have real coverage. Re-check any time the coordinates above change.',
      },
    },
  ],
}

export const contactField: Field = {
  name: 'contact',
  type: 'group',
  fields: [
    { name: 'name', type: 'text' },
    { name: 'email', type: 'email' },
    { name: 'phone', type: 'text' },
    { name: 'address', type: 'text', admin: { description: "The listing's own sales-office address, if it has one." } },
    { name: 'hours', type: 'text', label: 'Working hours', admin: { description: 'e.g. 9am-5pm' } },
  ],
}

export function galleryLikeField(name: string, label?: string): Field {
  return {
    name,
    type: 'array',
    label,
    fields: [
      { name: 'label', type: 'text' },
      { name: 'image', type: 'text', required: true, admin: { description: 'Image URL — or upload a file in Media and paste its URL here.' } },
    ],
  }
}

// Mirrors the `SeoFields` type shared by Project/Developer/Neighborhood in
// src/types/index.ts.
export const seoFields: Field = {
  name: 'seo',
  type: 'group',
  label: 'Search engine & sharing',
  admin: { description: 'What Google and social apps show for this page. Everything is optional — blank fields fall back to the page name and text.' },
  fields: [
    // Live preview (UI-only, stores nothing) — components/payload/SeoPreview.tsx.
    { name: 'seoPreview', type: 'ui', admin: { components: { Field: '@/components/payload/SeoPreview#SeoPreview' } } },
    { name: 'seoTitle', type: 'text', label: 'SEO title', admin: { description: 'The blue headline in Google. Aim for about 60 characters or fewer. Blank = the page name.' } },
    { name: 'seoDescription', type: 'textarea', label: 'SEO description', admin: { description: 'The grey text under it. Aim for 120–160 characters.' } },
    { name: 'ogImage', type: 'text', label: 'Share image', admin: { description: 'Picture shown when the page is shared. Image URL — or upload a file in Media and paste its URL here.' } },
    { name: 'canonicalUrl', type: 'text', label: 'Canonical URL', admin: { description: 'Only if this page should count as a copy of another address. Usually leave blank.' } },
    { name: 'noIndex', type: 'checkbox', label: 'Hide this page from search engines', defaultValue: false },
  ],
}

// The repeated slug/name/logo/description/contact_email/contact_phone shape
// used by Developers, Construction/Marketing/Sales Companies, and
// Architects. `extra` appends the one or two fields each of those adds on
// top (e.g. `website`, `services`, `portfolio_link`).
// Same "business profile" extras Developers has (website, primary location,
// established year, years in business, active/completed projects, office
// hours, social links) — reused by the other directory collections
// (Marketing/Sales Companies, Architects, Interior Designers, Construction
// Companies) so builders/agencies/designers get the same profile depth.
// Co-Developers is intentionally NOT included here — that concept (external
// credits on a joint project) is specific to Developers.
export function businessProfileExtraFields(): Field[] {
  return [
    { name: 'website', type: 'text' },
    { name: 'location', type: 'text', label: 'Primary Location', admin: { description: 'e.g. Colombo 03' } },
    { name: 'establishedYear', type: 'number', label: 'Established Year' },
    { name: 'yearsInBusiness', type: 'number', label: 'Years in Business' },
    { name: 'activeProjects', type: 'number', label: 'Active Projects' },
    { name: 'completedProjects', type: 'number', label: 'Completed Projects' },
    {
      name: 'officeHours',
      type: 'array',
      label: 'Office Hours',
      fields: [
        { name: 'day', type: 'select', required: true, options: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] },
        { name: 'open', type: 'checkbox', label: 'Open', defaultValue: false },
        { name: 'from', type: 'text', admin: { condition: (_, siblingData) => Boolean(siblingData?.open) } },
        { name: 'to', type: 'text', admin: { condition: (_, siblingData) => Boolean(siblingData?.open) } },
      ],
    },
    {
      name: 'awards',
      type: 'array',
      label: 'Awards',
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'issuer', type: 'text' },
        { name: 'year', type: 'text' },
        { name: 'description', type: 'textarea' },
        { name: 'imageUrl', type: 'text', label: 'Image URL', admin: { description: 'Image URL — or upload a file in Media and paste its URL here.' } },
        { name: 'url', type: 'text', label: 'Learn More Link', admin: { description: 'Optional — link to the award announcement/press release.' } },
      ],
    },
    {
      name: 'pressMentions',
      type: 'array',
      label: 'Press Mentions',
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'source', type: 'text', required: true },
        { name: 'url', type: 'text' },
        { name: 'date', type: 'text' },
      ],
    },
    socialLinksField,
  ]
}

export function companyProfileFields(extra: Field[] = []): Field[] {
  return [
    { name: 'slug', type: 'text', required: true, unique: true, index: true },
    { name: 'name', type: 'text', required: true, admin: { components: { Cell: '@/components/payload/ListingCells#CompanyNameCell' } } },
    { name: 'logo', type: 'text', admin: { description: 'Logo image URL — or upload a file in Media and paste its URL here.' } },
    { name: 'description', type: 'textarea' },
    { name: 'contact_email', type: 'email', label: 'Contact Email', admin: { components: { Cell: '@/components/payload/ListingCells#ContactCell' } } },
    { name: 'contact_phone', type: 'text', label: 'Contact Phone' },
    ...extra,
    // List-only column: profile-completeness bar (nothing is stored or drawn on the edit form).
    { name: 'profile_completeness', type: 'ui', label: 'Profile', admin: { components: { Field: '@/components/payload/ListingCells#LandCompletenessField', Cell: '@/components/payload/ListingCells#CompanyCompletenessCell' } } },
  ]
}

// Same {date, note} shape reused for Project's pricing/availability/status/
// completion-date history logs.
export function historyLogField(name: string, label: string): Field {
  return {
    name,
    type: 'array',
    label,
    fields: [
      { name: 'date', type: 'date' },
      { name: 'note', type: 'text' },
    ],
  }
}

// The company directories (Architects, Construction / Marketing / Sales companies, Interior designers) have one long flat
// form. This groups the SAME fields into unnamed (display-only) tabs — Profile / Company / Team & account — under a header.
// Every field keeps its name and path; nothing in the database, the Supabase sync or the hooks changes.
const COMPANY_TAB_FIELDS: Record<string, string[]> = {
  Company: ['establishedYear', 'yearsInBusiness', 'activeProjects', 'completedProjects', 'officeHours', 'socialLinks', 'social_links', 'awards', 'pressMentions'],
  'Team & account': ['user', 'team_members'],
}

export function groupCompanyFields(fields: Field[]): Field[] {
  const named = (field: Field) => ('name' in field && typeof field.name === 'string' ? field.name : '')
  const profile: Field[] = []
  const buckets: Record<string, Field[]> = Object.fromEntries(Object.keys(COMPANY_TAB_FIELDS).map((label) => [label, []]))
  for (const field of fields) {
    const label = Object.keys(COMPANY_TAB_FIELDS).find((tab) => COMPANY_TAB_FIELDS[tab].includes(named(field)))
    ;(label ? buckets[label] : profile).push(field)
  }
  const tabs = [activityTab, { label: 'Profile', fields: profile }, ...Object.keys(buckets).map((label) => ({ label, fields: buckets[label] }))].filter((tab) => tab.fields.length > 0)
  return [
    { name: 'company_header', type: 'ui', admin: { components: { Field: '@/components/payload/CompanyHeader#CompanyHeader' } } },
    { type: 'tabs', tabs },
  ]
}


// Construction/Marketing/Sales Companies and Architects are all "admin-
// entered only" directories sharing the CompanyProfile shape, differing
// only in slug and one trailing field (services vs. portfolio_link).
export function directoryCollection(
  slug: string,
  extraFields: Field[],
  afterChangeHooks: CollectionAfterChangeHook[] = [],
  afterDeleteHooks: CollectionAfterDeleteHook[] = [],
): CollectionConfig {
  return {
    slug,
    admin: { useAsTitle: 'name', group: 'Companies & Professionals', defaultColumns: ['name', 'contact_email', 'profile_completeness'], hidden: hiddenUnlessAdmin, components: { beforeListTable: ['@/components/payload/CompanyListSummary#CompanyListSummary'] } },
    access: {
      read: publicRead,
      create: adminOnly,
      update: adminOnly,
      delete: adminOnly,
    },
    hooks: { afterChange: [...afterChangeHooks, logCompanyChanges(slug)], afterDelete: afterDeleteHooks },
    fields: groupCompanyFields(companyProfileFields(extraFields)),
  }
}

// Backend-only list of the source links the owner has shared for a listing / company (developer site, brochure PDFs, videos,
// map pins, third-party pages). Admin-only tab; never read by the public site and not mirrored to Supabase (owner, 2026-10-12:
// "save all the links in the CMS for each project ... in the backend, not the front end").
export const referenceLinksTab: Tab = {
  label: 'Links',
  admin: { condition: (_data, _siblingData, { user }) => (user as { role?: string } | null)?.role === 'admin' },
  fields: [
    {
      name: 'referenceLinks',
      type: 'array',
      label: 'Links the owner shared',
      access: { read: ({ req }) => (req.user as { role?: string } | null)?.role === 'admin', update: ({ req }) => (req.user as { role?: string } | null)?.role === 'admin' },
      admin: { description: "Internal only. Where this listing's information came from: developer site, brochure PDF, video, map pin, third-party page." },
      fields: [
        { name: 'label', type: 'text', required: true, admin: { description: 'What it is, e.g. "Brochure PDF", "Developer site", "Google Maps pin".' } },
        { name: 'url', type: 'text', required: true },
        { name: 'note', type: 'text', admin: { description: 'Optional: date shared, what to check there.' } },
      ],
    },
  ],
}

// "Activity" tab on a project or land (owner, 2026-10-15: "also do that for projects"): a timeline of what happened to this listing
// (created, published, edited, enquiries, finished tasks), read from the developer-activity log and the listing's own records.
export const activityTab: Tab = {
  label: 'Activity',
  admin: { condition: (_data, _siblingData, { user }) => (user as { role?: string } | null)?.role === 'admin' },
  fields: [{ name: 'activityTimeline', type: 'ui', admin: { components: { Field: '@/components/payload/ActivityTimeline#ActivityTimeline' } } }],
}

// Its own tab (owner, 2026-10-14): tasks ticked off in the To-do list are hidden there and listed here instead.
export const doneTasksTab: Tab = {
  label: 'Done tasks',
  admin: { condition: (_data, _siblingData, { user }) => (user as { role?: string } | null)?.role === 'admin' },
  fields: [{ name: 'doneTodos', type: 'ui', admin: { components: { Field: '@/components/payload/DoneTodos#DoneTodos' } } }],
}
