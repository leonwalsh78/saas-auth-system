-- Fix workspace_members RLS recursion issue
-- Drop the problematic policy and recreate with workspace creator check

DROP POLICY IF EXISTS "Owners and admins can add members" ON public.workspace_members;

-- Recreate with workspace creator permission
CREATE POLICY "Owners and admins can add members"
  ON public.workspace_members
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.workspace_members AS wm
      WHERE wm.workspace_id = workspace_members.workspace_id
      AND wm.user_id = auth.uid()
      AND wm.role IN ('owner', 'admin')
    )
    OR EXISTS (
      SELECT 1 FROM public.workspaces
      WHERE workspaces.id = workspace_members.workspace_id
      AND workspaces.created_by = auth.uid()
    )
    OR workspace_members.user_id = auth.uid()  -- Allow users to add themselves
  );
