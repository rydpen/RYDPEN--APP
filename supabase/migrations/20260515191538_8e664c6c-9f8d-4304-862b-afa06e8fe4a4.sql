-- =========================================
-- AI memories
-- =========================================
CREATE TABLE public.ai_memories (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  kind text NOT NULL CHECK (kind IN ('fact','preference','task','grading_pattern')),
  content text NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  importance smallint NOT NULL DEFAULT 3 CHECK (importance BETWEEN 1 AND 5),
  last_used_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_ai_memories_user_kind ON public.ai_memories(user_id, kind);
CREATE INDEX idx_ai_memories_user_recent ON public.ai_memories(user_id, created_at DESC);

ALTER TABLE public.ai_memories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own memories" ON public.ai_memories FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own memories" ON public.ai_memories FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own memories" ON public.ai_memories FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users delete own memories" ON public.ai_memories FOR DELETE USING (auth.uid() = user_id);

CREATE TRIGGER update_ai_memories_updated_at
BEFORE UPDATE ON public.ai_memories
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =========================================
-- Schools + activation codes
-- =========================================
CREATE TABLE public.schools (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.schools ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.school_activation_codes (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  code text NOT NULL UNIQUE,
  email text,
  created_by uuid NOT NULL,
  used_by uuid,
  used_at timestamptz,
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '30 days'),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','used','revoked')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_activation_codes_school ON public.school_activation_codes(school_id);
CREATE INDEX idx_activation_codes_code ON public.school_activation_codes(code);

ALTER TABLE public.school_activation_codes ENABLE ROW LEVEL SECURITY;

-- Add school_id + admin flag to profiles
ALTER TABLE public.profiles
  ADD COLUMN school_id uuid,
  ADD COLUMN is_school_admin boolean NOT NULL DEFAULT false;

-- Bootstrap: anyone with role='admin' is also a school admin
UPDATE public.profiles SET is_school_admin = true WHERE role = 'admin';

-- Helper function (SECURITY DEFINER) — avoids recursive RLS on profiles
CREATE OR REPLACE FUNCTION public.is_school_admin(_user_id uuid)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT COALESCE((SELECT is_school_admin FROM public.profiles WHERE user_id = _user_id), false);
$$;

CREATE OR REPLACE FUNCTION public.user_school_id(_user_id uuid)
RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT school_id FROM public.profiles WHERE user_id = _user_id;
$$;

-- Schools policies
CREATE POLICY "School members view their school" ON public.schools
  FOR SELECT USING (id = public.user_school_id(auth.uid()) OR created_by = auth.uid());
CREATE POLICY "Admins create schools" ON public.schools
  FOR INSERT WITH CHECK (auth.uid() = created_by AND public.is_school_admin(auth.uid()));
CREATE POLICY "Admins update own school" ON public.schools
  FOR UPDATE USING (created_by = auth.uid() AND public.is_school_admin(auth.uid()));

-- Activation codes policies
-- Admins of a school can manage codes for that school
CREATE POLICY "Admins view their codes" ON public.school_activation_codes
  FOR SELECT USING (
    public.is_school_admin(auth.uid()) AND
    school_id IN (SELECT id FROM public.schools WHERE created_by = auth.uid())
  );
CREATE POLICY "Admins create codes" ON public.school_activation_codes
  FOR INSERT WITH CHECK (
    public.is_school_admin(auth.uid()) AND
    auth.uid() = created_by AND
    school_id IN (SELECT id FROM public.schools WHERE created_by = auth.uid())
  );
CREATE POLICY "Admins update codes" ON public.school_activation_codes
  FOR UPDATE USING (
    public.is_school_admin(auth.uid()) AND
    school_id IN (SELECT id FROM public.schools WHERE created_by = auth.uid())
  );

-- Redeeming codes: a teacher needs to read+update one row at sign-up
-- (handled via SECURITY DEFINER RPC below to avoid leaking codes)

CREATE OR REPLACE FUNCTION public.redeem_activation_code(_code text, _user_email text)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  rec record;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'unauthorized';
  END IF;

  SELECT * INTO rec FROM public.school_activation_codes
   WHERE upper(code) = upper(_code)
   LIMIT 1;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'invalid');
  END IF;
  IF rec.status <> 'active' THEN
    RETURN jsonb_build_object('ok', false, 'error', 'used_or_revoked');
  END IF;
  IF rec.expires_at < now() THEN
    RETURN jsonb_build_object('ok', false, 'error', 'expired');
  END IF;
  IF rec.email IS NOT NULL AND lower(rec.email) <> lower(coalesce(_user_email,'')) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'email_mismatch');
  END IF;

  UPDATE public.school_activation_codes
     SET status = 'used', used_at = now(), used_by = auth.uid()
   WHERE id = rec.id;

  UPDATE public.profiles SET school_id = rec.school_id WHERE user_id = auth.uid();

  RETURN jsonb_build_object('ok', true, 'school_id', rec.school_id);
END;
$$;

-- Schools updated_at trigger
CREATE TRIGGER update_schools_updated_at
BEFORE UPDATE ON public.schools
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =========================================
-- grading_results: confidence + raw pass scores
-- =========================================
ALTER TABLE public.grading_results
  ADD COLUMN ai_confidence text,
  ADD COLUMN ai_pass_scores jsonb;
