CREATE TABLE public.grading_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id uuid NOT NULL,
  user_id uuid NOT NULL,
  status text NOT NULL DEFAULT 'queued',
  progress text,
  result_id uuid,
  error text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_grading_jobs_assignment ON public.grading_jobs(assignment_id);
CREATE INDEX idx_grading_jobs_user ON public.grading_jobs(user_id);

ALTER TABLE public.grading_jobs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own jobs" ON public.grading_jobs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own jobs" ON public.grading_jobs FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Service role manages jobs" ON public.grading_jobs FOR ALL USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');

CREATE TRIGGER update_grading_jobs_updated_at
  BEFORE UPDATE ON public.grading_jobs
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();