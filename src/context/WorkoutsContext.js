import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';

const Ctx = createContext(null);
export const useWorkouts = () => useContext(Ctx);

export function WorkoutsProvider({ children }) {
  const { user } = useAuth();
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('workouts').select('*').order('created_at', { ascending: false }).limit(200);
    if (!error) setWorkouts(data ?? []);
    setLoading(false);
  }, [user?.id]);

  useEffect(() => { refresh(); }, [refresh]);

  const addWorkout = async (w) => {
    const { data, error } = await supabase
      .from('workouts').insert({ ...w, user_id: user.id }).select().single();
    if (!error) setWorkouts((prev) => [data, ...prev]);
    return { error };
  };

  const removeWorkout = async (id) => {
    const { error } = await supabase.from('workouts').delete().eq('id', id);
    if (!error) setWorkouts((prev) => prev.filter((x) => x.id !== id));
    return { error };
  };

  return (
    <Ctx.Provider value={{ workouts, loading, refresh, addWorkout, removeWorkout }}>
      {children}
    </Ctx.Provider>
  );
}
