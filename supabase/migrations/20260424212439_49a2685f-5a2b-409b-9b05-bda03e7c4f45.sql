CREATE TABLE public.demo_bookings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  institution TEXT,
  notes TEXT,
  slot_date DATE NOT NULL,
  slot_time TIME NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (slot_date, slot_time)
);

ALTER TABLE public.demo_bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can create a booking"
  ON public.demo_bookings
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can view booked slot times"
  ON public.demo_bookings
  FOR SELECT
  USING (true);

CREATE POLICY "Service role can manage bookings"
  ON public.demo_bookings
  FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

CREATE INDEX idx_demo_bookings_slot ON public.demo_bookings (slot_date, slot_time);