
ALTER TABLE public.grading_results
  ADD COLUMN IF NOT EXISTS ai_likelihood numeric,
  ADD COLUMN IF NOT EXISTS ai_reasons text[],
  ADD COLUMN IF NOT EXISTS plagiarism_score numeric,
  ADD COLUMN IF NOT EXISTS plagiarism_matches jsonb,
  ADD COLUMN IF NOT EXISTS originality_checked_at timestamptz,
  ADD COLUMN IF NOT EXISTS originality_note text;

-- Allow updates to grading_results (needed for re-check / async originality write)
DROP POLICY IF EXISTS "Users can update their own results" ON public.grading_results;
CREATE POLICY "Users can update their own results"
ON public.grading_results
FOR UPDATE
USING (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS public.submission_shingles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  assignment_id uuid NOT NULL,
  shingle_hash bigint NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_shingles_user_hash
  ON public.submission_shingles (user_id, shingle_hash);
CREATE INDEX IF NOT EXISTS idx_shingles_assignment
  ON public.submission_shingles (assignment_id);

ALTER TABLE public.submission_shingles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own shingles"
ON public.submission_shingles
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own shingles"
ON public.submission_shingles
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own shingles"
ON public.submission_shingles
FOR DELETE
USING (auth.uid() = user_id);
