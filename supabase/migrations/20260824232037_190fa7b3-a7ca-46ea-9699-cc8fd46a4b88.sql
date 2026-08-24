CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TYPE public.app_role AS ENUM ('admin', 'user');

CREATE TABLE public.user_roles (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role public.app_role NOT NULL,
    UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated users can read roles" ON public.user_roles FOR SELECT TO authenticated USING (true);

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
    SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role);
$$;

CREATE TABLE public.profiles (
    id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name text,
    email text NOT NULL,
    phone text,
    avatar_url text,
    is_suspended boolean DEFAULT false,
    is_verified boolean DEFAULT false,
    two_fa_enabled boolean DEFAULT false,
    referral_code text NOT NULL UNIQUE DEFAULT upper(substring(md5(random()::text), 1, 8)),
    referred_by text,
    wallet_address text,
    created_at timestamptz DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read own profile" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE POLICY "Admin full access on profiles" ON public.profiles FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
    INSERT INTO public.profiles (id, email, full_name) VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email));
    IF NEW.email = 'admin@vietai.app' THEN
        INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'admin');
    END IF;
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'user') ON CONFLICT DO NOTHING;
    RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE TABLE public.wallets (
    user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    balance numeric DEFAULT 0,
    total_profit numeric DEFAULT 0,
    total_deposit numeric DEFAULT 0,
    total_withdrawal numeric DEFAULT 0,
    bonus numeric DEFAULT 0,
    updated_at timestamptz DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.wallets TO authenticated;
GRANT ALL ON public.wallets TO service_role;
ALTER TABLE public.wallets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read own wallet" ON public.wallets FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Admin full access on wallets" ON public.wallets FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE TABLE public.transactions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    type text NOT NULL CHECK (type IN ('deposit','withdrawal','bonus','trade','adjustment','transfer','loan','fee')),
    amount numeric NOT NULL DEFAULT 0,
    status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
    note text,
    metadata jsonb,
    created_at timestamptz DEFAULT now()
);
GRANT SELECT, INSERT ON public.transactions TO authenticated;
GRANT UPDATE ON public.transactions TO authenticated;
GRANT ALL ON public.transactions TO service_role;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read own transactions" ON public.transactions FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can insert transactions" ON public.transactions FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admin full access on transactions" ON public.transactions FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE TABLE public.trades (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    asset text NOT NULL,
    side text NOT NULL CHECK (side IN ('buy','sell')),
    amount numeric NOT NULL,
    leverage numeric DEFAULT 1,
    expiration integer,
    entry_price numeric,
    exit_price numeric,
    pnl numeric,
    status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','win','loss')),
    created_at timestamptz DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.trades TO authenticated;
GRANT ALL ON public.trades TO service_role;
ALTER TABLE public.trades ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own trades" ON public.trades FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admin full access on trades" ON public.trades FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE TABLE public.bots (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    description text,
    roi_percent numeric DEFAULT 0,
    duration_days integer DEFAULT 30,
    risk text NOT NULL CHECK (risk IN ('low','medium','high')),
    min_investment numeric DEFAULT 0,
    active boolean DEFAULT true,
    user_count integer DEFAULT 0,
    created_at timestamptz DEFAULT now()
);
GRANT SELECT ON public.bots TO authenticated;
GRANT ALL ON public.bots TO service_role;
ALTER TABLE public.bots ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated users can read bots" ON public.bots FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin full access on bots" ON public.bots FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE TABLE public.bot_activations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    bot_id uuid REFERENCES public.bots(id) ON DELETE CASCADE NOT NULL,
    invested numeric NOT NULL DEFAULT 0,
    current_earnings numeric DEFAULT 0,
    active boolean DEFAULT true,
    activated_at timestamptz DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.bot_activations TO authenticated;
