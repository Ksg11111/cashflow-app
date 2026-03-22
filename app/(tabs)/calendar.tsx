import { useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import dayjs from 'dayjs';
import type { DebitItem } from '../../src/types';
import { CATEGORY_ICONS } from '../../src/types';

// モックデータ
const MOCK_DEBITS: DebitItem[] = [
  { id: '1', name: '家賃',     amount: 80000, debitDate: '2026-03-27', category: 'housing',      type: 'fixed',  isPaid: false },
  { id: '2', name: '楽天カード', amount: 23400, debitDate: '2026-03-27', category: 'other',        type: 'credit', cardColor: 'red', isPaid: false },
  { id: '3', name: 'Netflix',  amount: 1980,  debitDate: '2026-03-15', category: 'subscription',  type: 'fixed',  isPaid: true  },
  { id: '4', name: 'NHK',      amount: 2605,  debitDate: '2026-03-28', category: 'utility',  type: 'fixed',  isPaid: false },
];

export default function CalendarScreen() {
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  // カレンダーマーキング生成
  const markedDates = useMemo(() => {
    const marks: Record<string, any> = {};
    MOCK_DEBITS.forEach((item) => {
      if (!marks[item.debitDate]) {
        marks[item.debitDate] = { dots: [] };
      }
      marks[item.debitDate].dots.push({
        key: item.id,
        color: item.type === 'credit' ? '#ef4444' : '#3b82f6',
      });
    });

    if (selectedDate) {
      marks[selectedDate] = {
        ...(marks[selectedDate] ?? {}),
        selected: true,
        selectedColor: '#dcfce7',
        selectedTextColor: '#15803d',
      };
    }

    return marks;
  }, [selectedDate]);

  // 選択日のイベント
  const selectedDebits = selectedDate
    ? MOCK_DEBITS.filter((item) => item.debitDate === selectedDate)
    : [];

  // 月合計
  const thisMonthTotal = MOCK_DEBITS.reduce((s, i) => s + i.amount, 0);

  return (
    <View style={styles.container}>
      {/* ヘッダー */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>カレンダー</Text>
        <Text style={styles.headerSummary}>
          今月の引き落とし合計: ¥{new Intl.NumberFormat('ja-JP').format(thisMonthTotal)}
        </Text>
      </View>

      <ScrollView>
        {/* カレンダー */}
        <Calendar
          onDayPress={(day) =>
            setSelectedDate((prev) => (prev === day.dateString ? null : day.dateString))
          }
          markingType="multi-dot"
          markedDates={markedDates}
          theme={{
            backgroundColor: '#fff',
            calendarBackground: '#fff',
            selectedDayBackgroundColor: '#16a34a',
            selectedDayTextColor: '#fff',
            todayTextColor: '#16a34a',
            dayTextColor: '#1a3a2a',
            textDisabledColor: '#d1d5db',
            arrowColor: '#16a34a',
            monthTextColor: '#1a3a2a',
            textMonthFontWeight: '700',
            textDayFontSize: 14,
            textMonthFontSize: 16,
          }}
        />

        {/* 凡例 */}
        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: '#3b82f6' }]} />
            <Text style={styles.legendText}>固定費</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: '#ef4444' }]} />
            <Text style={styles.legendText}>クレカ</Text>
          </View>
        </View>

        {/* 選択日の詳細 */}
        {selectedDate && (
          <View style={styles.detailPanel}>
            <Text style={styles.detailTitle}>
              {dayjs(selectedDate).format('M月D日（ddd）')}
            </Text>
            {selectedDebits.length === 0 ? (
              <Text style={styles.emptyText}>引き落としはありません</Text>
            ) : (
              selectedDebits.map((item) => (
                <View key={item.id} style={styles.detailRow}>
                  <Text style={styles.detailIcon}>{CATEGORY_ICONS[item.category]}</Text>
                  <Text style={styles.detailName}>{item.name}</Text>
                  <Text style={styles.detailAmount}>
                    ¥{new Intl.NumberFormat('ja-JP').format(item.amount)}
                  </Text>
                </View>
              ))
            )}
          </View>
        )}
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: {
    paddingTop: 56, paddingBottom: 12, paddingHorizontal: 20,
    backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e5e7eb',
  },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#1a3a2a' },
  headerSummary: { fontSize: 13, color: '#6b7280', marginTop: 4 },

  legend: {
    flexDirection: 'row', gap: 16, paddingHorizontal: 20, paddingVertical: 10,
    borderTopWidth: 1, borderTopColor: '#f3f4f6',
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { fontSize: 12, color: '#6b7280' },

  detailPanel: {
    margin: 16, backgroundColor: '#f0fdf4',
    borderRadius: 16, padding: 16,
    borderWidth: 1, borderColor: '#bbf7d0',
  },
  detailTitle: { fontSize: 16, fontWeight: '700', color: '#15803d', marginBottom: 12 },
  emptyText: { fontSize: 14, color: '#9ca3af', textAlign: 'center', paddingVertical: 8 },
  detailRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#d1fae5',
  },
  detailIcon: { fontSize: 20 },
  detailName: { flex: 1, fontSize: 15, fontWeight: '600', color: '#1a3a2a' },
  detailAmount: { fontSize: 15, fontWeight: '700', color: '#374151' },
});
