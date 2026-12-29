import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { computeYearFestivals, formatTimeInTz, type FestivalEvent } from '@surya/panchang-core';
import { useMobileApp } from '../context/MobileAppContext';

export const FestivalsScreen: React.FC<{ onOpenDay: () => void }> = ({ onOpenDay }) => {
  const { location, options, sampradaya, setSampradaya, setDateKey, palette, fs } = useMobileApp();
  const [filter, setFilter] = useState<'all' | FestivalEvent['category']>('all');

  const events = useMemo(() => computeYearFestivals(2026, location, options), [location, options]);
  const shown = useMemo(
    () => (filter === 'all' ? events : events.filter((e) => e.category === filter)),
    [events, filter]
  );

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.rowBetween}>
        <Text style={{ color: palette.ink, fontSize: fs(20), fontWeight: '800' }}>Festivals 2026</Text>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {(['smarta', 'vaishnava'] as const).map((s) => (
            <Pressable
              key={s}
              onPress={() => setSampradaya(s)}
              style={[
                styles.chip,
                {
                  backgroundColor: sampradaya === s ? palette.accent : palette.card,
                  borderColor: sampradaya === s ? palette.accent : palette.border,
                },
              ]}
            >
              <Text style={{ color: sampradaya === s ? '#fff' : palette.muted, fontSize: fs(11), fontWeight: '700', textTransform: 'capitalize' }}>
                {s}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
        {(['all', 'major', 'ekadashi', 'vrat', 'sankranti'] as const).map((cat) => (
          <Pressable
            key={cat}
            onPress={() => setFilter(cat)}
            style={[
              styles.chip,
              {
                backgroundColor: filter === cat ? palette.accentSoft : palette.card,
                borderColor: filter === cat ? palette.accent : palette.border,
              },
            ]}
          >
            <Text style={{ color: filter === cat ? palette.accent : palette.muted, fontSize: fs(11), fontWeight: '700', textTransform: 'capitalize' }}>
              {cat}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {shown.map((ev) => (
        <Pressable
          key={`${ev.id}-${ev.dateKey}`}
          onPress={() => {
            setDateKey(ev.dateKey);
            onOpenDay();
          }}
          style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}
        >
          <View style={styles.rowBetween}>
            <Text style={{ color: palette.ink, fontSize: fs(15), fontWeight: '800', flex: 1 }}>{ev.name}</Text>
            <Text style={{ color: palette.accent, fontSize: fs(12), fontWeight: '700' }}>{ev.dateKey}</Text>
          </View>
          <Text style={{ color: palette.muted, fontSize: fs(12), marginTop: 4 }}>{ev.description}</Text>
          <Text style={{ color: palette.muted, fontSize: fs(10), marginTop: 4 }}>{ev.nirnayaNote}</Text>
          {ev.paranaWindow && (
            <Text style={{ color: palette.good, fontSize: fs(11), fontWeight: '700', marginTop: 4 }}>
              Parana: {formatTimeInTz(ev.paranaWindow.start, location.ianaTimezone)} – {formatTimeInTz(ev.paranaWindow.end, location.ianaTimezone)}
            </Text>
          )}
        </Pressable>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { padding: 14, gap: 10, paddingBottom: 32 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  chip: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  card: { borderWidth: 1, borderRadius: 16, padding: 14 },
});
