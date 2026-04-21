CREATE TABLE public.student_notes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  student_name TEXT NOT NULL,
  note TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.student_notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own student notes"
  ON public.student_notes FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own student notes"
  ON public.student_notes FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own student notes"
  ON public.student_notes FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own student notes"
  ON public.student_notes FOR DELETE
  USING (auth.uid() = user_id);

CREATE INDEX idx_student_notes_user_student ON public.student_notes (user_id, student_name);

CREATE TRIGGER update_student_notes_updated_at
  BEFORE UPDATE ON public.student_notes
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();