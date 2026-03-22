import {
  View, Text, StyleSheet, TouchableOpacity, Alert,
} from 'react-native';
import { useAuthStore } from '../../src/stores/authStore';

export default function SettingsScreen() {
  const { email, logout } = useAuthStore();

  function handleLogout() {
    Alert.alert('ログアウト', 'ログアウトしますか？', [
      { text: 'キャンセル', style: 'cancel' },
      { text: 'ログアウト', style: 'destructive', onPress: logout },
    ]);
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>設定</Text>
      </View>

      <View style={styles.content}>
        {/* アカウント情報 */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>アカウント</Text>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>メールアドレス</Text>
            <Text style={styles.rowValue}>{email ?? '—'}</Text>
          </View>
        </View>

        {/* 通知設定 */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>通知</Text>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>残高更新リマインド</Text>
            <Text style={styles.rowValue}>ON</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>引き落とし3日前通知</Text>
            <Text style={styles.rowValue}>ON</Text>
          </View>
        </View>

        {/* ログアウト */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>ログアウト</Text>
        </TouchableOpacity>

        <Text style={styles.version}>Version 1.0.0</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fffe' },
  header: {
    paddingTop: 56, paddingBottom: 12, paddingHorizontal: 20,
    backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e5e7eb',
  },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#1a3a2a' },
  content: { padding: 20 },

  section: { marginBottom: 24 },
  sectionLabel: {
    fontSize: 12, fontWeight: '700', color: '#9ca3af',
    textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8,
  },
  row: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: '#fff', borderRadius: 12, padding: 14, marginBottom: 6,
    borderWidth: 1, borderColor: '#e5e7eb',
  },
  rowLabel: { fontSize: 15, color: '#374151', fontWeight: '500' },
  rowValue: { fontSize: 14, color: '#9ca3af' },

  logoutBtn: {
    backgroundColor: '#fef2f2', borderRadius: 12, padding: 16,
    alignItems: 'center', borderWidth: 1, borderColor: '#fecaca',
  },
  logoutText: { color: '#dc2626', fontWeight: '700', fontSize: 15 },
  version: { textAlign: 'center', color: '#d1d5db', fontSize: 12, marginTop: 24 },
});
