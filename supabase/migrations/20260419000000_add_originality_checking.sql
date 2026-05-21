-- Add originality checking columns to grading_results table
ALTER TABLE public.grading_results
ADD COLUMN ai_likelihood NUMERIC(5,2),
ADD COLUMN ai_confidence TEXT CHECK (ai_confidence IN ('low', 'medium', 'high')),
ADD COLUMN ai_reasons TEXT[],
ADD COLUMN ai_verdict TEXT CHECK (ai_verdict IN ('likely_human', 'mixed', 'likely_ai', 'highly_likely_ai')),
ADD COLUMN ai_pass_scores JSONB,
ADD COLUMN plagiarism_score NUMERIC(5,2),
ADD COLUMN plagiarism_matches JSONB,
ADD COLUMN originality_checked_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN originality_note TEXT;

-- Create index for better query performance on originality columns
CREATE INDEX idx_grading_results_ai_likelihood ON public.grading_results(ai_likelihood);
CREATE INDEX idx_grading_results_ai_verdict ON public.grading_results(ai_verdict);
CREATE INDEX idx_grading_results_plagiarism_score ON public.grading_results(plagiarism_score);
CREATE INDEX idx_grading_results_originality_checked_at ON public.grading_results(originality_checked_at);

-- Create submission_shingles table for plagiarism detection
CREATE TABLE public.submission_shingles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  assignment_id UUID NOT NULL UNIQUE REFERENCES public.assignments(id) ON DELETE CASCADE,
  shingles TEXT[] NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.submission_shingles ENABLE ROW LEVEL SECURITY;

-- RLS Policies for submission_shingles
CREATE POLICY "Service role can manage shingles"
  ON public.submission_shingles FOR ALL
  USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');

-- Index on assignment_id for efficient plagiarism lookups
CREATE INDEX idx_submission_shingles_assignment_id ON public.submission_shingles(assignment_id);

-- Trigger to update the updated_at timestamp
CREATE TRIGGER update_submission_shingles_updated_at
  BEFORE UPDATE ON public.submission_shingles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
