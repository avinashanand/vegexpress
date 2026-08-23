import React, { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Badge, Button, Field } from '../../components/ui';
import { useProducts } from '../../state/ProductsContext';
import { colors, font, radius, rupee, spacing } from '../../theme';
import { Product, Unit } from '../../types';

export default function InventoryScreen() {
  const { products, saveProduct, addProduct, setOutOfStock } = useProducts();
  const [editing, setEditing] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={font.h2}>Inventory</Text>
        <Button title={adding ? 'Close' : '+ Product'} variant={adding ? 'ghost' : 'secondary'} onPress={() => setAdding((a) => !a)} style={{ height: 40 }} />
      </View>

      {adding && <AddProductForm onAdd={async (p) => { await addProduct(p); setAdding(false); }} />}

      <FlatList
        data={products}
        keyExtractor={(p) => p.id}
        contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Pressable style={styles.row} onPress={() => setEditing(editing === item.id ? null : item.id)}>
              <Text style={{ fontSize: 26, marginRight: spacing.md }}>{item.emoji}</Text>
              <View style={{ flex: 1 }}>
                <Text style={font.h3}>{item.name}</Text>
                <Text style={font.small}>Retail {rupee(item.retailPrice)} · Bulk {rupee(item.bulkPrice)} / {item.unit}</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                {item.inStock ? <Badge text={`${item.stockQty} ${item.unit}`} tone="success" /> : <Badge text="OUT" tone="danger" />}
              </View>
            </Pressable>

            {editing === item.id && <EditRow product={item} onSave={saveProduct} onToggle={(out) => setOutOfStock(item.id, out)} />}
          </View>
        )}
      />
    </SafeAreaView>
  );
}

function EditRow({ product, onSave, onToggle }: { product: Product; onSave: (p: Product) => Promise<void>; onToggle: (out: boolean) => Promise<void> }) {
  const [retail, setRetail] = useState(String(product.retailPrice));
  const [bulk, setBulk] = useState(String(product.bulkPrice));
  const [stock, setStock] = useState(String(product.stockQty));

  return (
    <View style={styles.editor}>
      <View style={styles.editRow}>
        <View style={{ flex: 1 }}><Field label="Retail ₹" value={retail} onChangeText={setRetail} keyboardType="decimal-pad" /></View>
        <View style={{ flex: 1 }}><Field label="Bulk ₹" value={bulk} onChangeText={setBulk} keyboardType="decimal-pad" /></View>
        <View style={{ flex: 1 }}><Field label="Stock" value={stock} onChangeText={setStock} keyboardType="decimal-pad" /></View>
      </View>
      <View style={styles.toggleRow}>
        <Text style={font.small}>Available for sale</Text>
        <Switch value={product.inStock} onValueChange={(v) => onToggle(!v)} trackColor={{ true: colors.primary }} />
      </View>
      <Button
        title="Save changes"
        onPress={() => onSave({ ...product, retailPrice: Number(retail) || 0, bulkPrice: Number(bulk) || 0, stockQty: Number(stock) || 0, inStock: (Number(stock) || 0) > 0 && product.inStock })}
      />
    </View>
  );
}

const UNITS: Unit[] = ['kg', 'g', 'piece', 'bunch', 'dozen'];
function AddProductForm({ onAdd }: { onAdd: (p: Omit<Product, 'id' | 'updatedAt' | 'inStock'>) => Promise<void> }) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Vegetables');
  const [unit, setUnit] = useState<Unit>('kg');
  const [retail, setRetail] = useState('');
  const [bulk, setBulk] = useState('');
  const [stock, setStock] = useState('');

  const ok = name.trim() && Number(retail) > 0 && Number(bulk) > 0;
  return (
    <View style={[styles.card, { margin: spacing.lg, marginBottom: 0 }]}>
      <Field label="Name" value={name} onChangeText={setName} placeholder="e.g. Beetroot (Chukandar)" />
      <View style={styles.editRow}>
        <View style={{ flex: 1 }}><Field label="Retail ₹" value={retail} onChangeText={setRetail} keyboardType="decimal-pad" /></View>
        <View style={{ flex: 1 }}><Field label="Bulk ₹" value={bulk} onChangeText={setBulk} keyboardType="decimal-pad" /></View>
        <View style={{ flex: 1 }}><Field label="Stock" value={stock} onChangeText={setStock} keyboardType="decimal-pad" /></View>
      </View>
      <Text style={[font.small, { fontWeight: '600', marginBottom: 6 }]}>Unit</Text>
      <View style={styles.units}>
        {UNITS.map((u) => (
          <Pressable key={u} onPress={() => setUnit(u)} style={[styles.unit, unit === u && { backgroundColor: colors.primary }]}>
            <Text style={[font.small, unit === u && { color: colors.white, fontWeight: '700' }]}>{u}</Text>
          </Pressable>
        ))}
      </View>
      <Button
        title="Add product"
        disabled={!ok}
        onPress={() => onAdd({ name: name.trim(), category, unit, retailPrice: Number(retail), bulkPrice: Number(bulk), step: unit === 'kg' ? 0.5 : 1, emoji: '🥬', stockQty: Number(stock) || 0 })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
  card: { backgroundColor: colors.surface, borderRadius: 14, marginBottom: spacing.md, borderWidth: 1, borderColor: colors.line, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', padding: spacing.md },
  editor: { borderTopWidth: 1, borderTopColor: colors.line, padding: spacing.md, backgroundColor: colors.bg },
  editRow: { flexDirection: 'row', gap: spacing.sm },
  toggleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.md },
  units: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md },
  unit: { paddingHorizontal: spacing.md, paddingVertical: 7, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.line },
});
