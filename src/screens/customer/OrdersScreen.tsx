import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Badge, EmptyState } from '../../components/ui';
import { api } from '../../services/api';
import { useSession } from '../../state/SessionContext';
import { colors, font, rupee, spacing } from '../../theme';
import { Order, OrderStatus } from '../../types';

const statusTone: Record<OrderStatus, 'muted' | 'success' | 'business' | 'warn' | 'danger'> = {
  placed: 'warn', confirmed: 'business', fulfilled: 'success', cancelled: 'danger',
};

export function OrderCard({ order, footer }: { order: Order; footer?: React.ReactNode }) {
  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <Text style={font.h3}>{order.id}</Text>
        <Badge text={order.status.toUpperCase()} tone={statusTone[order.status]} />
      </View>
      <Text style={font.small}>{new Date(order.placedAt).toLocaleString('en-IN')}</Text>
      <View style={{ marginTop: spacing.sm }}>
        {order.items.map((it) => (
          <Text key={it.productId} style={styles.item}>{it.qty} {it.unit} × {it.name} — {rupee(it.lineTotal)}</Text>
        ))}
      </View>
      <View style={styles.bottom}>
        <Badge text={order.deliveryType === 'next_day' ? 'NEXT-DAY' : 'SAME-DAY'} tone={order.deliveryType === 'next_day' ? 'business' : 'success'} />
        <Text style={[font.h3, { color: colors.primary }]}>{rupee(order.subtotal)}</Text>
      </View>
      {footer}
    </View>
  );
}

export default function OrdersScreen() {
  const { customer } = useSession();
  const [orders, setOrders] = useState<Order[]>([]);

  useFocusEffect(
    useCallback(() => {
      if (customer) api.getOrders(customer.id).then(setOrders);
    }, [customer]),
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <Text style={styles.title}>My Orders</Text>
      <FlatList
        data={orders}
        keyExtractor={(o) => o.id}
        contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}
        renderItem={({ item }) => <OrderCard order={item} />}
        ListEmptyComponent={<EmptyState emoji="📦" title="No orders yet" subtitle="Your placed orders will show up here." />}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  title: { ...font.h2, paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
  card: { backgroundColor: colors.surface, borderRadius: 16, padding: spacing.lg, marginBottom: spacing.md, borderWidth: 1, borderColor: colors.line },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  item: { ...font.small, color: colors.ink, marginBottom: 2 },
  bottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.md },
});
