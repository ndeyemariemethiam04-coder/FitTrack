import { useState } from 'react';
import { View, Text, Pressable, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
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

  const submit = async () => {
    setBusy(true);
    const { error, data } =
      mode === 'Log in' ? await signIn(email.trim(), password) : await signUp(email.trim(), password, name.trim());
    setBusy(false);
    if (error) return Alert.alert('Error', error.message);
    if (mode === 'Sign up' && !data.session) Alert.alert('Check your email', 'Confirm your address, then log in.');
  };

  return (
    <KeyboardAvoidingView style={s.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24 }} keyboardShouldPersistTaps="handled">
        <View style={{ alignItems: 'center', marginBottom: 32 }}>
          <View style={{ width: 84, height: 84, borderRadius: 42, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border }}>
            <Ionicons name="barbell" size={42} color={colors.accent} />
          </View>
          <Text style={[s.h1, { marginTop: 16, fontSize: 32 }]}>FitTrack</Text>
          <Text style={s.sub}>Train. Eat. Track. Repeat.</Text>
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