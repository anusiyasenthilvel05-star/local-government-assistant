-- Converts literal \n separators in imported navigation text into real line breaks.
-- Safe to rerun; it changes only the affected guidance fields.

UPDATE services
SET
    application_instructions = replace(application_instructions, E'\\n', chr(10)),
    application_instructions_ta = replace(application_instructions_ta, E'\\n', chr(10)),
    navigation_steps = replace(navigation_steps, E'\\n', chr(10)),
    navigation_steps_ta = replace(navigation_steps_ta, E'\\n', chr(10))
WHERE id IN (
    'building-construction-building-completion-certificate',
    'building-construction-building-license',
    'building-construction-building-plan-approval',
    'building-construction-cell-tower-permission',
    'building-construction-demolition-permission',
    'building-construction-hoarding-permission'
);
