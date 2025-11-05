-- Check what columns exist in exam_marks table
SELECT
    column_name,
    data_type,
    is_nullable
FROM
    information_schema.columns
WHERE
    table_name = 'exam_marks'
ORDER BY
    ordinal_position;
