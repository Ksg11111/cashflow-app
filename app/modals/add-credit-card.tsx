import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import type { CardColor } from '../../src/types';

const CARD_COLORS: { color: CardColor; hex: string }[] = [
  { color: 'red',    hex: '#ef4444' },
  { color: 'blue',   hex: '#3b82f6' },
  { color: 'green',  hex: '#22c55e' },
  { color: 'gold',   hex: '#f59e0b' },
  { color: 'purple', hex: '#a855f7' },
  { color: 'gray',   hex: '#6b7280' },
];

const CLOSING_DAYS = [15, 20, 31]; // よく使う締め日プリセット
const DEBIT_DAYS   = [10, 27, 99]; // 99=翌月末

export default function AddCreditCardModal() {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);

  const [name, setName] = useState('');
  const [closingDay, setClosingDay] = useState(15);
  const [debitDay, setDebitDay] = useState(10);
  const [debitMonthOffset, setDebitMonthOffset] = useState(1); // 1=翌月
  const [color, setColor] = useState<CardColor>('blue');

  async function handleSave() {
    if (!name.trim()) { Alert.alert('エラー', 'カード名を入力してください'); return; }
    setIsSaving(true);
    try {
      // TODO: API POST /credit-cards
      console.log({ name, closingDay, debitDay, debitMonthOffset, color });
      Alert.alert('保存しました', `${name} を追加しました`, [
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

      {/* カード名 */}
      <View style={styles.field}>
        <Text style={styles.label}>カード名 *</Text>
        <TextInput
          style={styles.input}
          placeholder="例: 楽天カード、三井住友VISA"
          value={name}
          onChangeText={setName}
          placeholderTextColor="#9ca3af"
        />
      </View>

      {/* 締め日 */}
      <View style={styles.field}>
        <Text style={styles.label}>締め日</Text>
        <View style={styles.row}>
          {CLOSING_DAYS.map((day) => (
            <TouchableOpacity
              key={day}
              style={[styles.chip, closingDay === day && styles.chipActive]}
              onPress={() => setClosingDay(day)}
            >
              <Text style={[styles.chipText, closingDay === day && styles.chipTextActive]}>
                {day === 31 ? '月末' : `${day}日`}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <TextInput
          style={styles.inputSmall}
          placeholder="その他の日（例: 25）"
          value={closingDay === 15 || closingDay === 20 || closingDay === 31 ? '' : String(closingDay)}
          onChangeText={(v) => setClosingDay(Number(v) || 15)}
          keyboardType="number-pad"
          placeholderTextColor="#9ca3af"
        />
      </View>

      {/* 引き落とし日 */}
      <View style={styles.field}>
        <Text style={styles.label}>引き落とし日</Text>
        <View style={styles.row}>
          {DEBIT_DAYS.map((day) => (
            <TouchableOpacity
              key={day}
              style={[styles.chip, debitDay === day && styles.chipActive]}
              onPress={() => setDebitDay(day)}
            >
              <Text style={[styles.chipText, debitDay === day && styles.chipTextActive]}>
                {day === 99 ? '翌月末' : `${day}日`}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* 引き落とし月 */}
      <View style={styles.field}>
        <Text style={styles.label}>引き落とし月</Text>
        <View style={styles.row}>
          {([0, 1] as const).map((offset) => (
            <TouchableOpacity
              key={offset}
              style={[styles.chip, debitMonthOffset === offset && styles.chipActive]}
              onPress={() => setDebitMonthOffset(offset)}
            >
              <Text style={[styles.chipText, debitMonthOffset === offset && styles.chipTextActive]}>
                {offset === 0 ? '当月末' : '翌月'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* カードカラー */}
      <View style={styles.field}>
        <Text style={styles.label}>カードカラー</Text>
        <View style={styles.colorRow}>
          {CARD_COLORS.map(({ color: c, hex }) => (
            <TouchableOpacity
              key={c}
              style={[styles.colorDot, { backgroundColor: hex }, color === c && styles.colorDotActive]}
              onPress={() => setColor(c)}
            />
          ))}
        </View>
      </View>

      <TouchableOpacity
        style={[styles.saveBtn, isSaving && styles.saveBtnDisabled]}
        onPress={handleSave}
        disabled={isSaving}
      >
        {isSaving ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveBtnText}>保存する</Text>}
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
  inputSmall: {
    height: 40, borderWidth: 1, borderColor: '#e5e7eb',
    borderRadius: 10, paddingHorizontal: 12, fontSize: 14,
    backgroundColor: '#fff', color: '#1a3a2a', marginTop: 4,
  },
  row: { flexDirection: 'row', gap: 10 },
  chip: {
    flex: 1, paddingVertical: 10, borderRadius: 12,
    borderWidth: 1.5, borderColor: '#e5e7eb', backgroundColor: '#fff', alignItems: 'center',
  },
  chipActive: { backgroundColor: '#f0fdf4', borderColor: '#16a34a' },
  chipText: { fontSize: 14, fontWeight: '600', color: '#9ca3af' },
  chipTextActive: { color: '#15803d' },
  colorRow: { flexDirection: 'row', gap: 14, paddingVertical: 4 },
  colorDot: { width: 36, height: 36, borderRadius: 18 },
  colorDotActive: { borderWidth: 3, borderColor: '#1a3a2a' },
  saveBtn: {
    height: 52, backgroundColor: '#16a34a', borderRadius: 14,
    justifyContent: 'center', alignItems: 'center',
  },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
