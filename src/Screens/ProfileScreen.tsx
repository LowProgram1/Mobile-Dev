import React, { useState, useEffect } from 'react';
import { View, SafeAreaView, ScrollView } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Typography } from '../Components/Common/Typography';
import { Card } from '../Components/Common/Card';
import { Input } from '../Components/Common/Input';
import { Button } from '../Components/Common/Button';
import { UseDatabase } from '../Hooks/UseDatabase';
import { useAuth } from '../Contexts/AuthContext';
import { useHeaderOptions } from '../Contexts/HeaderContext';

export function ProfileScreen() {
  const { profile, updateUser } = UseDatabase();
  const { sendPasswordResetEmail } = useAuth();
  const { setHeaderOptions } = useHeaderOptions();
  const navigation = useNavigation();

  useFocusEffect(
    React.useCallback(() => {
      setHeaderOptions({
        canGoBack: true,
        title: 'Profile',
        onGoBack: () => navigation.goBack(),
      });
    }, [setHeaderOptions, navigation])
  );
  const [displayName, setDisplayName] = useState(profile?.display_name ?? '');
  const [savingName, setSavingName] = useState(false);
  const [nameSaved, setNameSaved] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (profile?.display_name != null) setDisplayName(profile.display_name);
  }, [profile?.display_name]);

  const handleSaveName = async () => {
    if (!profile || !displayName.trim()) return;
    setSavingName(true);
    setNameSaved(false);
    updateUser(profile.id, { display_name: displayName.trim() });
    setSavingName(false);
    setNameSaved(true);
    setTimeout(() => setNameSaved(false), 2000);
  };

  const handleSendPasswordReset = async () => {
    if (!profile?.email) return;
    setPasswordMessage(null);
    setSendingReset(true);
    const result = await sendPasswordResetEmail(profile.email);
    setSendingReset(false);
    if (result.error) {
      setPasswordMessage({ type: 'error', text: result.error.message });
      return;
    }
    setPasswordMessage({ type: 'success', text: 'Check your email to set a new password.' });
    setTimeout(() => setPasswordMessage(null), 5000);
  };

  if (!profile) {
    return (
      <SafeAreaView className="flex-1 bg-[#f5f5f7]">
        <View className="px-5 pt-6 flex-1 justify-center">
          <Typography variant="body" className="text-gray-500 text-center">
            Sign in to see your profile.
          </Typography>
        </View>
      </SafeAreaView>
    );
  }

  const displayNameDirty = displayName.trim() !== (profile.display_name ?? '');

  return (
    <SafeAreaView className="flex-1 bg-[#f5f5f7]">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-5 pt-6 pb-4">
          <Typography variant="hero" className="text-gray-900" numberOfLines={2}>
            {profile.display_name}
          </Typography>
        </View>

        <View className="px-5">
          <Card className="p-5 mb-4">
            <Typography variant="label" className="text-gray-500 mb-1.5">
              Full name
            </Typography>
            <Input
              value={displayName}
              onChangeText={setDisplayName}
              placeholder="Your name"
              containerClassName="mb-2"
            />
            {displayNameDirty && (
              <Button
                title={savingName ? 'Saving…' : 'Save name'}
                onPress={handleSaveName}
                disabled={savingName}
                loading={savingName}
                variant="secondary"
                className="mb-0"
              />
            )}
            {nameSaved && (
              <Typography variant="caption" className="text-green-600 mt-2">
                Name saved.
              </Typography>
            )}

            <Typography variant="label" className="text-gray-500 mb-1.5 mt-4">
              Email
            </Typography>
            <View className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 mb-4">
              <Typography variant="body" className="text-gray-700">
                {profile.email}
              </Typography>
              <Typography variant="caption" className="text-gray-500 mt-0.5">
                Registered email cannot be changed
              </Typography>
            </View>

            <Typography variant="label" className="text-gray-500 mb-1.5">
              Currency
            </Typography>
            <View className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3">
              <Typography variant="body" className="text-gray-700">
                {profile.base_currency}
              </Typography>
            </View>
          </Card>

          <Card className="p-5">
            <Typography variant="title3" className="text-gray-900 mb-1">
              Change password
            </Typography>
            <Typography variant="caption" className="text-gray-500 mb-4">
              We’ll send a confirmation link to your email. Use it to set a new password.
            </Typography>
            {passwordMessage ? (
              <View
                className={`mb-4 p-3 rounded-lg ${passwordMessage.type === 'error' ? 'bg-red-50 border border-red-200' : 'bg-green-50 border border-green-200'}`}
              >
                <Typography
                  variant="body"
                  className={passwordMessage.type === 'error' ? 'text-red-600' : 'text-green-700'}
                >
                  {passwordMessage.text}
                </Typography>
              </View>
            ) : null}
            <Button
              title={sendingReset ? 'Sending…' : 'Send password reset email'}
              onPress={handleSendPasswordReset}
              disabled={sendingReset}
              loading={sendingReset}
            />
          </Card>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
