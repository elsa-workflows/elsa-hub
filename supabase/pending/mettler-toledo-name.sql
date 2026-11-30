-- Prepared only: not applied to the connected project.
-- Submit through the database migration workflow in the separately approved live-data step.
UPDATE public.organizations
SET name = 'Mettler Toledo SWDC-CH'
WHERE id = 'a1ba8e0a-71f0-411d-8b67-a3b5cf3e52d1'::uuid
  AND name = 'Mettler Toldeo SWDC-CH';