-- New floor plan fact "Study room" (owner 2026-12-10: "if it has a study room add it to facts section"): Payload selectWithOther('studyRoom') on projects.floorPlans.
-- Same shape as maids_room / utility_area: an enum column and a free-text "_other" column. Idempotent, additive only.
do $$ begin
  create type payload.enum_projects_floor_plans_study_room as enum ('Yes', 'No');
exception when duplicate_object then null; end $$;
alter table payload.projects_floor_plans add column if not exists study_room payload.enum_projects_floor_plans_study_room;
alter table payload.projects_floor_plans add column if not exists studyroom_other varchar;
