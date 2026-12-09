# Amenities: owner's example list (2026-12-09)

Owner, 2026-12-09: "this is an example of amenities" and "lets be consistent throughout the website". This is the owner's model for how Amenities are grouped and named.
It is a reference list. It is NOT yet built: the current amenity vocabulary is the flat `AMENITY_NAME_OPTIONS` in `src/collections/shared-fields.ts` (a Postgres enum per collection),
so every new name here needs the enum value added (`supabase/migrations/`), an icon in `amenityIcons` (`src/components/marketplace/components.tsx`) and the type updated.
It also puts Security and Building & Utilities items under Amenities, which conflicts with the 2026-12-09 rule in `key-features-and-ownership.md` (building services in Key Features): ask the owner which wins before building.

| Group | Names |
|---|---|
| Recreation & Sports | Swimming Pool; Infinity Pool; Kids' Pool; Jacuzzi / Hot Tub; Gym / Fitness Center; Jogging Track; Walking Trail; Cycling Track; Tennis Court; Badminton Court; Squash Court; Basketball Court; Cricket Practice Net; Mini Golf; Games Room; Indoor Games |
| Wellness | Spa; Sauna; Steam Room; Yoga / Meditation Area; Prayer Room |
| Social & Leisure | Clubhouse; Party / Function Hall; Rooftop Terrace; Sky Lounge; Sun Deck; Panoramic / Sea View Deck; BBQ Area; Outdoor Dining Area; Gazebo / Pavilion; Amphitheatre; Cinema / Media Room; Library / Reading Room; Café / Restaurant; Guest Suites |
| Family & Kids | Kids' Play Area; Kids' Activity Room; Daycare / Crèche; Senior Citizens' Area |
| Outdoor & Landscaping | Landscaped Garden; Herb / Kitchen Garden; Water Features / Fountain; Private Beach Access |
| Security | 24/7 Security; CCTV Surveillance; Gated Community; Guard House; Perimeter Wall; Boom Barrier Entry; Keycard / Biometric Access; Intercom |
| Building & Utilities | Elevator / Lift; Service Elevator; Backup Generator; Solar Power; Water Storage Tank; Water Treatment Plant; Rainwater Harvesting; Sewage Treatment Plant; Garbage Disposal; Centralized Gas Supply; Centralized A/C; Smart Home System; Fire Safety System; Fire Escape; Earthquake-Resistant Structure; Wheelchair Access |
| Parking & Transport | Covered Parking; Visitor Parking; Bicycle Parking; EV Charging; Car Wash Bay; Shuttle Service |
| Services & Convenience | Lobby / Reception; Concierge Service; Housekeeping Service; Maintenance Staff; Laundry Facility; Package / Parcel Room; Storage Units; Mini Mart; Pharmacy; ATM; Salon |
| Work | Co-working Space; Business Centre; Meeting / Conference Room; High-Speed Internet |
| Pets | Pet-Friendly Area; Pet Washing Station |
| Staff | Dedicated Staff Quarters; Driver's Rest Room |
