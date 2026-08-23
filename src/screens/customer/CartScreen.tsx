import React, { useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Badge, Button, Card, EmptyState, QtyStepper } from '../../components/ui';
import { api } from '../../services/api';
import { useCart } from '../../state/CartContext';
import { useProducts } from '../../state/ProductsContext';
import { useSession } from '../../state/SessionContext';
import { colors, font, rupee, spacing } from '../../theme';
import { deliveryFor } from '../../types';

export default function CartScreen({ navigation }: any) {
  const { lines, subtotal, add, remove, clear } = useCart();
  const { products } = useProducts();
  const { customer } = useSession();
  const [placing, setPlacing] = useState(false);

  if (!customer) return null;
  const delivery = deliveryFor(customer.type);
  const addr = customer.addresses[0];
  const addrText = addr ? `${addr.line1}, ${addr.locality}, ${addr.city} ${addr.pincode}` : undefined;

  async function placeOrder() {
    setPlacing(true);
    const order = await api.placeOrder({ customer: customer!, items: lines, subtotal, deliveryType: delivery, addressText: addrText });
    setPlacing(false);
    clear();
    Alert.alert(
      'Order placed 🎉',
      `Order ${order.id}\n${rupee(subtotal)} · ${delivery === 'next_day' ? 'Next-day delivery' : 'Same-day delivery'}`,
      [{ text: 'View orders', onPress: () => navigation.navigate('Orders') }, { text: 'OK' }],
    );
  }

  if (lines.length === 0) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <Text style={styles.title}>Cart</Text>
        <EmptyState emoji="🛒" title="Your cart is empty" subtitle="Add some fresh vegetables from the catalogue." />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <Text style={styles.title}>Cart</Text>
      <FlatList
        data={lines}
        keyExtractor={(l) => l.productId}
        contentContainerStyle={{ padding: spacing.lg, paddingBottom: 220 }}
        renderItem={({ item }) => {
          const p = products.find((x) => x.id === item.productId)!;
          return (
            <View style={styles.line}>
              <View style={{ flex: 1 }}>
                <Text style={font.h3}>{item.name}</Text>
                <Text style={font.small}>{rupee(item.unitPrice)} / {item.unit} · {rupee(item.lineTotal)}</Text>
              </View>
              <QtyStepper value={item.qty} step={p?.step ?? 1} unit={item.unit} onChange={(v) => (v > item.qty ? add(item.productId) : remove(item.productId))} />
            </View>
          );
        }}
      />
      <View style={styles.footer}>
        <Card>
          <View style={styles.deliveryRow}>
            <Text style={font.small}>Delivery</Text>
            {delivery === 'next_day'
              ? <Badge text="NEXT-DAY (WHOLESALE)" tone="business" />
              : <Badge text="SAME-DAY" tone="success" />}
          </View>
          {addrText ? <Text style={[font.small, { marginTop: 6 }]} numberOfLines={2}>📍 {addrText}</Text> : null}
          <View style={styles.totalRow}>
            <Text style={font.h3}>Subtotal</Text>
            <Text style={[font.h2, { color: colors.primary }]}>{rupee(subtotal)}</Text>
          </View>
          <Button title={placing ? 'Placing…' : 'Place order'} onPress={placeOrder} loading={placing} />
        </Card>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  title: { ...font.h2, paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
  line: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderRadius: 14, padding: spacing.md, marginBottom: spacing.md, borderWidth: 1, borderColor: colors.line },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: spacing.lg },
  deliveryRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  totalRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginVertical: spacing.md },
});
