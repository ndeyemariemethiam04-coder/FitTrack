import { useEffect, useState } from 'react';
import { View, Text, Alert, KeyboardAvoidingView, ScrollView, Keyboard, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { Btn, Field, Segmented } from '../components/ui';
import { colors, s } from '../theme';

export default function AuthScreen() {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState('Log in');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [kb, setKb] = useState(false);

  useEffect(() => {
    const show = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow', () => setKb(true));
    const hide = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide', () => setKb(false));
    return () => { show.remove(); hide.remove(); };
  }, []);

  const submit = async () => {
    Keyboard.dismiss();
    setBusy(true);
    const { error, data } =
      mode === 'Log in' ? await signIn(email.trim(), password) : await signUp(email.trim(), password, name.trim());
    setBusy(false);
    if (error) return Alert.alert('Error', error.message);
    if (mode === 'Sign up' && !data.session) Alert.alert('Check your email', 'Confirm your address, then log in.');
  };

  return (
    <KeyboardAvoidingView style={s.screen} behavior="padding">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24, paddingTop: 56, paddingBottom: 48 }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
      >
        <View style={{ alignItems: 'center', marginBottom: kb ? 12 : 32 }}>
          <View style={{ width: kb ? 52 : 84, height: kb ? 52 : 84, borderRadius: 42, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border }}>
            <Ionicons name="barbell" size={kb ? 26 : 42} color={colors.accent} />
          </View>
          <Text style={[s.h1, { marginTop: kb ? 8 : 16, fontSize: kb ? 24 : 32 }]}>FitTrack</Text>
          {!kb && <Text style={s.sub}>Train. Eat. Track. Repeat.</Text>}
        </View>

        <Segmented options={['Log in', 'Sign up']} value={mode} onChange={setMode} />
        {mode === 'Sign up' && <Field label="Name" placeholder="Your name" value={name} onChangeText={setName} />}
        <Field label="Email" placeholder="you@email.com" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
        <Field label="Password" placeholder="••••••" secureTextEntry value={password} onChangeText={setPassword} />
        <Btn title={busy ? 'Please wait...' : mode === 'Log in' ? 'Log in' : 'Create account'} onPress={submit} disabled={busy} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
