import { useState, useMemo } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, ActivityIndicator, FlatList,
} from 'react-native';
import { useRouter } from 'expo-router';
import dayjs from 'dayjs';
import type { CreditCard } from '../../src/types';

// モックカードデータ（実装後は useCreditCardStore で取得）
const MOCK_CARDS: CreditCard[] = [
  { id: 'c1', userId: 'u1', name: '楽天カード', closingDay: 31, debitDay: 27, debitMonthOffset: 1, color: 'red', createdAt: '' },
  { id: 'c2', userId: 'u1', name: '三井住友VISA', closingDay: 15, debitDay: 10, debitMonthOffset: 1, color: 'blue', createdAt: '' },
];

const CARD_COLORS: Record<string, string> = {
  red: '#ef4444', blue: '#3b82f6', green: '#22c55e', gold: '#f59e0b', purple: '#a855f7', gray: '#6b7280',
};

function getPeriodLabel(card: CreditCard) {
  const now = dayjs();
  const thisClosing = card.closingDay === 31 ? now.endOf('month').date() : card.closingDay;
  // 前回締め日の翌日 〜 今回締め日
  const prevMonth = now.subtract(1, 'month');
  const fromDate = prevMonth.date(thisClosing + 1 <= prevMonth.daysInMonth() ? thisClosing + 1 : prevMonth.daysInMonth());
  const toDate   = now.date(thisClosing);
  return `${fromDate.format('M/D')} 〜 ${toDate.format('M/D')}`;
}

function getDebitLabel(card: CreditCard) {
  const month = dayjs().add(card.debitMonthOffset, 'month');
  const day   = card.debitDay === 99 ? month.endOf('month').date() : card.debitDay;
  return `${month.format('M')}月${day}日 引き落とし`;
}

export default function AddCreditUsageModal() {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [selectedCardId, setSelectedCardId] = useState<string>(MOCK_CARDS[0]?.id ?? '');
  const [amount, setAmount] = useState('');

  const selectedCard = useMemo(() => MOCK_CARDS.find((c) => c.id === selectedCardId), [selectedCardId]);

  async function handleSave() {
    if (!selectedCardId) { Alert.alert('エラー', 'カードを選択してください'); return; }
    if (!amount.trim() || isNaN(Number(amount))) { Alert.alert('エラー', '金額を正しく入力してください'); return; }
    setIsSaving(true);
    try {
      // TODO: API POST /credit-usage
      console.log({ cardId: selectedCardId, amount: Number(amount), periodLabel: selectedCard ? getPeriodLabel(selectedCard) : '' });
      Alert.alert('保存しました', `使用額 ¥${Number(amount).toLocaleString()} を登録しました`, [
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

      {/* カード選択 */}
      <View style={styles.field}>
        <Text style={styles.label}>クレジットカード</Text>
        {MOCK_CARDS.map((card) => (
          <TouchableOpacity
            key={card.id}
            style={[styles.cardRow, selectedCardId === card.id && styles.cardRowActive]}
            onPress={() => setSelectedCardId(card.id)}
          >
            <View style={[styles.colorBar, { backgroundColor: CARD_COLORS[card.color] ?? '#6b7280' }]} />
            <View style={{ flex: 1 }}>
              <Text style={styles.cardName}>{card.name}</Text>
              <Text style={styles.cardSub}>
                {getPeriodLabel(card)} ・ {getDebitLabel(card)}
              </Text>
            </View>
            {selectedCardId === card.id && <Text style={styles.check}>✓</Text>}
          </TouchableOpacity>
        ))}
      </View>

      {/* 使用額入力 */}
      {selectedCard && (
        <View style={styles.field}>
          <Text style={styles.label}>今月の使用額 *</Text>
          <Text style={styles.periodHint}>対象期間: {getPeriodLabel(selectedCard)}</Text>
          <View style={styles.amountRow}>
            <Text style={styles.yen}>¥</Text>
            <TextInput
              style={styles.amountInput}
              value={amount}
              onChangeText={(t) => setAmount(t.replace(/[^0-9]/g, ''))}
              keyboardType="number-pad"
              placeholder="例: 52000"
              placeholderTextColor="#9ca3af"
            />
          </View>
        </View>
      )}

      <TouchableOpacity
        style={[styles.saveBtn, isSaving && styles.saveBtnDisabled]}
        onPress={handleSave}
        disabled={isSaving}
      >
        {isSaving ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveBtnText}>使用額を登録する</Text>}
      </TouchableOpacity>
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fffe' },
  content: { padding: 20, gap: 24 },
  field: { gap: 10 },
  label: { fontSize: 13, fontWeight: '700', color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.6 },
  periodHint: { fontSize: 13, color: '#16a34a', fontWeight: '600', marginBottom: -4 },

  cardRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    borderWidth: 1.5, borderColor: '#e5e7eb', borderRadius: 14,
    backgroundColor: '#fff', padding: 14,
  },
  cardRowActive: { borderColor: '#16a34a', backgroundColor: '#f0fdf4' },
  colorBar: { width: 6, height: 40, borderRadius: 3 },
  cardName: { fontSize: 15, fontWeight: '700', color: '#1a3a2a' },
  cardSub: { fontSize: 12, color: '#9ca3af', marginTop: 2 },
  check: { fontSize: 18, color: '#16a34a', fontWeight: '700' },

  amountRow: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1.5, borderColor: '#d1fae5', borderRadius: 12,
    backgroundColor: '#fff', paddingHorizontal: 14,
  },
  yen: { fontSize: 22, color: '#6b7280', marginRight: 4 },
  amountInput: { flex: 1, height: 56, fontSize: 28, fontWeight: '700', color: '#1a3a2a' },

  saveBtn: {
    height: 52, backgroundColor: '#16a34a', borderRadius: 14,
    justifyContent: 'center', alignItems: 'center',
  },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
