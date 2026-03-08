import React, { useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Modal,
  Pressable,
} from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';
import { Typography } from '../Components/Common/Typography';
import { useAuth } from '../Contexts/AuthContext';

// Light navy blue theme
const COLORS = {
  bg: '#e8eef4',
  card: '#ffffff',
  accent: '#2c5282',
  accentLight: '#4a6fa5',
  text: '#1e3a5f',
  textMuted: '#5a7a9e',
  border: '#c5d4e6',
  error: '#b85450',
};

export function LoginScreen() {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [signUpSuccess, setSignUpSuccess] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [validationModalVisible, setValidationModalVisible] = useState(false);

  const handleSubmit = async () => {
    setError('');
    setValidationModalVisible(false);
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail) {
      setError('Please enter your email');
      if (mode === 'signup') setValidationModalVisible(true);
      return;
    }
    if (!password) {
      setError('Please enter your password');
      if (mode === 'signup') setValidationModalVisible(true);
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      if (mode === 'signup') setValidationModalVisible(true);
      return;
    }
    if (mode === 'signup' && !displayName.trim()) {
      setError('Please enter your name');
      setValidationModalVisible(true);
      return;
    }
    setSignUpSuccess(false);
    setLoading(true);
    const result =
      mode === 'signin'
        ? await signIn(trimmedEmail, password)
        : await signUp(trimmedEmail, password, displayName.trim());
    setLoading(false);
    if (result.error) {
      setError(result.error.message);
      if (mode === 'signup') setValidationModalVisible(true);
      return;
    }
    if (mode === 'signup') {
      setSignUpSuccess(true);
    }
  };

  const inputBase = {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: COLORS.text,
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: COLORS.bg }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
    >
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: 'center',
          padding: 24,
          paddingTop: 48,
          paddingBottom: 48,
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={{ alignItems: 'center', marginBottom: 40 }}>
          <Typography variant="hero" style={{ color: COLORS.accent, fontWeight: '700', letterSpacing: -0.5 }}>
            CardFlow
          </Typography>
          <Typography variant="caption" style={{ color: COLORS.textMuted, marginTop: 6 }}>
            {mode === 'signin' ? 'Sign in to continue' : 'Create your account'}
          </Typography>
        </View>

        <View
          style={{
            backgroundColor: COLORS.card,
            borderRadius: 20,
            padding: 24,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.06,
            shadowRadius: 12,
            elevation: 4,
          }}
        >
          {mode === 'signup' && (
            <View style={{ marginBottom: 16 }}>
              <Typography variant="label" style={{ color: COLORS.textMuted, marginBottom: 6 }}>
                Name
              </Typography>
              <TextInput
                style={inputBase}
                placeholder="Your name"
                placeholderTextColor={COLORS.textMuted}
                value={displayName}
                onChangeText={setDisplayName}
                autoCapitalize="words"
                editable={!loading}
              />
            </View>
          )}
          <View style={{ marginBottom: 16 }}>
            <Typography variant="label" style={{ color: COLORS.textMuted, marginBottom: 6 }}>
              Email
            </Typography>
            <TextInput
              style={inputBase}
              placeholder="you@example.com"
              placeholderTextColor={COLORS.textMuted}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!loading}
            />
          </View>
          <View style={{ marginBottom: 20 }}>
            <Typography variant="label" style={{ color: COLORS.textMuted, marginBottom: 6 }}>
              Password
            </Typography>
            <View style={{ position: 'relative' }}>
              <TextInput
                style={{ ...inputBase, paddingRight: 48 }}
                placeholder="••••••••"
                placeholderTextColor={COLORS.textMuted}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!passwordVisible}
                editable={!loading}
              />
              <TouchableOpacity
                onPress={() => setPasswordVisible((v) => !v)}
                style={{
                  position: 'absolute',
                  right: 12,
                  top: 0,
                  bottom: 0,
                  justifyContent: 'center',
                  padding: 4,
                }}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                {passwordVisible ? (
                  <EyeOff size={22} color={COLORS.textMuted} />
                ) : (
                  <Eye size={22} color={COLORS.textMuted} />
                )}
              </TouchableOpacity>
            </View>
          </View>
          {signUpSuccess ? (
            <View style={{ marginBottom: 12, padding: 14, borderRadius: 12, backgroundColor: '#e0edf7' }}>
              <Typography variant="body" style={{ color: COLORS.accent, textAlign: 'center' }}>
                See your email for account authentication.
              </Typography>
            </View>
          ) : null}
          {error && mode === 'signin' ? (
            <View style={{ marginBottom: 12, padding: 10, borderRadius: 8, backgroundColor: '#fce8e6' }}>
              <Typography variant="caption" style={{ color: COLORS.error }}>
                {error}
              </Typography>
            </View>
          ) : null}
          <Modal
            visible={validationModalVisible}
            transparent
            animationType="fade"
            onRequestClose={() => setValidationModalVisible(false)}
          >
            <Pressable
              style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', padding: 24 }}
              onPress={() => setValidationModalVisible(false)}
            >
              <Pressable
                style={{
                  backgroundColor: COLORS.card,
                  borderRadius: 16,
                  padding: 24,
                  alignItems: 'center',
                }}
                onPress={(e) => e.stopPropagation()}
              >
                <Typography variant="body" style={{ color: COLORS.error, textAlign: 'center', marginBottom: 20 }}>
                  {error}
                </Typography>
                <TouchableOpacity
                  onPress={() => setValidationModalVisible(false)}
                  style={{
                    backgroundColor: COLORS.accent,
                    paddingVertical: 12,
                    paddingHorizontal: 24,
                    borderRadius: 12,
                    minWidth: 100,
                    alignItems: 'center',
                  }}
                >
                  <Typography variant="bodyBold" style={{ color: '#fff' }}>
                    OK
                  </Typography>
                </TouchableOpacity>
              </Pressable>
            </Pressable>
          </Modal>
          <TouchableOpacity
            onPress={handleSubmit}
            disabled={loading}
            style={{
              backgroundColor: COLORS.accent,
              borderRadius: 12,
              paddingVertical: 16,
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: 52,
            }}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Typography variant="bodyBold" style={{ color: '#fff' }}>
                {mode === 'signin' ? 'Sign in' : 'Create account'}
              </Typography>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              setMode(mode === 'signin' ? 'signup' : 'signin');
              setError('');
              setSignUpSuccess(false);
              setValidationModalVisible(false);
            }}
            disabled={loading}
            style={{ marginTop: 20, alignItems: 'center', paddingVertical: 8 }}
            activeOpacity={0.7}
          >
            <Typography variant="body" style={{ color: COLORS.accent }}>
              {mode === 'signin'
                ? "Don't have an account? Sign up"
                : 'Already have an account? Sign in'}
            </Typography>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
