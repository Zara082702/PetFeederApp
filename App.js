import React, { useCallback, useEffect, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from './src/theme';
import { loadItems, saveItems, loadPet, savePet, loadMeals, saveMeals } from './src/storage';
import { allergenMatches, todayStr } from './src/utils';
import { RoundButton, ConfirmModal } from './src/components';
import SplashScreen from './src/screens/SplashScreen';
import HomeScreen from './src/screens/HomeScreen';
import DetailScreen from './src/screens/DetailScreen';
import FormScreen from './src/screens/FormScreen';
import InsightsScreen from './src/screens/InsightsScreen';
import PetScreen from './src/screens/PetScreen';

const TABS = ['home', 'insights', 'pet'];

function Shell() {
  const insets = useSafeAreaInsets();
  const [items, setItems] = useState([]);
  const [pet, setPet] = useState({ name: '', allergies: [] });
  const [meals, setMeals] = useState({});
  const [loaded, setLoaded] = useState(false);
  const [pending, setPending] = useState(null); 
  
  const [stack, setStack] = useState([{ name: 'splash' }]);
  const top = stack[stack.length - 1];

  
  useEffect(() => {
    Promise.all([loadItems(), loadPet(), loadMeals()]).then(([i, p, m]) => {
      setItems(i);
      setPet(p);
      setMeals(m);
      setLoaded(true);
    });
  }, []);

  const commit = (next) => {
    setItems(next);
    saveItems(next);
  };

  const changePet = (p) => {
    setPet(p);
    savePet(p);
  };

  
  function applyToday(item) {
    const next = { ...meals, [todayStr()]: { itemId: item.id, name: item.name } };
    setMeals(next);
    saveMeals(next);
  }

  function requestSetToday(item) {
    const bad = allergenMatches(item, pet.allergies);
    if (bad.length > 0) setPending({ item, bad });
    else applyToday(item);
  }

  const push = useCallback((name, id) => setStack((s) => [...s, { name, id }]), []);
  const pop = useCallback(() => setStack((s) => (s.length > 1 ? s.slice(0, -1) : s)), []);
  const goTab = useCallback((name) => setStack([{ name }]), []);

  
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (top.name === 'splash') return true;
      if (stack.length > 1) {
        pop();
        return true;
      }
      if (TABS.includes(top.name) && top.name !== 'home') {
        goTab('home');
        return true;
      }
      return false; 
    });
    return () => sub.remove();
  }, [stack]);

  const current = top.id ? items.find((i) => i.id === top.id) : undefined;
  const todayFood = meals[todayStr()] || null;

  function handleSave(data) {
    if (data.id) {
      commit(items.map((i) => (i.id === data.id ? data : i)));
    } else {
      commit([{ ...data, id: String(Date.now()) }, ...items]);
    }
    pop();
  }

  function handleDelete() {
    commit(items.filter((i) => i.id !== top.id));
    pop();
  }

  let screen = null;
  if (top.name === 'splash') {
    screen = <SplashScreen ready={loaded} onDone={() => goTab('home')} />;
  } else if (top.name === 'home') {
    screen = (
      <HomeScreen
        items={items}
        onOpen={(id) => push('detail', id)}
        onAdd={() => push('form')}
        allergies={pet.allergies}
        todayFood={todayFood}
        onSetToday={requestSetToday}
      />
    );
  } else if (top.name === 'insights') {
    screen = <InsightsScreen items={items} />;
  } else if (top.name === 'pet') {
    screen = <PetScreen pet={pet} meals={meals} onChangePet={changePet} />;
  } else if (top.name === 'detail' && current) {
    screen = (
      <DetailScreen
        key={current.id}
        item={current}
        onBack={pop}
        onEdit={() => push('form', current.id)}
        onDelete={handleDelete}
        allergies={pet.allergies}
        isToday={!!todayFood && todayFood.itemId === current.id}
        onSetToday={() => requestSetToday(current)}
      />
    );
  } else if (top.name === 'form') {
    screen = <FormScreen key={top.id || 'new'} item={current} onSave={handleSave} onCancel={pop} />;
  }

  const showNav = TABS.includes(top.name);
  const petName = pet.name.trim() || 'your pet';

  return (
    <View style={styles.outer}>
      <View style={styles.app}>
        {screen}

        {showNav && (
          <View style={[styles.nav, { bottom: insets.bottom + 16 }]} pointerEvents="box-none">
            <View style={{ flexDirection: 'row' }}>
              <View style={{ marginRight: 12 }}>
                <RoundButton icon="paw" size={56} dark={top.name === 'home'} onPress={() => goTab('home')} />
              </View>
              <View style={{ marginRight: 12 }}>
                <RoundButton
                  icon="stats-chart"
                  size={56}
                  dark={top.name === 'insights'}
                  onPress={() => goTab('insights')}
                />
              </View>
              <RoundButton
                icon="heart"
                size={56}
                dark={top.name === 'pet'}
                dot={pet.allergies.length === 0}
                onPress={() => goTab('pet')}
              />
            </View>
            <RoundButton icon="add" size={64} dark iconSize={30} onPress={() => push('form')} />
          </View>
        )}
      </View>

      <ConfirmModal
        visible={!!pending}
        title="Allergy warning"
        message={
          pending
            ? `${pending.item.name} may contain ${pending.bad.join(', ')}, which ${petName} should avoid. Use it as today's food anyway?`
            : ''
        }
        confirmText="Use anyway"
        onCancel={() => setPending(null)}
        onConfirm={() => {
          applyToday(pending.item);
          setPending(null);
        }}
      />
    </View>
  );
}

export default function App() {
 
  const [fontsLoaded, fontError] = useFonts({
    Ionicons: require('./assets/fonts/Ionicons.ttf'),
    ionicons: require('./assets/fonts/Ionicons.ttf'),
  });
  if (!fontsLoaded && !fontError) return null;

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Shell />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  
  outer: { flex: 1, backgroundColor: '#E2E2E8', alignItems: 'center' },
  app: { flex: 1, width: '100%', maxWidth: 480, backgroundColor: colors.bg, overflow: 'hidden' },
  nav: {
    position: 'absolute',
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
