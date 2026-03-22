import { useState, useMemo } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import dayjs from 'dayjs';

// DashboardStore のバランスをここから取得（実装後は useDashboardStore で取得）
const MOCK_CURRENT_BALANCE = 320000;
const MOCK_TOTAL_DEBITS    = 184000;

export default function UpdateBalanceModal() {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [balance, setBalance] = useState(String(MOCK_CURRENT_BALANCE));
  const [note, setNote] = useState('');

  const availableMoney = useMemo(() => {
    const b = Number(balance.replace(/,/g, ''));
    return isNaN(b) ? null : b - MOCK_TOTAL_DEBITS;
  }, [balance]);

  function formatBalance(text: string) {
    const digits = text.replace(/[^0-9]/g, '');
    setBalance(digits);
  }

  async function handleSave() {
    const numBalance = Number(balance);
    if (isNaN(numBalance) || numBalance < 0) {
      Alert.alert('エラー', '正しい金額を入力してください');
      return;
    }
    setIsSaving(true);
    try {
      // TODO: API POST /balance
      console.log({ balance: numBalance, note, date: dayjs().format('YYYY-MM-DD') });
      Alert.alert('更新しました', '口座残高を更新しました', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch {
      Alert.alert('エラー', '保存に失敗しました');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>

      {/* プレビューカード */}
      <View style={styles.previewCard}>
        <Text style={styles.previewLabel}>今使えるお金（プレビュー）</Text>
        <Text style={[styles.previewAmount, availableMoney !== null && availableMoney < 0 && styles.previewAmountNegative]}>
          {availableMoney !== null
            ? `¥${availableMoney.toLocaleString()}`
            : '---'}
        </Text>
        <Text style={styles.previewHint}>残高 − 今月の支払合計 ¥{MOCK_TOTAL_DEBITS.toLocaleString()}</Text>
      </View>

      {/* 残高入力 */}
      <View style={styles.field}>
        <Text style={styles.label}>現在の口座残高 *</Text>
        <View style={styles.amountRow}>
          <Text style={styles.yen}>¥</Text>
          <TextInput
            style={styles.amountInput}
            value={balance}
            onChangeText={formatBalance}
            keyboardType="number-pad"
            placeholder="0"
            placeholderTextColor="#9ca3af"
          />
        </View>
      </View>

      {/* 日付（表示のみ） */}
      <View style={styles.field}>
        <Text style={styles.label}>記録日</Text>
        <Text style={styles.dateText}>{dayjs().format('YYYY年M月D日（ddd）')}</Text>
      </View>

      {/* メモ */}
      <View style={styles.field}>
        <Text style={styles.label}>メモ（任意）</Text>
        <TextInput
          style={[styles.input, styles.textarea]}
          placeholder="給料日後など"
          value={note}
          onChangeText={setNote}
          multiline
          numberOfLines={2}
          placeholderTextColor="#9ca3af"
        />
      </View>

      <TouchableOpacity
        style={[styles.saveBtn, isSaving && styles.saveBtnDisabled]}
        onPress={handleSave}
        disabled={isSaving}
      >
        {isSaving ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveBtnText}>残高を更新する</Text>}
      </TouchableOpacity>
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fffe' },
  content: { padding: 20, gap: 24 },

  previewCard: {
    backgroundColor: '#16a34a', borderRadius: 16, padding: 20, alignItems: 'center', gap: 4,
  },
  previewLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 13 },
  previewAmount: { color: '#fff', fontSize: 40, fontWeight: '800', fontVariant: ['tabular-nums'] },
  previewAmountNegative: { color: '#fca5a5' },
  previewHint: { color: 'rgba(255,255,255,0.65)', fontSize: 12 },

  field: { gap: 8 },
  label: { fontSize: 13, fontWeight: '700', color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.6 },
  amountRow: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1.5, borderColor: '#d1fae5', borderRadius: 12,
    backgroundColor: '#fff', paddingHorizontal: 14,
  },
  yen: { fontSize: 22, color: '#6b7280', marginRight: 4 },
  amountInput: { flex: 1, height: 56, fontSize: 28, fontWeight: '700', color: '#1a3a2a' },
  dateText: { fontSize: 16, color: '#374151', paddingVertical: 4 },
  input: {
    height: 50, borderWidth: 1.5, borderColor: '#d1fae5',
    borderRadius: 12, paddingHorizontal: 14, fontSize: 16,
    backgroundColor: '#fff', color: '#1a3a2a',
  },
  textarea: { height: 70, paddingTop: 12, textAlignVertical: 'top' },

  saveBtn: {
    height: 52, backgroundColor: '#16a34a', borderRadius: 14,
    justifyContent: 'center', alignItems: 'center',
  },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
