import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Badge, Chip, QtyStepper } from '../../components/ui';
import { api } from '../../services/api';
import { useCart } from '../../state/CartContext';
import { useProducts } from '../../state/ProductsContext';
import { useSession } from '../../state/SessionContext';
import { colors, font, radius, rupee, shadow, spacing } from '../../theme';
import { Product, priceFor } from '../../types';

export default function CatalogScreen() {
  const { products } = useProducts();
  const { customer } = useSession();
  const { qtys, add, remove } = useCart();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<string>('All');

  const type = customer?.type ?? 'retail';
  const cats = ['All', ...api.categories()];

  const list = useMemo(
    () =>
      products.filter(
        (p) => (cat === 'All' || p.category === cat) && p.name.toLowerCase().includes(q.trim().toLowerCase()),
      ),
    [products, cat, q],
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.hi}>Hi {customer?.name?.split(' ')[0] || 'there'} 👋</Text>
        {type === 'business' ? <Badge text="WHOLESALE PRICING" tone="business" /> : <Badge text="RETAIL" tone="success" />}
      </View>
      <TextInput
        style={styles.search}
        placeholder="Search vegetables…"
        placeholderTextColor={colors.faint}
        value={q}
        onChangeText={setQ}
      />
      <View style={styles.chips}>
        <FlatList
          data={cats}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(c) => c}
          renderItem={({ item }) => <Chip label={item} active={cat === item} onPress={() => setCat(item)} />}
          contentContainerStyle={{ paddingHorizontal: spacing.lg }}
        />
      </View>

      <FlatList
        data={list}
        keyExtractor={(p) => p.id}
        contentContainerStyle={{ padding: spacing.lg, paddingBottom: 120 }}
        renderItem={({ item }) => (
          <ProductRow product={item} type={type} qty={qtys[item.id] ?? 0} onAdd={() => add(item.id)} onRemove={() => remove(item.id)} />
        )}
        ListEmptyComponent={<Text style={[font.small, { textAlign: 'center', marginTop: 40 }]}>No vegetables match “{q}”.</Text>}
      />
    </SafeAreaView>
  );
}

function ProductRow({ product, type, qty, onAdd, onRemove }: { product: Product; type: 'retail' | 'business'; qty: number; onAdd: () => void; onRemove: () => void }) {
  const price = priceFor(product, type);
  const out = !product.inStock || product.stockQty <= 0;
  return (
    <View style={[styles.row, out && { opacity: 0.55 }]}>
      <View style={styles.thumb}><Text style={{ fontSize: 30 }}>{product.emoji}</Text></View>
      <View style={{ flex: 1 }}>
        <Text style={font.h3}>{product.name}</Text>
        <Text style={font.small}>{rupee(price)} / {product.unit}</Text>
        {out ? <Badge text="OUT OF STOCK" tone="danger" /> : null}
      </View>
      {out ? null : qty > 0 ? (
        <QtyStepper value={qty} step={product.step} unit={product.unit} onChange={(v) => (v > qty ? onAdd() : onRemove())} />
      ) : (
        <Text style={styles.addBtn} onPress={onAdd}>ADD +</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: spacing.md },
  hi: { ...font.h2 },
  search: { marginHorizontal: spacing.lg, backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, height: 46, paddingHorizontal: spacing.md, fontSize: 15, color: colors.ink },
  chips: { marginTop: spacing.md, marginBottom: spacing.xs, marginHorizontal: -spacing.lg },
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md, marginBottom: spacing.md, borderWidth: 1, borderColor: colors.line, ...shadow },
  thumb: { width: 54, height: 54, borderRadius: radius.md, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center', marginRight: spacing.md },
  addBtn: { color: colors.primary, fontWeight: '800', fontSize: 14, borderWidth: 1.5, borderColor: colors.primary, borderRadius: radius.pill, paddingHorizontal: 16, paddingVertical: 9, overflow: 'hidden' },
});
