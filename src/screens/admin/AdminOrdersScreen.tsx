import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Badge, Button, Chip, EmptyState } from '../../components/ui';
import { api } from '../../services/api';
import { colors, font, spacing } from '../../theme';
import { Order, OrderStatus } from '../../types';
import { OrderCard } from '../customer/OrdersScreen';

const FILTERS: { label: string; value: 'open' | 'all' | 'next_day' }[] = [
  { label: 'Open', value: 'open' },
  { label: 'Bulk / next-day', value: 'next_day' },
  { label: 'All', value: 'all' },
];

export default function AdminOrdersScreen() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<'open' | 'all' | 'next_day'>('open');

  const load = useCallback(() => { api.getOrders().then(setOrders); }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function setStatus(id: string, status: OrderStatus) {
    setOrders(await api.updateOrderStatus(id, status));
  }

  const view = orders.filter((o) =>
    filter === 'all' ? true : filter === 'next_day' ? o.deliveryType === 'next_day' : o.status === 'placed' || o.status === 'confirmed',
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <Text style={styles.title}>Orders</Text>
      <View style={styles.filters}>
        {FILTERS.map((f) => <Chip key={f.value} label={f.label} active={filter === f.value} onPress={() => setFilter(f.value)} />)}
      </View>
      <FlatList
        data={view}
        keyExtractor={(o) => o.id}
        contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}
        renderItem={({ item }) => (
          <OrderCard
            order={item}
            footer={
              <View style={styles.actions}>
                <Text style={font.small}>{item.customerName} · {item.customerType === 'business' ? 'Hotel/Restaurant' : 'Household'}</Text>
                <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm }}>
                  {item.status === 'placed' && <Button title="Confirm" variant="secondary" onPress={() => setStatus(item.id, 'confirmed')} style={{ flex: 1, height: 42 }} />}
                  {(item.status === 'placed' || item.status === 'confirmed') && <Button title="Mark fulfilled" onPress={() => setStatus(item.id, 'fulfilled')} style={{ flex: 1, height: 42 }} />}
                  {item.status === 'fulfilled' && <Badge text="✓ FULFILLED" tone="success" />}
                </View>
              </View>
            }
          />
        )}
        ListEmptyComponent={<EmptyState emoji="🧾" title="No orders here" subtitle="New customer orders will appear in this queue." />}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  title: { ...font.h2, paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
  filters: { flexDirection: 'row', paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  actions: { borderTopWidth: 1, borderTopColor: colors.line, marginTop: spacing.md, paddingTop: spacing.md },
});
