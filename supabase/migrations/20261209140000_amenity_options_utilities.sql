-- New amenity options (owner 2026-12-09, UDA listings; building utilities belong in Amenities per the owner's example list).
alter type payload.enum_projects_amenities_name add value if not exists 'Centralized Gas Supply';
alter type payload.enum_projects_amenities_name add value if not exists 'Sewage Treatment Plant';
alter type payload.enum_projects_amenities_name add value if not exists 'Rainwater Harvesting';
alter type payload.enum_projects_amenities_name add value if not exists 'Uninterrupted Water Supply';
alter type payload.enum_lands_amenities_name add value if not exists 'Centralized Gas Supply';
alter type payload.enum_lands_amenities_name add value if not exists 'Sewage Treatment Plant';
alter type payload.enum_lands_amenities_name add value if not exists 'Rainwater Harvesting';
alter type payload.enum_lands_amenities_name add value if not exists 'Uninterrupted Water Supply';
