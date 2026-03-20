-- Add ULID extension and function
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create ULID function
CREATE OR REPLACE FUNCTION generate_ulid() RETURNS char(26) AS $$
DECLARE
    uuid_val uuid;
    result text;
BEGIN
    -- Generate UUID and convert to base32-like string (26 chars)
    uuid_val := gen_random_uuid();
    result := translate(replace(uuid_val::text, '-', ''), 'abcdef', 'ABCDEF');
    
    -- Take first 26 chars and ensure it's exactly 26 characters
    result := left(result, 26);
    
    -- Pad with zeros if needed
    WHILE length(result) < 26 LOOP
        result := result || '0';
    END LOOP;
    
    RETURN result::char(26);
END;
$$ LANGUAGE plpgsql;
