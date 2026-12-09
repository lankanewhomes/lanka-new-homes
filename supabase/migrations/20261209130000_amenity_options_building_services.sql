-- New amenity options (owner, 2026-12-09, Harbour View Residencies amenities from PropertyGuide): waste disposal, elevators, hot water, power backup, fire detection.
-- Payload stores each select as a Postgres enum, one per collection that uses amenitiesField.
alter type payload.enum_projects_amenities_name add value if not exists 'Waste Disposal';
alter type payload.enum_projects_amenities_name add value if not exists 'Elevators';
alter type payload.enum_projects_amenities_name add value if not exists 'Hot Water System';
alter type payload.enum_projects_amenities_name add value if not exists 'Power Backup';
alter type payload.enum_projects_amenities_name add value if not exists 'Fire Detection & Safety';
alter type payload.enum_lands_amenities_name add value if not exists 'Waste Disposal';
alter type payload.enum_lands_amenities_name add value if not exists 'Elevators';
alter type payload.enum_lands_amenities_name add value if not exists 'Hot Water System';
alter type payload.enum_lands_amenities_name add value if not exists 'Power Backup';
alter type payload.enum_lands_amenities_name add value if not exists 'Fire Detection & Safety';
