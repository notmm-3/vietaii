ALTER TABLE public.transactions DROP CONSTRAINT transactions_type_check;
ALTER TABLE public.transactions ADD CONSTRAINT transactions_type_check
  CHECK (type = ANY (ARRAY['deposit','withdrawal','bonus','trade','adjustment','transfer','loan','fee','profit','refund','commission']::text[]));