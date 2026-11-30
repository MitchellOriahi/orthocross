BEGIN;
-- Ports Lovable's drizzle migrations 0020-0027 to our backend. Changes from the
-- originals: DROP ... IF EXISTS guards so the file can be re-run, and the phone/
-- username friend search is revoked from anon (it was left executable by PUBLIC).

-- ===== drizzle 0020_tighten_leaderboard_icon_and_storage_reads =====
-- Saint icon overrides: signed-in readers only
DROP POLICY IF EXISTS "Anyone can read saint icon overrides" ON public.saint_icon_overrides;
REVOKE SELECT ON public.saint_icon_overrides FROM anon;
DROP POLICY IF EXISTS "Signed-in users can read saint icon overrides" ON public.saint_icon_overrides;
CREATE POLICY "Signed-in users can read saint icon overrides"
  ON public.saint_icon_overrides FOR SELECT TO authenticated
  USING (auth.uid() IS NOT NULL);

-- Monthly leaderboard: direct reads limited to self, friends and group co-members
CREATE OR REPLACE FUNCTION public.can_view_leaderboard_entry(_viewer uuid, _owner uuid)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT _viewer IS NOT NULL AND (
    _viewer = _owner
    OR EXISTS (SELECT 1 FROM public.friends f
                WHERE (f.user_id = _viewer AND f.friend_id = _owner)
                   OR (f.friend_id = _viewer AND f.user_id = _owner))
    OR EXISTS (SELECT 1 FROM public.group_members me
                 JOIN public.group_members them ON them.group_id = me.group_id
                WHERE me.user_id = _viewer AND them.user_id = _owner)
  );
$$;

DROP POLICY IF EXISTS "Authenticated users can view global leaderboard" ON public.monthly_leaderboard;
DROP POLICY IF EXISTS "Users can view own, friends and group leaderboard rows" ON public.monthly_leaderboard;
CREATE POLICY "Users can view own, friends and group leaderboard rows"
  ON public.monthly_leaderboard FOR SELECT TO authenticated
  USING (public.can_view_leaderboard_entry(auth.uid(), user_id));

-- Global standings (points only, capped)
CREATE OR REPLACE FUNCTION public.get_monthly_leaderboard(p_month text, p_limit integer DEFAULT 15)
RETURNS TABLE(user_id uuid, total_points integer)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  RETURN QUERY
    SELECT ml.user_id, ml.total_points
      FROM public.monthly_leaderboard ml
     WHERE ml.month_date = p_month
     ORDER BY ml.total_points DESC, ml.user_id ASC
     LIMIT LEAST(GREATEST(COALESCE(p_limit, 15), 1), 50);
END;
$$;

-- Caller's own rank (number of people ahead)
CREATE OR REPLACE FUNCTION public.get_my_leaderboard_rank(p_month text)
RETURNS TABLE(total_points integer, ahead integer)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public
AS $$
DECLARE v_points integer;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  SELECT ml.total_points INTO v_points FROM public.monthly_leaderboard ml
   WHERE ml.month_date = p_month AND ml.user_id = auth.uid();
  IF v_points IS NULL THEN RETURN; END IF;
  RETURN QUERY SELECT v_points,
    (SELECT count(*)::int FROM public.monthly_leaderboard ml
      WHERE ml.month_date = p_month AND ml.total_points > v_points);
END;
$$;

-- Group standings for groups the caller may view
CREATE OR REPLACE FUNCTION public.get_group_member_points(p_group_id uuid, p_month text)
RETURNS TABLE(user_id uuid, total_points integer)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.groups g
                  WHERE g.id = p_group_id
                    AND (g.is_public OR public.is_group_member(g.id, auth.uid()) OR g.created_by = auth.uid())) THEN
    RETURN;
  END IF;
  RETURN QUERY
    SELECT ml.user_id, ml.total_points
      FROM public.monthly_leaderboard ml
      JOIN public.group_members gm ON gm.user_id = ml.user_id AND gm.group_id = p_group_id
     WHERE ml.month_date = p_month;
END;
$$;

