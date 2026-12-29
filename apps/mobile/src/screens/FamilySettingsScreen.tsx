import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import {
  buildWidgetPayload,
  findNextLunarAnniversaries,
  generateDailySankalpa,
  GLOBAL_CITIES,
} from '@surya/panchang-core';
import { useMobileApp } from '../context/MobileAppContext';

export const FamilySettingsScreen: React.FC = () => {
  const {
    panchangDay,
    location,
    setCityId,
    theme,
    toggleTheme,
    seniorMode,
    toggleSeniorMode,
    profiles,
    addProfile,
    removeProfile,
    palette,
    fs,
    now,
  } = useMobileApp();

  const [script, setScript] = useState<'devanagari' | 'iast' | 'english'>('devanagari');
  const [name, setName] = useState('');
  const [birthDate, setBirthDate] = useState('1995-05-14');

  const sankalpa = useMemo(() => generateDailySankalpa(panchangDay), [panchangDay]);
  const widget = useMemo(() => buildWidgetPayload(panchangDay, now), [panchangDay, now]);
  const anniversaries = useMemo(
    () => findNextLunarAnniversaries(profiles, location, now),
    [profiles, location, now]
  );

  const handleAddProfile = () => {
    if (!name.trim()) return;
    addProfile({
      id: `fam-${Date.now()}`,
      name: name.trim(),
      relation: 'Family',
      birthDateIso: /^\d{4}-\d{2}-\d{2}$/.test(birthDate) ? birthDate : '1995-05-14',
      birthTime: '09:00',
      birthLocationId: location.id,
      janmaNakshatraIndex: 3,
      janmaRashiIndex: 1,
    });
    setName('');
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Auto-Sankalpa */}
      <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
        <Text style={{ color: palette.accent, fontSize: fs(10), fontWeight: '800', letterSpacing: 1 }}>
          DAILY PUJA SANKALPA
        </Text>
        <View style={{ flexDirection: 'row', gap: 6, marginVertical: 8 }}>
          {(['devanagari', 'iast', 'english'] as const).map((s) => (
            <Pressable
              key={s}
              onPress={() => setScript(s)}
              style={[styles.chip, { backgroundColor: script === s ? palette.accentSoft : palette.bgSubtle, borderColor: script === s ? palette.accent : palette.border }]}
            >
              <Text style={{ color: script === s ? palette.accent : palette.muted, fontSize: fs(11), fontWeight: '700', textTransform: 'capitalize' }}>
                {s}
              </Text>
            </Pressable>
          ))}
        </View>
        <Text style={{ color: palette.ink, fontSize: fs(14), lineHeight: fs(22) }}>
          {sankalpa[script]}
        </Text>
        <Pressable
          onPress={() => Share.share({ message: sankalpa[script] })}
          style={[styles.btn, { backgroundColor: palette.accent, marginTop: 10 }]}
        >
          <Text style={{ color: '#fff', fontSize: fs(12), fontWeight: '700' }}>Share / Copy Sankalpa</Text>
        </Pressable>
      </View>

      {/* Home & Lock-Screen Widget Preview (backed by buildWidgetPayload) */}
      <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
        <Text style={{ color: palette.ink, fontSize: fs(16), fontWeight: '800', marginBottom: 8 }}>
          Widget Live Preview (iOS / Android)
        </Text>
        <View style={[styles.widgetBox, { backgroundColor: '#151D31', borderColor: '#334155' }]}>
          <View style={styles.rowBetween}>
            <Text style={{ color: '#FBBF24', fontSize: fs(11), fontWeight: '700' }}>
              {widget.cityName.toUpperCase()} · {widget.moonIlluminationPct}% MOON
            </Text>
            <Text style={{ color: '#94A3B8', fontSize: fs(11) }}>↑ {widget.sunrise}</Text>
          </View>
          <Text style={{ color: '#F8FAFC', fontSize: fs(19), fontWeight: '800', marginTop: 4 }}>
            {widget.tithiName}
          </Text>
          <Text style={{ color: '#CBD5E1', fontSize: fs(12) }}>
            {widget.nakshatraName} · ends {widget.tithiEndsAt}
          </Text>
          <Text style={{ color: '#F87171', fontSize: fs(11), fontWeight: '600', marginTop: 6 }}>
            Rahu Kaal: {widget.rahuKaal}
          </Text>
        </View>
      </View>

      {/* Family Vedic Birthdays */}
      <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
        <Text style={{ color: palette.ink, fontSize: fs(16), fontWeight: '800', marginBottom: 8 }}>
          Family Vedic Birthdays
        </Text>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 10 }}>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Name"
            placeholderTextColor={palette.muted}
            style={[styles.input, { backgroundColor: palette.bgSubtle, borderColor: palette.border, color: palette.ink }]}
          />
          <TextInput
            value={birthDate}
            onChangeText={setBirthDate}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={palette.muted}
            style={[styles.input, { backgroundColor: palette.bgSubtle, borderColor: palette.border, color: palette.ink }]}
          />
        </View>
        <Pressable onPress={handleAddProfile} style={[styles.btn, { backgroundColor: palette.accent }]}>
          <Text style={{ color: '#fff', fontSize: fs(12), fontWeight: '700' }}>+ Add Profile</Text>
        </Pressable>
        {anniversaries.map((item) => (
          <View key={item.profile.id} style={[styles.rowBetween, { borderBottomWidth: 1, borderBottomColor: palette.border, paddingVertical: 8 }]}>
            <View>
              <Text style={{ color: palette.ink, fontSize: fs(13), fontWeight: '700' }}>{item.profile.name}</Text>
              <Text style={{ color: palette.muted, fontSize: fs(11) }}>{item.monthLabel} {item.tithiLabel}</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Text style={{ color: palette.accent, fontSize: fs(12), fontWeight: '700' }}>{item.dateKey}</Text>
              <Pressable onPress={() => removeProfile(item.profile.id)}>
                <Text style={{ color: palette.bad, fontSize: fs(12) }}>✕</Text>
              </Pressable>
            </View>
          </View>
        ))}
      </View>

      {/* Settings & City Quick Picker */}
      <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
        <Text style={{ color: palette.ink, fontSize: fs(16), fontWeight: '800', marginBottom: 10 }}>
          Display & Location
        </Text>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
          <Pressable onPress={toggleTheme} style={[styles.btn, { flex: 1, backgroundColor: palette.bgSubtle, borderWidth: 1, borderColor: palette.border }]}>
            <Text style={{ color: palette.ink, fontSize: fs(12), fontWeight: '700' }}>
              Theme: {theme === 'parchment' ? 'Parchment' : 'Night'}
            </Text>
          </Pressable>
          <Pressable onPress={toggleSeniorMode} style={[styles.btn, { flex: 1, backgroundColor: seniorMode ? palette.accent : palette.bgSubtle, borderWidth: 1, borderColor: palette.border }]}>
            <Text style={{ color: seniorMode ? '#fff' : palette.ink, fontSize: fs(12), fontWeight: '700' }}>
              Aa+ Large: {seniorMode ? 'ON' : 'OFF'}
            </Text>
          </Pressable>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
          {GLOBAL_CITIES.slice(0, 16).map((c) => (
            <Pressable
              key={c.id}
              onPress={() => setCityId(c.id)}
              style={[
                styles.chip,
                {
                  backgroundColor: location.id === c.id ? palette.accentSoft : palette.bgSubtle,
                  borderColor: location.id === c.id ? palette.accent : palette.border,
                },
              ]}
            >
              <Text style={{ color: location.id === c.id ? palette.accent : palette.ink, fontSize: fs(11), fontWeight: '700' }}>
                {c.name}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { padding: 14, gap: 12, paddingBottom: 32 },
  card: { borderWidth: 1, borderRadius: 18, padding: 14 },
  chip: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  btn: { borderRadius: 10, paddingVertical: 9, alignItems: 'center' },
  widgetBox: { borderWidth: 1, borderRadius: 16, padding: 14 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  input: { flex: 1, borderWidth: 1, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 8 },
});
