REVOKE EXECUTE ON FUNCTION public.is_school_admin(uuid) FROM anon, public;
REVOKE EXECUTE ON FUNCTION public.user_school_id(uuid) FROM anon, public;
REVOKE EXECUTE ON FUNCTION public.redeem_activation_code(text, text) FROM anon, public;
GRANT EXECUTE ON FUNCTION public.is_school_admin(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.user_school_id(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.redeem_activation_code(text, text) TO authenticated;
