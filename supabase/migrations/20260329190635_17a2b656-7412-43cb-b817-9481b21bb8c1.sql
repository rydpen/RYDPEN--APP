-- Drop and recreate read_email_batch with correct return type and search_path
DROP FUNCTION IF EXISTS public.read_email_batch(text, integer, integer);

CREATE FUNCTION public.read_email_batch(queue_name text, vt integer, batch_size integer)
RETURNS TABLE(message jsonb, msg_id bigint, read_ct integer)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY SELECT r.message, r.msg_id, r.read_ct FROM pgmq.read(queue_name, vt, batch_size) r;
EXCEPTION WHEN undefined_table THEN
  PERFORM pgmq.create(queue_name);
  RETURN;
END;
$$;

-- Add missing UPDATE policy on assignments storage bucket
CREATE POLICY "Users can update their assignments"
ON storage.objects FOR UPDATE
USING (bucket_id = 'assignments' AND (auth.uid())::text = (storage.foldername(name))[1])
WITH CHECK (bucket_id = 'assignments' AND (auth.uid())::text = (storage.foldername(name))[1]);