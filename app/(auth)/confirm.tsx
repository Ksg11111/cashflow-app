import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ActivityIndicator, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useAuthStore } from '../../src/stores/authStore';

export default function ConfirmScreen() {
  const router = useRouter();
  const { email } = useLocalSearchParams<{ email: string }>();
  const { confirmCode, login, isLoading } = useAuthStore();
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');

  async function handleConfirm() {
    if (!code.trim()) {
      Alert.alert('エラー', '確認コードを入力してください');
      return;
    }
    try {
      await confirmCode(email, code.trim());
      Alert.alert('成功', 'メール認証が完了しました。ログインしてください。');
      router.replace('/(auth)/login');
    } catch (err: any) {
      Alert.alert('エラー', err.message ?? '認証失敗');
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.inner}>
        <Text style={styles.title}>メール確認</Text>
        <Text style={styles.subtitle}>
          {email} に送信された{'\n'}確認コードを入力してください
        </Text>

        <View style={styles.form}>
          <TextInput
            style={styles.input}
            placeholder="確認コード（6桁）"
            placeholderTextColor="#999"
            value={code}
            onChangeText={setCode}
            keyboardType="number-pad"
            maxLength={6}
          />

          <TouchableOpacity
            style={[styles.button, isLoading && styles.buttonDisabled]}
            onPress={handleConfirm}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>認証する</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fffe' },
  inner: {
    flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 32,
  },
  title: { fontSize: 24, fontWeight: '700', color: '#1a3a2a', marginBottom: 12 },
  subtitle: { fontSize: 14, color: '#6b7280', textAlign: 'center', marginBottom: 40, lineHeight: 22 },
  form: { width: '100%', gap: 14 },
  input: {
    height: 52, borderWidth: 1.5, borderColor: '#d1fae5',
    borderRadius: 12, paddingHorizontal: 16, fontSize: 22,
    backgroundColor: '#fff', color: '#1a3a2a', textAlign: 'center', letterSpacing: 8,
  },
  button: {
    height: 52, backgroundColor: '#16a34a', borderRadius: 12,
    justifyContent: 'center', alignItems: 'center',
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
