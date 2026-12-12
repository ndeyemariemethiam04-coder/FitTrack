import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';

const Ctx = createContext(null);
export const useProfile = () => useContext(Ctx);

export function ProfileProvider({ children }) {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);

  const reload = useCallback(async () => {
    if (!user) return setProfile(null);
    const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single();
    setProfile(data);
  }, [user?.id]);

  useEffect(() => { reload(); }, [reload]);

  const updateProfile = async (patch) => {
    setProfile((p) => ({ ...p, ...patch }));
    const { error } = await supabase.from('profiles').update(patch).eq('id', user.id);
    if (error) reload();
    return { error };
  };

  return <Ctx.Provider value={{ profile, reload, updateProfile }}>{children}</Ctx.Provider>;
}
