import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { Pedometer } from 'expo-sensors';
import { supabase } from '../lib/supabase';
import { dayKey } from '../utils/helpers';

export function usePedometer(userId) {
  const [status, setStatus] = useState('Checking sensor...');
  const [base, setBase] = useState(0);
  const [live, setLive] = useState(0);
  const timer = useRef(null);
  const steps = base + live;

  useEffect(() => {
    let sub;
    (async () => {
      if (!(await Pedometer.isAvailableAsync())) return setStatus('Step counter not available');
      const perm = await Pedometer.requestPermissionsAsync();
      if (!perm.granted) return setStatus('Permission denied');
      setStatus('Live from your phone sensor');

      let b = 0;
      if (Platform.OS === 'ios') {
        const start = new Date();
        start.setHours(0, 0, 0, 0);
        b = (await Pedometer.getStepCountAsync(start, new Date())).steps;
      } else {
        const { data } = await supabase.from('daily_steps').select('steps').eq('day', dayKey(new Date())).maybeSingle();
        b = data?.steps ?? 0;
      }
      setBase(b);
      sub = Pedometer.watchStepCount((r) => setLive(r.steps));
    })();
    return () => sub?.remove();
  }, []);

  useEffect(() => {
    if (!steps) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      supabase.from('daily_steps').upsert({ user_id: userId, day: dayKey(new Date()), steps });
    }, 5000);
    return () => clearTimeout(timer.current);
  }, [steps]);

  return { steps, status };
}
