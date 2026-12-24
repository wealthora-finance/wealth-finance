CREATE OR REPLACE FUNCTION public.pause_new_user_registration()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = pg_catalog
AS $$
BEGIN
  RAISE EXCEPTION 'New registrations are paused while production readiness is completed.';
END;
$$;

REVOKE EXECUTE ON FUNCTION public.pause_new_user_registration() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS aa_pause_new_user_registration ON auth.users;
CREATE TRIGGER aa_pause_new_user_registration
  BEFORE INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.pause_new_user_registration();

CREATE OR REPLACE FUNCTION public.pause_new_customer_credits()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = pg_catalog
AS $$
BEGIN
  IF NEW.type IN ('deposit', 'bot_purchase', 'commission', 'checkin', 'signup_bonus') THEN
    RAISE EXCEPTION 'This operation is paused while production readiness is completed.';
  END IF;
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.pause_new_customer_credits() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS aa_pause_new_customer_credits ON public.transactions;
CREATE TRIGGER aa_pause_new_customer_credits
  BEFORE INSERT ON public.transactions
  FOR EACH ROW
  EXECUTE FUNCTION public.pause_new_customer_credits();
