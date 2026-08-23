import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Chip, Field } from '../../components/ui';
import { detectAddress } from '../../services/location';
import { useSession } from '../../state/SessionContext';
import { colors, font, spacing } from '../../theme';
import { Address, Customer, CustomerType } from '../../types';

const uid = (p: string) => `${p}_${Date.now().toString(36)}`;

export default function OnboardingScreen() {
  const { saveCustomer } = useSession();
  const [step, setStep] = useState(0);
  const [busyGps, setBusyGps] = useState(false);

  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [type, setType] = useState<CustomerType>('retail');
  const [businessName, setBusinessName] = useState('');

  const [addr, setAddr] = useState<Partial<Address>>({ label: 'Home' });

  const phoneOk = /^\d{10}$/.test(phone);
  const nameOk = name.trim().length >= 2 && (type === 'retail' || businessName.trim().length >= 2);
  const addrOk = !!addr.line1 && !!addr.locality && !!addr.city && /^\d{6}$/.test(addr.pincode || '');

  async function useGps() {
    setBusyGps(true);
    const r = await detectAddress();
    setBusyGps(false);
    if (!r) {
      Alert.alert('Location unavailable', 'Please allow location, or enter your address manually.');
      return;
    }
    setAddr((a) => ({ ...a, line1: a.line1 || r.line1, locality: r.locality, city: r.city, pincode: r.pincode, lat: r.lat, lng: r.lng }));
  }

  async function finish() {
    const customer: Customer = {
      id: uid('cust'),
      phone,
      name: name.trim(),
      type,
      businessName: type === 'business' ? businessName.trim() : undefined,
      addresses: [{
        id: uid('addr'), label: addr.label || 'Home', line1: addr.line1!, locality: addr.locality!,
        city: addr.city!, pincode: addr.pincode!, landmark: addr.landmark, lat: addr.lat, lng: addr.lng,
      }],
      createdAt: new Date().toISOString(),
    };
    await saveCustomer(customer);
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Text style={styles.logo}>🥬 VegeExpress</Text>
          <Text style={[font.small, { marginBottom: spacing.xl }]}>Fresh vegetables, delivered.</Text>

          <View style={styles.dots}>
            {[0, 1, 2].map((i) => (
              <View key={i} style={[styles.dot, i <= step && { backgroundColor: colors.primary, width: 22 }]} />
            ))}
          </View>

          {step === 0 && (
            <View>
              <Text style={font.h2}>What's your number?</Text>
              <Text style={[font.small, { marginBottom: spacing.lg }]}>We'll use it to identify you and reach you about orders.</Text>
              <Field
                label="Mobile number"
                value={phone}
                onChangeText={(t) => setPhone(t.replace(/\D/g, '').slice(0, 10))}
                keyboardType="number-pad"
                placeholder="10-digit mobile"
                hint="OTP verification will be added with the backend — for now this identifies you."
              />
              <Button title="Continue" onPress={() => setStep(1)} disabled={!phoneOk} />
            </View>
          )}

          {step === 1 && (
            <View>
              <Text style={font.h2}>Tell us about you</Text>
              <Text style={[font.small, { marginBottom: spacing.lg }]}>Hotels &amp; restaurants get wholesale prices and next-day delivery.</Text>
              <Field label="Your name" value={name} onChangeText={setName} placeholder="Full name" />
              <Text style={styles.subLabel}>You are a…</Text>
              <View style={{ flexDirection: 'row', marginBottom: spacing.md }}>
                <Chip label="🏠 Household" active={type === 'retail'} onPress={() => setType('retail')} />
                <Chip label="🍽️ Hotel / Restaurant" active={type === 'business'} onPress={() => setType('business')} />
              </View>
              {type === 'business' && (
                <Field label="Business name" value={businessName} onChangeText={setBusinessName} placeholder="Restaurant / hotel name" />
              )}
              <View style={styles.row}>
                <Button title="Back" variant="ghost" onPress={() => setStep(0)} style={{ flex: 1 }} />
                <Button title="Continue" onPress={() => setStep(2)} disabled={!nameOk} style={{ flex: 2 }} />
              </View>
            </View>
          )}

          {step === 2 && (
            <View>
              <Text style={font.h2}>Delivery address</Text>
              <Text style={[font.small, { marginBottom: spacing.md }]}>Use your location to fill it in instantly.</Text>
              <Button title={busyGps ? 'Locating…' : '📍 Use my current location'} variant="secondary" onPress={useGps} loading={busyGps} style={{ marginBottom: spacing.lg }} />
              <Field label="Flat / House / Building" value={addr.line1} onChangeText={(t) => setAddr((a) => ({ ...a, line1: t }))} placeholder="e.g. 12, Green Residency" />
              <Field label="Locality / Area" value={addr.locality} onChangeText={(t) => setAddr((a) => ({ ...a, locality: t }))} placeholder="Area / colony" />
              <View style={styles.row2}>
                <View style={{ flex: 2 }}><Field label="City" value={addr.city} onChangeText={(t) => setAddr((a) => ({ ...a, city: t }))} placeholder="City" /></View>
                <View style={{ flex: 1 }}><Field label="Pincode" value={addr.pincode} onChangeText={(t) => setAddr((a) => ({ ...a, pincode: t.replace(/\D/g, '').slice(0, 6) }))} keyboardType="number-pad" placeholder="000000" /></View>
              </View>
              <Field label="Landmark (optional)" value={addr.landmark} onChangeText={(t) => setAddr((a) => ({ ...a, landmark: t }))} placeholder="Near…" />
              <View style={styles.row}>
                <Button title="Back" variant="ghost" onPress={() => setStep(1)} style={{ flex: 1 }} />
                <Button title="Start shopping" onPress={finish} disabled={!addrOk} style={{ flex: 2 }} />
              </View>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  scroll: { padding: spacing.xl, flexGrow: 1 },
  logo: { fontSize: 28, fontWeight: '800', color: colors.primary },
  dots: { flexDirection: 'row', marginBottom: spacing.xl },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.line, marginRight: 6 },
  subLabel: { ...font.small, fontWeight: '600', color: colors.ink, marginBottom: 8 },
  row: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.sm },
  row2: { flexDirection: 'row', gap: spacing.md },
});
