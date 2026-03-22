import { Stack } from 'expo-router';

export default function ModalsLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="add-fixed-cost"
        options={{ presentation: 'modal', title: '固定費を追加', headerStyle: { backgroundColor: '#f0fdf4' }, headerTintColor: '#16a34a' }}
      />
      <Stack.Screen
        name="add-credit-card"
        options={{ presentation: 'modal', title: 'クレカを追加', headerStyle: { backgroundColor: '#f0fdf4' }, headerTintColor: '#16a34a' }}
      />
      <Stack.Screen
        name="add-credit-usage"
        options={{ presentation: 'modal', title: 'クレカ使用額を入力', headerStyle: { backgroundColor: '#f0fdf4' }, headerTintColor: '#16a34a' }}
      />
      <Stack.Screen
        name="update-balance"
        options={{ presentation: 'modal', title: '口座残高を更新', headerStyle: { backgroundColor: '#f0fdf4' }, headerTintColor: '#16a34a' }}
      />
    </Stack>
  );
}
