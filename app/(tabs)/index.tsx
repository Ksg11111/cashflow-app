import { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, RefreshControl, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import dayjs from 'dayjs';
import type { DebitItem } from '../../src/types';
import { CATEGORY_ICONS } from '../../src/types';

// ─── モックデータ（API繋ぎ込み前の開発用）────────────────────────────────────
const MOCK_DATA = {
  availableMoney: 128000,
  currentBalance: 235000,
  balanceUpdatedAt: '2026-03-22T09:00:00Z',
  thisMonthTotal: 107000,
  thisMonthDebits: [
    { id: '1', name: '家賃',     amount: 80000, debitDate: '2026-03-27', category: 'housing' as const,      type: 'fixed'  as const, isPaid: false },
    { id: '2', name: '楽天カード', amount: 23400, debitDate: '2026-03-27', category: 'other' as const,        type: 'credit' as const, cardColor: 'red' as const, isPaid: false },
    { id: '3', name: 'Netflix',  amount: 1980,  debitDate: '2026-03-15', category: 'subscription' as const,  type: 'fixed'  as const, isPaid: true  },
    { id: '4', name: 'NHK',      amount: 2605,  debitDate: '2026-03-28', category: 'utility' as const,       type: 'fixed'  as const, isPaid: false },
  ] as DebitItem[],
  nextMonthDebits: [] as DebitItem[],
};

export default function HomeScreen() {
  const router = useRouter();
  const [data] = useState(MOCK_DATA);
  const [isLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showNext, setShowNext] = useState(false);

  async function onRefresh() {
    setRefreshing(true);
    // TODO: APIから再取得
    setTimeout(() => setRefreshing(false), 800);
  }

  const formattedBalance = new Intl.NumberFormat('ja-JP').format(data.currentBalance);
  const formattedUpdated = dayjs(data.balanceUpdatedAt).format('M月D日 H:mm 更新');

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#16a34a" />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#16a34a" />}
    >
      {/* ─── ヘッダー ─── */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>引き落としカレンダー</Text>
      </View>

      {/* ─── 今使えるお金 ─── */}
      <View style={styles.availableCard}>
        <Text style={styles.availableLabel}>今使えるお金</Text>
        <Text style={styles.availableAmount}>
          ¥{new Intl.NumberFormat('ja-JP').format(data.availableMoney)}
        </Text>
        <Text style={styles.availableNote}>
          = 口座残高 − 今日以降の今月引き落とし
        </Text>
        <View style={styles.balanceRow}>
          <Text style={styles.balanceText}>口座残高: ¥{formattedBalance}</Text>
          <Text style={styles.balanceUpdated}>{formattedUpdated}</Text>
        </View>
        <TouchableOpacity
          style={styles.updateBtn}
          onPress={() => router.push('/modals/update-balance')}
        >
          <Text style={styles.updateBtnText}>残高を更新</Text>
        </TouchableOpacity>
      </View>

      {/* ─── 今月の引き落とし予定 ─── */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>今月の引き落とし予定</Text>
          <Text style={styles.sectionTotal}>
            合計 ¥{new Intl.NumberFormat('ja-JP').format(data.thisMonthTotal)}
          </Text>
        </View>

        {data.thisMonthDebits.map((item) => (
          <DebitRow key={item.id} item={item} />
        ))}
      </View>

      {/* ─── 来月の引き落とし（折りたたみ） ─── */}
      <TouchableOpacity
        style={styles.nextMonthToggle}
        onPress={() => setShowNext((v) => !v)}
        activeOpacity={0.7}
      >
        <Text style={styles.nextMonthToggleText}>
          {showNext ? '▲ 来月の予定を閉じる' : '▼ 来月の引き落とし予定を見る'}
        </Text>
      </TouchableOpacity>

      {showNext && data.nextMonthDebits.length === 0 && (
        <Text style={styles.emptyText}>来月の予定はまだありません</Text>
      )}

      {showNext && data.nextMonthDebits.map((item) => (
        <DebitRow key={item.id} item={item} />
      ))}

      <View style={{ height: 32 }} />
    </ScrollView>
  );
}

function DebitRow({ item }: { item: DebitItem }) {
  const router = useRouter();

  return (
    <TouchableOpacity
      style={[styles.debitRow, item.isPaid && styles.debitRowPaid]}
      onPress={() => {
        // TODO: 詳細画面へ
      }}
      activeOpacity={0.75}
    >
      <View style={styles.debitIcon}>
        <Text style={styles.debitIconText}>{CATEGORY_ICONS[item.category]}</Text>
      </View>
      <View style={styles.debitInfo}>
        <Text style={[styles.debitName, item.isPaid && styles.paidText]}>{item.name}</Text>
        <Text style={styles.debitDate}>{dayjs(item.debitDate).format('M月D日')}</Text>
      </View>
      <View style={styles.debitRight}>
        <Text style={[styles.debitAmount, item.isPaid && styles.paidText]}>
          ¥{new Intl.NumberFormat('ja-JP').format(item.amount)}
        </Text>
        {item.isPaid && (
          <View style={styles.paidBadge}>
            <Text style={styles.paidBadgeText}>✓ 済</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fffe' },
  content: { paddingBottom: 40 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  header: {
    paddingTop: 56, paddingBottom: 12, paddingHorizontal: 20,
    backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e5e7eb',
  },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#1a3a2a' },

  availableCard: {
    margin: 20,
    backgroundColor: '#f0fdf4',
    borderRadius: 20,
    padding: 24,
    borderWidth: 1.5,
    borderColor: '#bbf7d0',
  },
  availableLabel: { fontSize: 13, color: '#6b7280', fontWeight: '600', marginBottom: 8 },
  availableAmount: { fontSize: 42, fontWeight: '800', color: '#15803d', marginBottom: 4 },
  availableNote: { fontSize: 12, color: '#9ca3af', marginBottom: 16 },
  balanceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  balanceText: { fontSize: 14, fontWeight: '600', color: '#374151' },
  balanceUpdated: { fontSize: 11, color: '#9ca3af' },
  updateBtn: {
    backgroundColor: '#16a34a', borderRadius: 10,
    paddingVertical: 10, alignItems: 'center',
  },
  updateBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },

  section: { paddingHorizontal: 20 },
  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12,
  },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#1a3a2a' },
  sectionTotal: { fontSize: 13, color: '#6b7280', fontWeight: '600' },

  debitRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 14, padding: 14, marginBottom: 8,
    borderWidth: 1, borderColor: '#e5e7eb',
  },
  debitRowPaid: { opacity: 0.5 },
  debitIcon: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: '#f0fdf4', justifyContent: 'center', alignItems: 'center', marginRight: 12,
  },
  debitIconText: { fontSize: 20 },
  debitInfo: { flex: 1 },
  debitName: { fontSize: 15, fontWeight: '600', color: '#1a3a2a' },
  debitDate: { fontSize: 12, color: '#9ca3af', marginTop: 2 },
  debitRight: { alignItems: 'flex-end' },
  debitAmount: { fontSize: 16, fontWeight: '700', color: '#374151' },
  paidText: { color: '#9ca3af' },
  paidBadge: {
    backgroundColor: '#d1fae5', borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2, marginTop: 3,
  },
  paidBadgeText: { fontSize: 11, color: '#16a34a', fontWeight: '700' },

  nextMonthToggle: {
    marginHorizontal: 20, marginVertical: 8, paddingVertical: 12,
    alignItems: 'center', borderRadius: 12,
    backgroundColor: '#f9fafb', borderWidth: 1, borderColor: '#e5e7eb',
  },
  nextMonthToggleText: { fontSize: 14, color: '#6b7280', fontWeight: '600' },
  emptyText: { textAlign: 'center', color: '#9ca3af', fontSize: 13, paddingVertical: 12 },
});
