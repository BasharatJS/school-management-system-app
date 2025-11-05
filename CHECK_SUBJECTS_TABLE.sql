-- Check what columns exist in subjects table
SELECT
    column_name,
    data_type,
    is_nullable
FROM
    information_schema.columns
WHERE
    table_name = 'subjects'
ORDER BY
    ordinal_position;
