
-- Storage bucket for assignment uploads
INSERT INTO storage.buckets (id, name, public) VALUES ('assignments', 'assignments', false);

-- Storage policies
CREATE POLICY "Users can upload assignments"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'assignments' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can view their assignments"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'assignments' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their assignments"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'assignments' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Assignments table
CREATE TABLE public.assignments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  subject TEXT,
  grade_level TEXT,
  student_name TEXT,
  input_type TEXT NOT NULL DEFAULT 'text' CHECK (input_type IN ('text', 'image', 'both')),
  text_content TEXT,
  image_urls TEXT[],
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'grading', 'completed', 'failed')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own assignments"
  ON public.assignments FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create assignments"
  ON public.assignments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own assignments"
  ON public.assignments FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own assignments"
  ON public.assignments FOR DELETE USING (auth.uid() = user_id);

-- Grading results table
CREATE TABLE public.grading_results (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  assignment_id UUID NOT NULL REFERENCES public.assignments(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  overall_score NUMERIC(5,2),
  max_score NUMERIC(5,2) DEFAULT 100,
  grade TEXT,
  summary TEXT,
  strengths TEXT[],
  weaknesses TEXT[],
  detailed_feedback TEXT,
  suggestions TEXT[],
  study_recommendations TEXT[],
  raw_response JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.grading_results ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own results"
  ON public.grading_results FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create results"
  ON public.grading_results FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Triggers
CREATE TRIGGER update_assignments_updated_at
  BEFORE UPDATE ON public.assignments
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
