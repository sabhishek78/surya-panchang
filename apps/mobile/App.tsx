import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { MobileAppProvider, useMobileApp } from './src/context/MobileAppContext';
import { TodayScreen } from './src/screens/TodayScreen';
import { CalendarScreen } from './src/screens/CalendarScreen';
import { FestivalsScreen } from './src/screens/FestivalsScreen';
import { KundaliScreen } from './src/screens/KundaliScreen';
import { FamilySettingsScreen } from './src/screens/FamilySettingsScreen';
import { TabIcon } from './src/components/NativeVisuals';

type TabId = 'today' | 'calendar' | 'festivals' | 'kundali' | 'family';

const TABS: { id: TabId; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: 'calendar', label: 'Calendar' },
  { id: 'festivals', label: 'Festivals' },
  { id: 'kundali', label: 'Kundali' },
  { id: 'family', label: 'Family' },
];

const Shell: React.FC = () => {
  const [tab, setTab] = useState<TabId>('today');
  const { location, theme, toggleTheme, seniorMode, toggleSeniorMode, palette, fs } = useMobileApp();

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: palette.bg }]} edges={['top', 'bottom']}>
      <StatusBar style={theme === 'night' ? 'light' : 'dark'} />

      {/* Top Header */}
      <View style={[styles.header, { borderBottomColor: palette.border, backgroundColor: palette.bg }]}>
        <View>
          <Text style={{ color: palette.ink, fontSize: fs(20), fontWeight: '800' }}>Surya Panchang</Text>
          <Text style={{ color: palette.muted, fontSize: fs(11) }}>{location.name} · Offline · Ad-Free</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <Pressable
            onPress={toggleSeniorMode}
            style={[
              styles.headerBtn,
              {
                backgroundColor: seniorMode ? palette.accent : palette.card,
                borderColor: seniorMode ? palette.accent : palette.border,
              },
            ]}
          >
            <Text style={{ color: seniorMode ? '#fff' : palette.ink, fontSize: 12, fontWeight: '800' }}>Aa+</Text>
          </Pressable>
          <Pressable
            onPress={toggleTheme}
            style={[styles.headerBtn, { backgroundColor: palette.card, borderColor: palette.border }]}
          >
            <Text style={{ color: palette.ink, fontSize: 12, fontWeight: '700' }}>
              {theme === 'parchment' ? '☾' : '☀'}
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Active Screen */}
      <View style={{ flex: 1 }}>
        {tab === 'today' && <TodayScreen />}
        {tab === 'calendar' && <CalendarScreen onSelectDay={() => setTab('today')} />}
        {tab === 'festivals' && <FestivalsScreen onOpenDay={() => setTab('today')} />}
        {tab === 'kundali' && <KundaliScreen />}
        {tab === 'family' && <FamilySettingsScreen />}
      </View>

      {/* Bottom Tab Bar */}
      <View style={[styles.tabBar, { backgroundColor: palette.card, borderTopColor: palette.border }]}>
        {TABS.map((t) => {
          const active = tab === t.id;
          const color = active ? palette.accent : palette.muted;
          return (
            <Pressable key={t.id} onPress={() => setTab(t.id)} style={styles.tabItem}>
              <TabIcon name={t.id} color={color} size={20} />
              <Text style={{ color, fontSize: 10, fontWeight: active ? '800' : '600', marginTop: 2 }}>
                {t.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <MobileAppProvider>
        <Shell />
      </MobileAppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerBtn: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingVertical: 8,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
