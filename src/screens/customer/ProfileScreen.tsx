import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Badge, Button, Card, Field } from '../../components/ui';
import { detectAddress } from '../../services/location';
import { useSession } from '../../state/SessionContext';
import { colors, font, spacing } from '../../theme';
import { Address } from '../../types';

const uid = (p: string) => `${p}_${Date.now().toString(36)}`;

export default function ProfileScreen() {
  const { customer, addAddress, adminLogin } = useSession();
  const [adding, setAdding] = useState(false);
  const [pinMode, setPinMode] = useState(false);
  const [pin, setPin] = useState('');
  const [addr, setAddr] = useState<Partial<Address>>({ label: 'Home' });
  const [busy, setBusy] = useState(false);

  if (!customer) return null;

  async function useGps() {
    setBusy(true);
    const r = await detectAddress();
    setBusy(false);
    if (r) setAddr((a) => ({ ...a, line1: a.line1 || r.line1, locality: r.locality, city: r.city, pincode: r.pincode, lat: r.lat, lng: r.lng }));
    else Alert.alert('Location unavailable', 'Enter the address manually.');
  }

  async function saveAddr() {
    if (!addr.line1 || !addr.locality || !addr.city || !/^\d{6}$/.test(addr.pincode || '')) {
      Alert.alert('Incomplete', 'Fill house, locality, city and a 6-digit pincode.');
      return;
    }
    await addAddress({ id: uid('addr'), label: addr.label || 'Home', line1: addr.line1!, locality: addr.locality!, city: addr.city!, pincode: addr.pincode!, landmark: addr.landmark, lat: addr.lat, lng: addr.lng });
    setAdding(false);
    setAddr({ label: 'Home' });
  }

  function tryAdmin() {
    if (adminLogin(pin)) { setPinMode(false); setPin(''); }
    else Alert.alert('Wrong PIN', 'Shopkeeper PIN is incorrect.');
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 60 }}>
        <Text style={styles.title}>Profile</Text>
        <Card style={{ marginBottom: spacing.lg }}>
          <Text style={font.h2}>{customer.businessName || customer.name}</Text>
          <Text style={font.small}>📱 {customer.phone}</Text>
          <View style={{ marginTop: spacing.sm }}>
            {customer.type === 'business' ? <Badge text="HOTEL / RESTAURANT · WHOLESALE · NEXT-DAY" tone="business" /> : <Badge text="HOUSEHOLD · RETAIL · SAME-DAY" tone="success" />}
          </View>
        </Card>

        <Text style={styles.section}>Addresses</Text>
        {customer.addresses.map((a) => (
          <Card key={a.id} style={{ marginBottom: spacing.md }}>
            <Text style={font.h3}>{a.label}</Text>
            <Text style={font.small}>{a.line1}, {a.locality}, {a.city} {a.pincode}</Text>
            {a.landmark ? <Text style={font.tiny}>Near {a.landmark}</Text> : null}
          </Card>
        ))}

        {adding ? (
          <Card style={{ marginBottom: spacing.lg }}>
            <Button title={busy ? 'Locating…' : '📍 Use my current location'} variant="secondary" onPress={useGps} loading={busy} style={{ marginBottom: spacing.md }} />
            <Field label="Label" value={addr.label} onChangeText={(t) => setAddr((a) => ({ ...a, label: t }))} placeholder="Home / Shop" />
            <Field label="Flat / House / Building" value={addr.line1} onChangeText={(t) => setAddr((a) => ({ ...a, line1: t }))} />
            <Field label="Locality" value={addr.locality} onChangeText={(t) => setAddr((a) => ({ ...a, locality: t }))} />
            <Field label="City" value={addr.city} onChangeText={(t) => setAddr((a) => ({ ...a, city: t }))} />
            <Field label="Pincode" value={addr.pincode} onChangeText={(t) => setAddr((a) => ({ ...a, pincode: t.replace(/\D/g, '').slice(0, 6) }))} keyboardType="number-pad" />
            <View style={styles.row}><Button title="Cancel" variant="ghost" onPress={() => setAdding(false)} style={{ flex: 1 }} /><Button title="Save address" onPress={saveAddr} style={{ flex: 2 }} /></View>
          </Card>
        ) : (
          <Button title="+ Add address" variant="secondary" onPress={() => setAdding(true)} style={{ marginBottom: spacing.xl }} />
        )}

        <Text style={styles.section}>Shop</Text>
        {pinMode ? (
          <Card>
            <Field label="Shopkeeper PIN" value={pin} onChangeText={setPin} keyboardType="number-pad" secureTextEntry placeholder="••••" hint="Default PIN for the first cut is 1234." />
            <View style={styles.row}><Button title="Cancel" variant="ghost" onPress={() => setPinMode(false)} style={{ flex: 1 }} /><Button title="Enter admin" onPress={tryAdmin} style={{ flex: 2 }} /></View>
          </Card>
        ) : (
          <Button title="🔑 Shopkeeper login" variant="ghost" onPress={() => setPinMode(true)} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  title: { ...font.h2, marginBottom: spacing.md },
  section: { ...font.small, fontWeight: '700', color: colors.muted, textTransform: 'uppercase', marginBottom: spacing.sm, marginTop: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.sm },
});
