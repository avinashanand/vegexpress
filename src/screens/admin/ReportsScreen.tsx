import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card, Chip } from '../../components/ui';
import { api } from '../../services/api';
import { colors, font, rupee, spacing } from '../../theme';

type Report = Awaited<ReturnType<typeof api.salesReport>>;

export default function ReportsScreen() {
  const [range, setRange] = useState<'today' | 'week'>('today');
  const [rep, setRep] = useState<Report | null>(null);

  const load = useCallback(() => { api.salesReport(range).then(setRep); }, [range]);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}>
        <Text style={font.h2}>Sales reconciliation</Text>
        <View style={styles.filters}>
          <Chip label="Today" active={range === 'today'} onPress={() => setRange('today')} />
          <Chip label="This week" active={range === 'week'} onPress={() => setRange('week')} />
        </View>

        {!rep ? (
          <Text style={font.small}>Loading…</Text>
        ) : (
          <>
            <Card style={styles.hero}>
              <Text style={[font.small, { color: colors.primarySoft }]}>{range === 'today' ? "Today's" : "This week's"} sales</Text>
              <Text style={styles.big}>{rupee(rep.revenue)}</Text>
              <Text style={[font.small, { color: colors.primarySoft }]}>{rep.orders} order{rep.orders === 1 ? '' : 's'} · since {new Date(rep.from).toLocaleDateString('en-IN')}</Text>
            </Card>

            <View style={styles.split}>
              <Card style={{ flex: 1 }}>
                <Text style={styles.k}>Household (retail)</Text>
                <Text style={styles.v}>{rupee(rep.retail.revenue)}</Text>
                <Text style={font.tiny}>{rep.retail.orders} orders</Text>
              </Card>
              <Card style={{ flex: 1 }}>
                <Text style={[styles.k, { color: colors.business }]}>Hotels (bulk)</Text>
                <Text style={styles.v}>{rupee(rep.business.revenue)}</Text>
                <Text style={font.tiny}>{rep.business.orders} orders</Text>
              </Card>
            </View>

            <Text style={styles.section}>Top items</Text>
            {rep.topItems.length === 0 ? (
              <Text style={font.small}>No sales in this period yet.</Text>
            ) : (
              <Card>
                {rep.topItems.map((it, i) => (
                  <View key={it.name} style={[styles.itemRow, i > 0 && styles.itemBorder]}>
                    <Text style={[font.body, { flex: 1 }]} numberOfLines={1}>{it.name}</Text>
                    <Text style={font.small}>{it.qty} {it.unit}</Text>
                    <Text style={[font.h3, { color: colors.primary, marginLeft: spacing.md }]}>{rupee(it.revenue)}</Text>
                  </View>
                ))}
              </Card>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  filters: { flexDirection: 'row', marginVertical: spacing.md },
  hero: { alignItems: 'center', paddingVertical: spacing.xl, backgroundColor: colors.primary, borderColor: colors.primary },
  big: { fontSize: 40, fontWeight: '800', color: colors.white, marginVertical: 4 },
  split: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.md },
  k: { ...font.small, fontWeight: '700', color: colors.primaryDark },
  v: { ...font.h2, marginVertical: 2 },
  section: { ...font.small, fontWeight: '700', color: colors.muted, textTransform: 'uppercase', marginTop: spacing.xl, marginBottom: spacing.sm },
  itemRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.md },
  itemBorder: { borderTopWidth: 1, borderTopColor: colors.line },
});

// The `Text` colour override for the hero card children needs white; RN doesn't cascade,
// so hero labels use font.small (dark) intentionally sit on the green via explicit styles above.
