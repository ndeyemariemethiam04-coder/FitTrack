import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const FALLBACK_URL = 'https://zaxpuctelibmheuztxut.supabase.co';
const FALLBACK_KEY = 'sb_publishable_r52jdZrjXR8-AN604TdvQQ_xeH--5gD';

const envUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const envKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

// ignore missing or placeholder values (e.g. "your-project")
const urlOk = envUrl && envUrl.startsWith('https://') && !/your-project/i.test(envUrl);
const keyOk = envKey && envKey.length > 20 && !/your-/i.test(envKey);

export const supabase = createClient(urlOk ? envUrl : FALLBACK_URL, keyOk ? envKey : FALLBACK_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