GRANT ALL ON public.bot_activations TO service_role;
ALTER TABLE public.bot_activations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own bot activations" ON public.bot_activations FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admin full access on bot activations" ON public.bot_activations FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE TABLE public.signals (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    monthly_price numeric DEFAULT 0,
    success_rate numeric DEFAULT 0,
    features text[] DEFAULT '{}',
    active boolean DEFAULT true,
    created_at timestamptz DEFAULT now()
);
GRANT SELECT ON public.signals TO authenticated;
GRANT ALL ON public.signals TO service_role;
ALTER TABLE public.signals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated users can read signals" ON public.signals FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin full access on signals" ON public.signals FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE TABLE public.signal_subscriptions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    signal_id uuid REFERENCES public.signals(id) ON DELETE CASCADE NOT NULL,
    active boolean DEFAULT true,
    started_at timestamptz DEFAULT now(),
    ends_at timestamptz
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.signal_subscriptions TO authenticated;
GRANT ALL ON public.signal_subscriptions TO service_role;
ALTER TABLE public.signal_subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own subscriptions" ON public.signal_subscriptions FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admin full access on subscriptions" ON public.signal_subscriptions FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE TABLE public.traders (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    strategy text,
    roi_percent numeric DEFAULT 0,
    pnl numeric DEFAULT 0,
    win_rate numeric DEFAULT 0,
    avatar_url text,
    active boolean DEFAULT true,
    months_active integer DEFAULT 0,
    followers integer DEFAULT 0,
    created_at timestamptz DEFAULT now()
);
GRANT SELECT ON public.traders TO authenticated;
GRANT ALL ON public.traders TO service_role;
ALTER TABLE public.traders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated users can read traders" ON public.traders FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin full access on traders" ON public.traders FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE TABLE public.copy_positions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    trader_id uuid REFERENCES public.traders(id) ON DELETE CASCADE NOT NULL,
    invested numeric NOT NULL DEFAULT 0,
    current_value numeric DEFAULT 0,
    pnl numeric DEFAULT 0,
    active boolean DEFAULT true,
    started_at timestamptz DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.copy_positions TO authenticated;
GRANT ALL ON public.copy_positions TO service_role;
ALTER TABLE public.copy_positions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own copy positions" ON public.copy_positions FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admin full access on copy positions" ON public.copy_positions FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE TABLE public.notifications (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
    title text NOT NULL,
    body text,
    read boolean DEFAULT false,
    created_at timestamptz DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.notifications TO authenticated;
GRANT ALL ON public.notifications TO service_role;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read own notifications" ON public.notifications FOR SELECT TO authenticated USING (auth.uid() = user_id OR user_id IS NULL);
CREATE POLICY "Users can update own notifications" ON public.notifications FOR UPDATE TO authenticated USING (auth.uid() = user_id OR user_id IS NULL) WITH CHECK (auth.uid() = user_id OR user_id IS NULL);
CREATE POLICY "Admin full access on notifications" ON public.notifications FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE TABLE public.referrals (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    referrer_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    referred_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    commission_earned numeric DEFAULT 0,
    created_at timestamptz DEFAULT now()
);
GRANT SELECT, INSERT ON public.referrals TO authenticated;
GRANT ALL ON public.referrals TO service_role;
ALTER TABLE public.referrals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read own referrals" ON public.referrals FOR SELECT TO authenticated USING (auth.uid() = referrer_id OR auth.uid() = referred_id);
CREATE POLICY "Admin full access on referrals" ON public.referrals FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE TABLE public.reviews (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    user_name text NOT NULL,
    rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment text NOT NULL,
    generated boolean DEFAULT false,
    published boolean DEFAULT true,
    created_at timestamptz DEFAULT now()
);
GRANT SELECT ON public.reviews TO authenticated;
GRANT ALL ON public.reviews TO service_role;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated users can read published reviews" ON public.reviews FOR SELECT TO authenticated USING (published = true);
CREATE POLICY "Admin full access on reviews" ON public.reviews FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));
GRANT SELECT ON public.reviews TO anon;
CREATE POLICY "Anonymous users can read published reviews" ON public.reviews FOR SELECT TO anon USING (published = true);

