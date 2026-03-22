import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import type { Category, PaymentMethod } from '../../src/types';
import { CATEGORY_LABELS, CATEGORY_ICONS } from '../../src/types';

const CATEGORIES: Category[] = ['housing', 'telecom', 'subscription', 'insurance', 'loan', 'utility', 'other'];
const DEBIT_DAYS = Array.from({ length: 28 }, (_, i) => i + 1);

export default function AddFixedCostModal() {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);

  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [debitDay, setDebitDay] = useState(27);
  const [category, setCategory] = useState<Category>('other');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('bank');
  const [memo, setMemo] = useState('');

  async function handleSave() {
    if (!name.trim()) { Alert.alert('エラー', '名前を入力してください'); return; }
    if (!amount.trim() || isNaN(Number(amount))) { Alert.alert('エラー', '金額を正しく入力してください'); return; }

    setIsSaving(true);
    try {
      // TODO: API POST /fixed-costs
      console.log({ name, amount: Number(amount), debitDay, category, paymentMethod, memo });
      Alert.alert('保存しました', `${name} を固定費に追加しました`, [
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

      {/* 名前 */}
      <View style={styles.field}>
        <Text style={styles.label}>名前 *</Text>
        <TextInput
          style={styles.input}
          placeholder="例: 家賃、Netflix"
          value={name}
          onChangeText={setName}
          placeholderTextColor="#9ca3af"
        />
      </View>

      {/* 金額 */}
      <View style={styles.field}>
        <Text style={styles.label}>金額 *</Text>
        <TextInput
          style={styles.input}
          placeholder="例: 80000"
          value={amount}
          onChangeText={setAmount}
          keyboardType="number-pad"
          placeholderTextColor="#9ca3af"
        />
      </View>

      {/* 引き落とし日 */}
      <View style={styles.field}>
        <Text style={styles.label}>引き落とし日</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dayScroll}>
          {[...DEBIT_DAYS, 0].map((day) => (
            <TouchableOpacity
              key={day}
              style={[styles.dayChip, debitDay === day && styles.dayChipActive]}
              onPress={() => setDebitDay(day)}
            >
              <Text style={[styles.dayChipText, debitDay === day && styles.dayChipTextActive]}>
                {day === 0 ? '月末' : `${day}日`}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* カテゴリ */}
      <View style={styles.field}>
        <Text style={styles.label}>カテゴリ</Text>
        <View style={styles.chipGrid}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[styles.catChip, category === cat && styles.catChipActive]}
              onPress={() => setCategory(cat)}
            >
              <Text style={styles.catChipEmoji}>{CATEGORY_ICONS[cat]}</Text>
              <Text style={[styles.catChipText, category === cat && styles.catChipTextActive]}>
                {CATEGORY_LABELS[cat]}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* 支払い方法 */}
      <View style={styles.field}>
        <Text style={styles.label}>引き落とし元</Text>
        <View style={styles.row}>
          {(['bank', 'credit'] as PaymentMethod[]).map((m) => (
            <TouchableOpacity
              key={m}
              style={[styles.methodChip, paymentMethod === m && styles.methodChipActive]}
              onPress={() => setPaymentMethod(m)}
            >
              <Text style={[styles.methodText, paymentMethod === m && styles.methodTextActive]}>
                {m === 'bank' ? '🏦 口座引き落とし' : '💳 クレカ払い'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* メモ */}
      <View style={styles.field}>
        <Text style={styles.label}>メモ（任意）</Text>
        <TextInput
          style={[styles.input, styles.textarea]}
          placeholder="備考など"
          value={memo}
          onChangeText={setMemo}
          multiline
          numberOfLines={3}
          placeholderTextColor="#9ca3af"
        />
      </View>

      {/* 保存 */}
      <TouchableOpacity
        style={[styles.saveBtn, isSaving && styles.saveBtnDisabled]}
        onPress={handleSave}
        disabled={isSaving}
      >
        {isSaving ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.saveBtnText}>保存する</Text>
        )}
      </TouchableOpacity>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fffe' },
  content: { padding: 20, gap: 20 },
  field: { gap: 8 },
  label: { fontSize: 13, fontWeight: '700', color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.6 },
  input: {
    height: 50, borderWidth: 1.5, borderColor: '#d1fae5',
    borderRadius: 12, paddingHorizontal: 14, fontSize: 16,
    backgroundColor: '#fff', color: '#1a3a2a',
  },
  textarea: { height: 80, paddingTop: 12, textAlignVertical: 'top' },

  dayScroll: { flexGrow: 0 },
  dayChip: {
    paddingVertical: 8, paddingHorizontal: 14,
    borderRadius: 20, borderWidth: 1.5, borderColor: '#d1fae5',
    marginRight: 8, backgroundColor: '#fff',
  },
  dayChipActive: { backgroundColor: '#16a34a', borderColor: '#16a34a' },
  dayChipText: { fontSize: 13, fontWeight: '600', color: '#374151' },
  dayChipTextActive: { color: '#fff' },

  chipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  catChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingVertical: 8, paddingHorizontal: 12,
    borderRadius: 20, borderWidth: 1.5, borderColor: '#e5e7eb', backgroundColor: '#fff',
  },
  catChipActive: { backgroundColor: '#16a34a', borderColor: '#16a34a' },
  catChipEmoji: { fontSize: 16 },
  catChipText: { fontSize: 13, fontWeight: '600', color: '#374151' },
  catChipTextActive: { color: '#fff' },

  row: { flexDirection: 'row', gap: 10 },
  methodChip: {
    flex: 1, paddingVertical: 12, borderRadius: 12,
    borderWidth: 1.5, borderColor: '#e5e7eb', backgroundColor: '#fff',
    alignItems: 'center',
  },
  methodChipActive: { backgroundColor: '#f0fdf4', borderColor: '#16a34a' },
  methodText: { fontSize: 14, fontWeight: '600', color: '#9ca3af' },
  methodTextActive: { color: '#15803d' },

  saveBtn: {
    height: 52, backgroundColor: '#16a34a', borderRadius: 14,
    justifyContent: 'center', alignItems: 'center', marginTop: 8,
  },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
