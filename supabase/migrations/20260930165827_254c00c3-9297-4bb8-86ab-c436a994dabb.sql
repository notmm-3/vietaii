CREATE POLICY "Signed-in users can post their own reviews" ON public.reviews FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id AND published = true AND generated = false);
GRANT SELECT ON public.reviews TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.reviews TO authenticated;
GRANT ALL ON public.reviews TO service_role;