CREATE TABLE public.site_settings (
    key text PRIMARY KEY,
    value jsonb NOT NULL,
    updated_at timestamptz DEFAULT now()
);
GRANT SELECT ON public.site_settings TO authenticated;
GRANT SELECT ON public.site_settings TO anon;
GRANT ALL ON public.site_settings TO service_role;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Everyone can read site settings" ON public.site_settings FOR SELECT TO authenticated USING (true);
CREATE POLICY "Anonymous can read site settings" ON public.site_settings FOR SELECT TO anon USING (true);
CREATE POLICY "Admin full access on site settings" ON public.site_settings FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE TABLE public.mining_plans (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    hashrate_ths numeric DEFAULT 0,
    daily_reward_usd numeric DEFAULT 0,
    price numeric DEFAULT 0,
    duration_days integer DEFAULT 365,
    active boolean DEFAULT true,
    user_count integer DEFAULT 0,
    created_at timestamptz DEFAULT now()
);
GRANT SELECT ON public.mining_plans TO authenticated;
GRANT ALL ON public.mining_plans TO service_role;
ALTER TABLE public.mining_plans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated users can read mining plans" ON public.mining_plans FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin full access on mining plans" ON public.mining_plans FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE TABLE public.mining_purchases (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    plan_id uuid REFERENCES public.mining_plans(id) ON DELETE CASCADE NOT NULL,
    amount numeric NOT NULL,
    daily_reward_usd numeric DEFAULT 0,
    active boolean DEFAULT true,
    purchased_at timestamptz DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.mining_purchases TO authenticated;
GRANT ALL ON public.mining_purchases TO service_role;
ALTER TABLE public.mining_purchases ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own mining purchases" ON public.mining_purchases FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admin full access on mining purchases" ON public.mining_purchases FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE TABLE public.gold_machines (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    description text,
    daily_earnings_usd numeric DEFAULT 0,
    price numeric DEFAULT 0,
    active boolean DEFAULT true,
    user_count integer DEFAULT 0,
    created_at timestamptz DEFAULT now()
);
GRANT SELECT ON public.gold_machines TO authenticated;
GRANT ALL ON public.gold_machines TO service_role;
ALTER TABLE public.gold_machines ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated users can read gold machines" ON public.gold_machines FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin full access on gold machines" ON public.gold_machines FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE TABLE public.gold_purchases (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    machine_id uuid REFERENCES public.gold_machines(id) ON DELETE CASCADE NOT NULL,
    amount numeric NOT NULL,
    daily_earnings_usd numeric DEFAULT 0,
    active boolean DEFAULT true,
    purchased_at timestamptz DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.gold_purchases TO authenticated;
GRANT ALL ON public.gold_purchases TO service_role;
ALTER TABLE public.gold_purchases ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own gold purchases" ON public.gold_purchases FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admin full access on gold purchases" ON public.gold_purchases FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE TABLE public.investment_plans (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    min_amount numeric DEFAULT 0,
    max_amount numeric DEFAULT 0,
    roi_percent numeric DEFAULT 0,
    duration_days integer DEFAULT 30,
    active boolean DEFAULT true,
    created_at timestamptz DEFAULT now()
);
GRANT SELECT ON public.investment_plans TO authenticated;
GRANT ALL ON public.investment_plans TO service_role;
ALTER TABLE public.investment_plans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated users can read investment plans" ON public.investment_plans FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin full access on investment plans" ON public.investment_plans FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE TABLE public.investments (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    plan_id uuid REFERENCES public.investment_plans(id) ON DELETE CASCADE NOT NULL,
    amount numeric NOT NULL,
    roi_percent numeric DEFAULT 0,
    status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','matured','closed')),
    created_at timestamptz DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.investments TO authenticated;
GRANT ALL ON public.investments TO service_role;
ALTER TABLE public.investments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own investments" ON public.investments FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admin full access on investments" ON public.investments FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE TABLE public.spin_prizes (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    label text NOT NULL,
    kind text NOT NULL CHECK (kind IN ('cash','bonus','item','nothing')),
    value numeric DEFAULT 0,
    weight integer DEFAULT 10,
    active boolean DEFAULT true,
    created_at timestamptz DEFAULT now()
);
GRANT SELECT ON public.spin_prizes TO authenticated;
GRANT ALL ON public.spin_prizes TO service_role;
ALTER TABLE public.spin_prizes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated users can read spin prizes" ON public.spin_prizes FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin full access on spin prizes" ON public.spin_prizes FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE TABLE public.spin_wins (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    prize_label text NOT NULL,
    kind text NOT NULL,
    value numeric DEFAULT 0,
    claimed boolean DEFAULT false,
    created_at timestamptz DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.spin_wins TO authenticated;
GRANT ALL ON public.spin_wins TO service_role;
ALTER TABLE public.spin_wins ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own spin wins" ON public.spin_wins FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admin full access on spin wins" ON public.spin_wins FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE TABLE public.loans (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    amount numeric NOT NULL,
    days integer NOT NULL,
    fee_amount numeric DEFAULT 0,
    interest_amount numeric DEFAULT 0,
    repay_amount numeric DEFAULT 0,
    status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','active','repaid','declined')),
    created_at timestamptz DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.loans TO authenticated;
GRANT ALL ON public.loans TO service_role;
ALTER TABLE public.loans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own loans" ON public.loans FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admin full access on loans" ON public.loans FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE TABLE public.kyc_submissions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    first_name text,
    middle_name text,
    last_name text,
    email text,
    phone text,
    address text,
    id_front_url text,
    id_back_url text,
    selfie_url text,
    status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','verified','declined','none')),
    submitted_at timestamptz DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.kyc_submissions TO authenticated;
GRANT ALL ON public.kyc_submissions TO service_role;
ALTER TABLE public.kyc_submissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own kyc submissions" ON public.kyc_submissions FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admin full access on kyc submissions" ON public.kyc_submissions FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE TABLE public.crypto_wallets (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    coin text NOT NULL,
    label text,
    address text NOT NULL,
    created_at timestamptz DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.crypto_wallets TO authenticated;
GRANT ALL ON public.crypto_wallets TO service_role;
ALTER TABLE public.crypto_wallets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own crypto wallets" ON public.crypto_wallets FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admin full access on crypto wallets" ON public.crypto_wallets FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE TABLE public.deposit_addresses (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    coin text NOT NULL,
    network text,
    address text NOT NULL,
    label text,
    active boolean DEFAULT true,
    created_at timestamptz DEFAULT now()
);
GRANT SELECT ON public.deposit_addresses TO authenticated;
GRANT SELECT ON public.deposit_addresses TO anon;
GRANT ALL ON public.deposit_addresses TO service_role;
ALTER TABLE public.deposit_addresses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read active deposit addresses" ON public.deposit_addresses FOR SELECT TO authenticated USING (active = true);
CREATE POLICY "Anonymous users can read active deposit addresses" ON public.deposit_addresses FOR SELECT TO anon USING (active = true);
CREATE POLICY "Admin full access on deposit addresses" ON public.deposit_addresses FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

INSERT INTO public.site_settings (key, value) VALUES
('transfer_fee', '{"percent": 0, "min": 5, "max": 100}'),
('loan_fee', '{"percent": 2, "flat": 10, "dailyRate": 0.05}'),
('theme', '"light"')
ON CONFLICT (key) DO NOTHING;

INSERT INTO public.bots (name, description, roi_percent, duration_days, risk, min_investment, active) VALUES
('Conservative AI', 'Low-risk strategy with stable returns.', 12, 30, 'low', 250, true),
('Balanced AI', 'Balanced risk/reward approach.', 24, 30, 'medium', 500, true),
('Aggressive AI', 'High-frequency aggressive trades.', 45, 30, 'high', 1000, true),
('Alpha Builder', 'Long-term alpha generation.', 30, 60, 'medium', 750, true),
('Market Maker', 'Arbitrage and spread strategy.', 18, 30, 'low', 300, true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.signals (name, monthly_price, success_rate, features, active) VALUES
('Free Signals', 0, 58, ARRAY['Entry price', 'Stop loss'], true),
('Pro Scalping', 49, 72, ARRAY['Entry price', 'Target 1-3', 'Stop loss', 'Risk level'], true),
('Swing Master', 99, 79, ARRAY['Entry price', 'Target 1-5', 'Stop loss', 'Risk level', 'Weekly recap'], true),
('AI Alpha', 199, 86, ARRAY['Entry price', 'Target 1-5', 'Stop loss', 'AI confidence', 'Discord alerts', 'Daily recap'], true),
('Diamond Signals', 299, 91, ARRAY['Entry price', 'Target 1-5', 'Stop loss', 'AI confidence', 'Priority alerts', '1-on-1 support', 'Portfolio review'], true),
('Institutional', 499, 94, ARRAY['All features', 'White-glove support', 'Custom strategies'], true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.traders (name, strategy, roi_percent, pnl, win_rate, months_active, active) VALUES
('Alex Chen', 'Breakout momentum', 38, 124000, 68, 14, true),
('Maria Lopez', 'Range scalping', 22, 89000, 72, 22, true),
('James Okafor', 'Trend following', 45, 210000, 65, 30, true),
('Sarah Kim', 'AI-assisted swing', 31, 156000, 70, 18, true),
('David Park', 'Arbitrage', 15, 67000, 78, 12, true),
('Emily Tan', 'News-driven', 28, 112000, 66, 20, true),
('Raj Patel', 'Mean reversion', 19, 94000, 74, 26, true),
('Lisa Wong', 'Macro momentum', 35, 178000, 69, 28, true),
('Tom Harris', 'Volatility expansion', 41, 203000, 64, 16, true),
('Nina Brown', 'Order flow', 26, 134000, 71, 24, true),
('Omar Farooq', 'Divergence', 33, 145000, 67, 19, true),
('Chen Wei', 'Multi-timeframe', 29, 128000, 73, 21, true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.mining_plans (name, hashrate_ths, daily_reward_usd, price, duration_days, active) VALUES
('Cloud Starter', 5, 0.45, 250, 365, true),
('Cloud Pro', 25, 2.10, 1200, 365, true),
('Cloud Enterprise', 100, 8.50, 4500, 365, true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.gold_machines (name, description, daily_earnings_usd, price, active) VALUES
('Gold Mini', 'Compact gold mining unit.', 1.20, 150, true),
('Gold Standard', 'Standard gold mining unit.', 3.50, 500, true),
('Gold Titan', 'Industrial gold mining unit.', 8.00, 1200, true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.investment_plans (name, min_amount, max_amount, roi_percent, duration_days, active) VALUES
('Starter Plan', 100, 1000, 8, 30, true),
('Growth Plan', 1000, 10000, 15, 60, true),
('Premium Plan', 10000, 100000, 25, 90, true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.spin_prizes (label, kind, value, weight, active) VALUES
('$5 Bonus', 'bonus', 5, 15, true),
('$10 Cash', 'cash', 10, 8, true),
('$25 Bonus', 'bonus', 25, 4, true),
('Free Signals Week', 'item', 0, 5, true),
('Try Again', 'nothing', 0, 20, true),
('Gold Mining Day', 'item', 0, 3, true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.deposit_addresses (coin, network, address, label, active) VALUES
('BTC', 'Bitcoin', 'bc1qvietaiwalletgen000000000000000000000', 'Bitcoin deposit', true),
('ETH', 'ERC20', '0xVIETAI0000000000000000000000000000000000', 'Ethereum deposit', true),
('USDT', 'TRC20', 'TVietAI0000000000000000000000000000000000', 'Tether TRC20', true),
('BNB', 'BEP20', 'bnbvietai00000000000000000000000000000000', 'BNB Smart Chain', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.reviews (user_name, rating, comment, generated, published) VALUES
('Joshua Kennedy', 5, 'VIET AI changed how I trade. The AI bots are consistent and the dashboard is clean.', true, true),
('Maria Gonzalez', 4, 'Great signals and copy trading. Withdrawals take a day to approve but are reliable.', true, true),
('David Chen', 5, 'Best trading platform I have used. The mining feature is a nice bonus.', true, true),
('Aisha Mohammed', 5, 'Customer support helped me verify my account in minutes. Highly recommended.', true, true),
('James Wilson', 4, 'Solid returns and transparent fees. Would love more signal plans.', true, true)
ON CONFLICT (id) DO NOTHING;
