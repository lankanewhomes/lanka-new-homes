# Key Features: owner's example list (2026-12-09)

Owner, 2026-12-09, sent right after the amenities example ([amenities-list.md](amenities-list.md)): "this is an example ... for key features".
Together the two lists draw the line: AMENITIES = shared facilities, security and building utilities (the building); KEY FEATURES = what comes with the unit itself
(rooms, kitchen, bathrooms, finishes, comfort and tech, views, location advantages, ownership and legal, per-unit parking).
Reference only, NOT built. Today a Key Features category is a Postgres enum key and each box title (`field`) is free text, so most of this can be entered
as titled boxes without new code; the category list (`KEY_FEATURE_CATEGORY_LABELS`) would need the new categories (migration + labels).
Conflicts with the current rule in `key-features-and-ownership.md` ("Never in Key Features: ... location ... shared amenities"): Location Advantages and Ownership & Legal
below are in the owner's own list, so they win once the owner confirms; and the 2026-12-09 "building services in Key Features" rule is superseded for Security and Building & Utilities (they go to Amenities).

| Category | Titles (boxes) |
|---|---|
| Layout & Space | Family Lounge; TV Lounge; Prayer Room; Gym / Hobby Room; Attic Space; Basement; Mezzanine Floor; Covered Verandah; Courtyard; Large Windows; Linen Closet; Shoe Rack Space; Garage; Separate Entrance; Ground Floor Unit; Top Floor Unit; Single-Storey / Two-Storey House |
| Kitchen | Modular Kitchen; Soft-Close Cabinets; Stainless Steel Sink; Water Purifier Provision; Refrigerator Space; Gas Line Connection; Kitchen Exhaust Fan; Back Kitchen |
| Bathrooms | Solar Hot Water; Instant Water Heater; Walk-in Shower; Glass Shower Enclosure; Wall-Hung WC; Vanity Unit with Mirror; Bidet Shower; Exhaust Fan |
| Finishes | Imported Fittings; Designer Lighting; LED Lighting; Feature Wall; Wallpaper; Textured Paint; Granite Staircase; Glass Railing; Steel Railing; Teak / Timber Doors; Fly Screen Windows; Window Grills; Sliding Doors; Curtains / Blinds Included; Wall-to-Wall Carpet |
| Comfort & Tech | Inverter A/C; Central Air Conditioning; Solar Panels (Unit); Battery Backup / UPS Provision; Separate Electricity Meter; Separate Water Meter; CCTV Provision (Unit); Alarm System; Smart Lighting; Smart Thermostat; Heat-Reflective Glass; Thermal Insulation; Rain Protection / Weatherproofing; Termite Treatment; Waterproofing |
| Views & Orientation | Pool View; Paddy Field View; River View; Ocean-Front; Beach-Front; Unobstructed View; Sunrise / Sunset View; West Facing; South Facing; Vastu Compliant |
| Location Advantages | Near Main Road; Near School; Near Hospital; Near Supermarket; Near Bus Route; Near Railway Station; Near Expressway; Near Airport; Near Beach; Near Temple / Church / Mosque / Kovil; Quiet Neighbourhood; Flood-Free Area |
| Ownership & Legal | Leasehold; Deed Ready; Survey Plan Available; COC (Certificate of Conformity); Street Line Certificate; Non-Vesting Certificate; Brand-New / Never Occupied; Resale; Investment / Rental Ready; Rental Guarantee; Developer Warranty; Easy Installments; Reservation Fee Only |
| Parking (Per Unit) | Covered Car Porch; Multiple Vehicle Parking; EV Charging Point (Private); Visitor Parking Slot |
