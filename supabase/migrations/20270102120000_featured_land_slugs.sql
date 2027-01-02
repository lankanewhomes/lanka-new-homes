-- Bigger Featured packages (owner, 2027-01-02): Premium and Elite can promote 1 to 10 projects or lands, priced per spot.
-- The old check stopped a package at 6 spots. Lands are kept in the row's data column (data.landSlugs), so no new column.
-- The filled-spots check now counts projects and lands together. Changes no data.
alter table featured_packages drop constraint if exists featured_packages_slots_check;
alter table featured_packages add constraint featured_packages_slots_check check (slots between 1 and 50);
alter table featured_packages drop constraint if exists featured_packages_slots_filled;
alter table featured_packages add constraint featured_packages_slots_filled
  check (coalesce(array_length(project_slugs, 1), 0) + coalesce(jsonb_array_length(coalesce(data->'landSlugs', '[]'::jsonb)), 0) <= slots);
