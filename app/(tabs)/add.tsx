import {
  View, Text, StyleSheet, TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';

export default function AddMenuScreen() {
  const router = useRouter();

  const items = [
    {
      emoji: '📌',
      title: '固定費を追加',
      subtitle: '毎月の引き落とし（家賃・サブスクなど）',
      route: '/modals/add-fixed-cost' as const,
    },
    {
      emoji: '💳',
      title: 'クレカを追加',
      subtitle: 'クレジットカードの締め日・引き落とし日登録',
      route: '/modals/add-credit-card' as const,
    },
    {
      emoji: '💴',
      title: 'クレカ使用額を入力',
      subtitle: '今月のクレカ利用金額を入力する',
      route: '/modals/add-credit-usage' as const,
    },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>追加・入力</Text>
      </View>

      <View style={styles.content}>
        {items.map((item) => (
          <TouchableOpacity
            key={item.route}
            style={styles.card}
            onPress={() => router.push(item.route)}
            activeOpacity={0.75}
          >
            <Text style={styles.cardEmoji}>{item.emoji}</Text>
            <View style={styles.cardText}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardSubtitle}>{item.subtitle}</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
        ))}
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
  content: { padding: 20, gap: 12 },
  card: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff', borderRadius: 16, padding: 18,
    borderWidth: 1, borderColor: '#e5e7eb', gap: 14,
  },
  cardEmoji: { fontSize: 28 },
  cardText: { flex: 1 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#1a3a2a' },
  cardSubtitle: { fontSize: 12, color: '#9ca3af', marginTop: 3 },
  chevron: { fontSize: 22, color: '#9ca3af' },
});
