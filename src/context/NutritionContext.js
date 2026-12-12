import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';
import { isToday } from '../utils/helpers';

const Ctx = createContext(null);
export const useNutrition = () => useContext(Ctx);

export function NutritionProvider({ children }) {
  const { user } = useAuth();
  const [meals, setMeals] = useState([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const since = new Date(Date.now() - 14 * 864e5).toISOString();
    const { data, error } = await supabase
      .from('meals').select('*').gte('created_at', since).order('created_at', { ascending: false });
    if (!error) setMeals(data ?? []);
    setLoading(false);
  }, [user?.id]);

  useEffect(() => { refresh(); }, [refresh]);

  const addMeal = async (m) => {
    const { data, error } = await supabase
      .from('meals').insert({ ...m, user_id: user.id }).select().single();
    if (!error) setMeals((prev) => [data, ...prev]);
    return { error };
  };

  const removeMeal = async (id) => {
    const { error } = await supabase.from('meals').delete().eq('id', id);
    if (!error) setMeals((prev) => prev.filter((m) => m.id !== id));
    return { error };
  };

  const todayMeals = useMemo(() => meals.filter((m) => isToday(m.created_at)), [meals]);
  const totals = useMemo(
    () =>
      todayMeals.reduce(
        (a, m) => ({
          cal: a.cal + Number(m.calories),
          p: a.p + Number(m.protein_g),
          c: a.c + Number(m.carbs_g),
          f: a.f + Number(m.fat_g),
        }),
        { cal: 0, p: 0, c: 0, f: 0 }
      ),
    [todayMeals]
  );

  return (
    <Ctx.Provider value={{ meals, todayMeals, totals, loading, refresh, addMeal, removeMeal }}>
      {children}
    </Ctx.Provider>
  );
}