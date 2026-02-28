-- ============================================
-- AUDIT LOGGING TRIGGER
-- ============================================

-- Function to capture IP and user agent
CREATE OR REPLACE FUNCTION capture_request_info()
RETURNS TRIGGER AS $$
BEGIN
  -- These would be set by the application layer
  -- For now, we'll leave them null
  NEW.ip_address := NULL;
  NEW.user_agent := NULL;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to capture request info
CREATE TRIGGER audit_log_capture_info
  BEFORE INSERT ON public.audit_log
  FOR EACH ROW EXECUTE FUNCTION capture_request_info();

-- ============================================
-- SUBSCRIPTION STATUS HELPERS
-- ============================================

-- Function to check if user has active subscription
CREATE OR REPLACE FUNCTION has_active_subscription(p_user_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
  v_has_subscription BOOLEAN;
BEGIN
  SELECT EXISTS (
    SELECT 1 FROM public.subscriptions
    WHERE user_id = p_user_id
    AND status IN ('trialing', 'active')
    AND (current_period_end IS NULL OR current_period_end > NOW())
  ) INTO v_has_subscription;
  
  RETURN v_has_subscription;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- WORKSPACE DOMAIN HELPERS
-- ============================================

-- Function to claim workspace domain
CREATE OR REPLACE FUNCTION claim_workspace_domain(
  p_workspace_id UUID,
  p_domain TEXT,
  p_user_id UUID
)
RETURNS BOOLEAN AS $$
DECLARE
  v_is_owner BOOLEAN;
BEGIN
  -- Check if user is owner of workspace
  SELECT EXISTS (
    SELECT 1 FROM public.workspace_members
    WHERE workspace_id = p_workspace_id
    AND user_id = p_user_id
    AND role = 'owner'
  ) INTO v_is_owner;
  
  IF NOT v_is_owner THEN
    RETURN FALSE;
  END IF;
  
  -- Check if domain is already claimed by another workspace
  IF EXISTS (
    SELECT 1 FROM public.workspaces
    WHERE domain = p_domain
    AND domain_verified = TRUE
    AND id != p_workspace_id
  ) THEN
    RETURN FALSE;
  END IF;
  
  -- Generate verification token and update workspace
  UPDATE public.workspaces
  SET 
    domain = p_domain,
    domain_verification_token = encode(gen_random_bytes(16), 'hex'),
    domain_verified = FALSE
  WHERE id = p_workspace_id;
  
  RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to verify workspace domain
CREATE OR REPLACE FUNCTION verify_workspace_domain(
  p_workspace_id UUID,
  p_token TEXT
)
RETURNS BOOLEAN AS $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM public.workspaces
    WHERE id = p_workspace_id
    AND domain_verification_token = p_token
  ) THEN
    UPDATE public.workspaces
    SET domain_verified = TRUE
    WHERE id = p_workspace_id;
    
    RETURN TRUE;
  END IF;
  
  RETURN FALSE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
