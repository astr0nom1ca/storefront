'use client';

import { useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import { useSupabaseClient } from '@/lib/supabase/client';

export function ProfileSync() {
  const { user, isSignedIn, isLoaded } = useUser();
  const supabase = useSupabaseClient();

  useEffect(() => {
    if (!isLoaded || !isSignedIn || !user || !supabase) return;

    const email = user.primaryEmailAddress?.emailAddress;
    if (!email) return;

    const syncProfile = async () => {
      const { error } = await supabase.from('profiles').upsert(
        {
          id: user.id,
          email,
          full_name: user.fullName || user.username || null,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      );

      if (error) {
        console.error('Failed to sync profile:', error.message);
      }
    };

    syncProfile();
  }, [isLoaded, isSignedIn, user, supabase]);

  return null;
}