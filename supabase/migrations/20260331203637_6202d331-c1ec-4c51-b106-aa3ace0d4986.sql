
CREATE TABLE public.rubrics (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  subject TEXT,
  grade_level TEXT,
  criteria JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.rubrics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own rubrics" ON public.rubrics FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create rubrics" ON public.rubrics FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own rubrics" ON public.rubrics FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own rubrics" ON public.rubrics FOR DELETE USING (auth.uid() = user_id);

CREATE TRIGGER update_rubrics_updated_at BEFORE UPDATE ON public.rubrics FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
