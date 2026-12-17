CREATE TABLE public.annotations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  fire_id text NOT NULL,
  lat double precision NOT NULL,
  lng double precision NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  knowledge_type text NOT NULL,
  observed_at timestamptz,
  contributor_name text,
  license_accepted boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'pending',
  review_reason text,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT annotations_fire_id_length CHECK (char_length(fire_id) BETWEEN 1 AND 80),
  CONSTRAINT annotations_lat_range CHECK (lat BETWEEN -90 AND 90),
  CONSTRAINT annotations_lng_range CHECK (lng BETWEEN -180 AND 180),
  CONSTRAINT annotations_title_length CHECK (char_length(title) BETWEEN 1 AND 120),
  CONSTRAINT annotations_description_length CHECK (char_length(description) BETWEEN 1 AND 500),
  CONSTRAINT annotations_knowledge_type CHECK (knowledge_type IN ('measurement', 'lived', 'interpretation', 'speculation')),
  CONSTRAINT annotations_contributor_length CHECK (contributor_name IS NULL OR char_length(contributor_name) BETWEEN 1 AND 80),
  CONSTRAINT annotations_status CHECK (status IN ('pending', 'approved', 'rejected')),
  CONSTRAINT annotations_review_reason_length CHECK (review_reason IS NULL OR char_length(review_reason) <= 500)
);

CREATE INDEX annotations_status_fire_idx ON public.annotations (status, fire_id);
CREATE INDEX annotations_status_created_idx ON public.annotations (status, created_at);

-- Visitors read approved rows and may fill in only the contribution fields;
-- status and the review fields keep their defaults and are set by the server.
GRANT SELECT ON public.annotations TO anon, authenticated;
GRANT INSERT (fire_id, lat, lng, title, description, knowledge_type, observed_at, contributor_name, license_accepted)
  ON public.annotations TO anon, authenticated;
GRANT ALL ON public.annotations TO service_role;

ALTER TABLE public.annotations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read approved annotations"
  ON public.annotations FOR SELECT TO anon, authenticated
  USING (status = 'approved');

CREATE POLICY "Anyone can submit a pending annotation"
  ON public.annotations FOR INSERT TO anon, authenticated
  WITH CHECK (
    status = 'pending'
    AND license_accepted = true
    AND review_reason IS NULL
    AND reviewed_at IS NULL
  );