REVOKE ALL ON FUNCTION public.can_view_leaderboard_entry(uuid, uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.get_monthly_leaderboard(text, integer) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.get_my_leaderboard_rank(text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.get_group_member_points(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_view_leaderboard_entry(uuid, uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.get_monthly_leaderboard(text, integer) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.get_my_leaderboard_rank(text) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.get_group_member_points(uuid, text) TO authenticated, service_role;

-- Group avatars: only members of the group can read stored files
DROP POLICY IF EXISTS "Group avatars are publicly readable" ON storage.objects;
DROP POLICY IF EXISTS "Group members can read group avatars" ON storage.objects;
CREATE POLICY "Group members can read group avatars"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'group-avatars'
         AND public.is_group_member(((storage.foldername(name))[1])::uuid, auth.uid()));

-- Bible audio: unused; no direct client reads
DROP POLICY IF EXISTS "Signed-in users can read bible audio" ON storage.objects;

-- ===== drizzle 0021_restrict_saint_icon_override_reads =====
DROP POLICY IF EXISTS "Signed-in users can read saint icon overrides" ON public.saint_icon_overrides;
DROP POLICY IF EXISTS "Anyone can read saint icon overrides" ON public.saint_icon_overrides;
REVOKE SELECT ON public.saint_icon_overrides FROM anon;

DROP POLICY IF EXISTS "Admins read saint icon overrides" ON public.saint_icon_overrides;
CREATE POLICY "Admins read saint icon overrides"
  ON public.saint_icon_overrides FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE FUNCTION public.get_saint_icon_overrides()
RETURNS TABLE(
  saint_id text,
  image_url text,
  image_source text,
  image_license text,
  image_attribution text,
  focus_x numeric,
  focus_y numeric,
  zoom numeric
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT o.saint_id, o.image_url, o.image_source, o.image_license, o.image_attribution, o.focus_x, o.focus_y, o.zoom
  FROM public.saint_icon_overrides o
  WHERE auth.uid() IS NOT NULL
$$;

REVOKE ALL ON FUNCTION public.get_saint_icon_overrides() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_saint_icon_overrides() TO authenticated;

-- ===== drizzle 0022_accept_group_invitation =====
CREATE OR REPLACE FUNCTION public.accept_group_invitation(p_invitation_id uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_group_id uuid;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  SELECT gi.group_id INTO v_group_id
  FROM public.group_invitations gi
  WHERE gi.id = p_invitation_id
    AND gi.invitee_id = auth.uid()
    AND gi.status IN ('pending', 'accepted')
  FOR UPDATE;

  IF v_group_id IS NULL THEN
    RAISE EXCEPTION 'Invitation not found';
  END IF;

  INSERT INTO public.group_members (group_id, user_id, role)
  VALUES (v_group_id, auth.uid(), 'member')
  ON CONFLICT (group_id, user_id) DO NOTHING;

  UPDATE public.group_invitations
  SET status = 'accepted', updated_at = now()
  WHERE id = p_invitation_id;

  UPDATE public.group_invitation_notifications
  SET read = true
  WHERE invitation_id = p_invitation_id AND user_id = auth.uid();

  RETURN v_group_id;
END;
$$;

REVOKE ALL ON FUNCTION public.accept_group_invitation(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.accept_group_invitation(uuid) TO authenticated;

-- ===== drizzle 0023_friend_request_search_profile =====
CREATE OR REPLACE FUNCTION public.search_user_profile_for_friend_request(search_term text)
RETURNS TABLE(id uuid, username text, display_name text, profile_picture_url text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  found_user_id uuid;
BEGIN
  SELECT p.id INTO found_user_id
  FROM public.profiles p
  WHERE p.username ILIKE search_term
  LIMIT 1;

  IF found_user_id IS NULL THEN
    SELECT p.id INTO found_user_id
    FROM public.profiles p
    WHERE p.display_name ILIKE search_term
    LIMIT 1;
  END IF;

  IF found_user_id IS NULL THEN
    SELECT upn.user_id INTO found_user_id
    FROM public.user_phone_numbers upn
    WHERE upn.phone_number = search_term
    LIMIT 1;
  END IF;

  IF found_user_id IS NULL THEN
    RETURN;
  END IF;

  RETURN QUERY
  SELECT p.id, p.username, p.display_name, p.profile_picture_url
  FROM public.profiles p
  WHERE p.id = found_user_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.search_user_profile_for_friend_request(text) TO authenticated;
REVOKE ALL ON FUNCTION public.search_user_profile_for_friend_request(text) FROM PUBLIC, anon;

-- ===== drizzle 0024_allow_invitee_group_member_insert =====
CREATE OR REPLACE FUNCTION public.has_active_group_invitation(_group_id uuid, _user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.group_invitations gi
    WHERE gi.group_id = _group_id
      AND gi.invitee_id = _user_id
      AND gi.status IN ('pending', 'accepted')
  );
$$;

REVOKE ALL ON FUNCTION public.has_active_group_invitation(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_active_group_invitation(uuid, uuid) TO authenticated, service_role;

DROP POLICY IF EXISTS "Group owners/admins can add members" ON public.group_members;
DROP POLICY IF EXISTS "Group owners/admins can add members" ON public.group_members;
CREATE POLICY "Group owners/admins can add members"
ON public.group_members
FOR INSERT
TO authenticated
WITH CHECK (
  (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1
      FROM public.groups g
      WHERE g.id = group_members.group_id
        AND g.created_by = auth.uid()
    )
  )
  OR public.is_group_admin(group_members.group_id, auth.uid())
  OR (
    auth.uid() = user_id
    AND role = 'member'
    AND public.has_active_group_invitation(group_members.group_id, auth.uid())
  )
);

CREATE OR REPLACE FUNCTION public.guard_group_invitation_update()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.group_id IS DISTINCT FROM OLD.group_id
     OR NEW.inviter_id IS DISTINCT FROM OLD.inviter_id
     OR NEW.invitee_id IS DISTINCT FROM OLD.invitee_id THEN
    RAISE EXCEPTION 'Cannot change invitation target or participants';
  END IF;

  IF OLD.status <> 'pending' AND NEW.status IS DISTINCT FROM OLD.status THEN
    RAISE EXCEPTION 'Invitation has already been handled';
  END IF;

  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS guard_group_invitation_update ON public.group_invitations;
CREATE TRIGGER guard_group_invitation_update
BEFORE UPDATE ON public.group_invitations
FOR EACH ROW
EXECUTE FUNCTION public.guard_group_invitation_update();

CREATE OR REPLACE FUNCTION public.cleanup_group_invitation_on_member_remove()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public.group_invitations
  WHERE group_id = OLD.group_id
    AND invitee_id = OLD.user_id;
  RETURN OLD;
END;
$$;

DROP TRIGGER IF EXISTS cleanup_group_invitation_on_member_remove ON public.group_members;
CREATE TRIGGER cleanup_group_invitation_on_member_remove
AFTER DELETE ON public.group_members
FOR EACH ROW
EXECUTE FUNCTION public.cleanup_group_invitation_on_member_remove();

-- ===== drizzle 0025_lock_group_invitation_triggers =====
REVOKE ALL ON FUNCTION public.cleanup_group_invitation_on_member_remove() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.guard_group_invitation_update() FROM PUBLIC, anon, authenticated;

-- ===== drizzle 0026_fix_friend_requests_visibility_and_actions =====
-- Ensure table grants are present for authenticated users and service_role
GRANT SELECT, INSERT, UPDATE, DELETE ON public.friend_requests TO authenticated;
GRANT ALL ON public.friend_requests TO service_role;
GRANT SELECT, UPDATE ON public.friend_request_notifications TO authenticated;
GRANT ALL ON public.friend_request_notifications TO service_role;
GRANT SELECT, DELETE ON public.friends TO authenticated;
GRANT ALL ON public.friends TO service_role;

-- Allow receivers to decline (delete) friend requests sent to them
DROP POLICY IF EXISTS "Users can delete received friend requests" ON public.friend_requests;
DROP POLICY IF EXISTS "Users can delete received friend requests" ON public.friend_requests;
CREATE POLICY "Users can delete received friend requests"
ON public.friend_requests
FOR DELETE
TO authenticated
USING ((select auth.uid()) = receiver_id);

-- Make received request profile lookup resilient to missing usernames/profile rows
CREATE OR REPLACE FUNCTION public.get_received_request_profiles()
RETURNS TABLE (
  request_id uuid,
  sender_id uuid,
  username text,
  profile_picture_url text,
  created_at timestamp with time zone
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT
    fr.id AS request_id,
    fr.sender_id,
    COALESCE(NULLIF(trim(p.username), ''), NULLIF(trim(p.display_name), ''), 'User') AS username,
    p.profile_picture_url,
    fr.created_at
  FROM public.friend_requests fr
  LEFT JOIN public.profiles p ON p.id = fr.sender_id
  WHERE fr.receiver_id = auth.uid()
    AND fr.status = 'pending'
  ORDER BY fr.created_at DESC;
END;
$$;

-- Make sent request profile lookup resilient to missing usernames/profile rows
CREATE OR REPLACE FUNCTION public.get_friend_request_profiles(request_ids uuid[])
RETURNS TABLE (
  request_id uuid,
  receiver_id uuid,
  username text,
  profile_picture_url text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT
    fr.id AS request_id,
    fr.receiver_id,
    COALESCE(NULLIF(trim(p.username), ''), NULLIF(trim(p.display_name), ''), 'User') AS username,
    p.profile_picture_url
  FROM public.friend_requests fr
  LEFT JOIN public.profiles p ON p.id = fr.receiver_id
  WHERE fr.id = ANY(request_ids)
    AND fr.sender_id = auth.uid();
END;
$$;

-- Make accepting a friend request idempotent if the friendship already exists
CREATE OR REPLACE FUNCTION public.accept_friend_request(request_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_sender_id uuid;
  v_receiver_id uuid;
BEGIN
  SELECT sender_id, receiver_id INTO v_sender_id, v_receiver_id
  FROM public.friend_requests
  WHERE id = request_id AND receiver_id = auth.uid();

  IF v_sender_id IS NULL THEN
    RAISE EXCEPTION 'Request not found or unauthorized';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.friends f
    WHERE (f.user_id = v_sender_id AND f.friend_id = v_receiver_id)
       OR (f.user_id = v_receiver_id AND f.friend_id = v_sender_id)
  ) THEN
    INSERT INTO public.friends (user_id, friend_id)
    VALUES (v_sender_id, v_receiver_id)
    ON CONFLICT (user_id, friend_id) DO NOTHING;
  END IF;

  DELETE FROM public.friend_requests WHERE id = request_id;
END;
$$;

-- Explicit execute grants for authenticated users and service_role
REVOKE ALL ON FUNCTION public.get_received_request_profiles() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_received_request_profiles() TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.get_friend_request_profiles(uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_friend_request_profiles(uuid[]) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.accept_friend_request(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.accept_friend_request(uuid) TO authenticated, service_role;

-- Ensure realtime emits friend_request_notifications changes
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public'
      AND tablename = 'friend_request_notifications'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.friend_request_notifications;
  END IF;
END $$;

-- ===== drizzle 0027_restrict_group_deletion_to_creator =====
DROP POLICY IF EXISTS "Group owners can delete groups" ON public.groups;
DROP POLICY IF EXISTS "Group creators can delete groups" ON public.groups;
CREATE POLICY "Group creators can delete groups" ON public.groups FOR DELETE TO authenticated USING (created_by = (SELECT auth.uid()));
CREATE OR REPLACE FUNCTION public.preserve_group_creator()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.created_by IS DISTINCT FROM OLD.created_by THEN
    RAISE EXCEPTION 'The original group creator cannot be changed' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.preserve_group_creator() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS preserve_group_creator ON public.groups;
CREATE TRIGGER preserve_group_creator BEFORE UPDATE OF created_by ON public.groups FOR EACH ROW EXECUTE FUNCTION public.preserve_group_creator();
COMMIT;
