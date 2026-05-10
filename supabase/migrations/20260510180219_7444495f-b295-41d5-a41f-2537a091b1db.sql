
-- 1. classes table
CREATE TABLE public.classes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  name TEXT NOT NULL,
  subject TEXT,
  grade_level TEXT,
  description TEXT,
  color TEXT DEFAULT '#64748B',
  archived_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own classes"
  ON public.classes FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create classes"
  ON public.classes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own classes"
  ON public.classes FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own classes"
  ON public.classes FOR DELETE USING (auth.uid() = user_id);

CREATE INDEX idx_classes_user ON public.classes(user_id) WHERE archived_at IS NULL;

CREATE TRIGGER update_classes_updated_at
  BEFORE UPDATE ON public.classes
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 2. assignments.class_id
ALTER TABLE public.assignments
  ADD COLUMN class_id UUID REFERENCES public.classes(id) ON DELETE SET NULL;
CREATE INDEX idx_assignments_class ON public.assignments(class_id);

-- 3. quick_assessments table
CREATE TABLE public.quick_assessments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  class_id UUID REFERENCES public.classes(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  subject TEXT,
  max_score NUMERIC NOT NULL DEFAULT 100,
  pass_mark NUMERIC NOT NULL DEFAULT 50,
  ai_summary JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.quick_assessments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own quick assessments"
  ON public.quick_assessments FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create quick assessments"
  ON public.quick_assessments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own quick assessments"
  ON public.quick_assessments FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own quick assessments"
  ON public.quick_assessments FOR DELETE USING (auth.uid() = user_id);

CREATE INDEX idx_quick_assessments_user ON public.quick_assessments(user_id);
CREATE INDEX idx_quick_assessments_class ON public.quick_assessments(class_id);

CREATE TRIGGER update_quick_assessments_updated_at
  BEFORE UPDATE ON public.quick_assessments
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 4. profiles columns
ALTER TABLE public.profiles
  ADD COLUMN pro_upsell_choice TEXT,
  ADD COLUMN pro_upsell_seen_at TIMESTAMP WITH TIME ZONE;
