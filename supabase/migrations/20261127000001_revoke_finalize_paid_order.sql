-- ============================================================================
-- CORRECTIVE MIGRATION: REVOKE EXECUTE ON finalize_paid_order FROM authenticated
-- ============================================================================

REVOKE EXECUTE ON FUNCTION public.finalize_paid_order(TEXT, TEXT, TEXT) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.finalize_paid_order(TEXT, TEXT, TEXT) FROM anon;
REVOKE EXECUTE ON FUNCTION public.finalize_paid_order(TEXT, TEXT, TEXT) FROM authenticated;

-- Grant execute exclusively to service_role (used by trusted Edge Functions)
GRANT EXECUTE ON FUNCTION public.finalize_paid_order(TEXT, TEXT, TEXT) TO service_role;
