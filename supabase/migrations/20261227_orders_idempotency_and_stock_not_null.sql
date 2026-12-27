UPDATE public.product_variants
SET stock = 0
WHERE stock IS NULL;

ALTER TABLE public.product_variants
  ALTER COLUMN stock SET NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS uq_orders_idempotency_key
  ON public.orders (idempotency_key)
  WHERE idempotency_key IS NOT NULL;
