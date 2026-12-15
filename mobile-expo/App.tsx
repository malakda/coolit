import React, { useEffect, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';

// Set this to your computer's LAN IP when running the COOLIT backend locally (e.g. http://192.168.1.42:3000)
const API_BASE = 'http://localhost:3000';

type Tab = 'explore' | 'offers' | 'orders' | 'cook' | 'admin';

export default function App() {
  const [tab, setTab] = useState<Tab>('explore');
  const [role, setRole] = useState<'customer' | 'cook' | 'admin'>('customer');
  const [email, setEmail] = useState('camille@coolit.fr');
  const [signedInName, setSignedInName] = useState<string | null>(null);
  const [dishName, setDishName] = useState('Couscous Royal');
  const [offeredPrice, setOfferedPrice] = useState('32');
  const [requests, setRequests] = useState<any[]>([]);
  const [offers, setOffers] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);

  const loadData = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/bootstrap`);
      const data = await res.json();
      setRequests(data.requests || []);
      setOffers(data.offers || []);
      setOrders(data.orders || []);
    } catch {
      // Offline fallback preview
    }
  };

  useEffect(() => {
    if (signedInName) loadData();
  }, [signedInName]);

  const handleDemoLogin = (demoEmail: string, demoRole: 'customer' | 'cook' | 'admin', label: string) => {
    setEmail(demoEmail);
    setRole(demoRole);
    setSignedInName(label);
    setTab(demoRole === 'cook' ? 'cook' : demoRole === 'admin' ? 'admin' : 'explore');
  };

  if (!signedInName) {
    return (
      <SafeAreaView style={styles.authContainer}>
        <StatusBar style="light" />
        <Text style={styles.brand}>COOLIT</Text>
        <Text style={styles.tagline}>Home on a plate · France</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          style={styles.input}
          placeholder="Email"
          placeholderTextColor="#888"
        />
        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={() => handleDemoLogin(email, 'customer', 'Camille Laurent')}
        >
          <Text style={styles.primaryBtnText}>Log in as Customer (Camille)</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.secondaryBtn}
          onPress={() => handleDemoLogin('nadia@coolit.fr', 'cook', 'Chef Nadia Benali')}
        >
          <Text style={styles.secondaryBtnText}>Log in as Verified Cook (Nadia)</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.secondaryBtn}
          onPress={() => handleDemoLogin('admin@coolit.fr', 'admin', 'Admin COOLIT')}
        >
          <Text style={styles.secondaryBtnText}>Log in as Admin</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <Text style={styles.headerBrand}>COOLIT · {signedInName}</Text>
        <TouchableOpacity onPress={() => setSignedInName(null)}>
          <Text style={styles.logout}>Sign out</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.body} contentContainerStyle={{ paddingBottom: 90 }}>
        {tab === 'explore' && (
          <View style={styles.section}>
            <Text style={styles.h2}>Paris 11e · Nearby Verified Cooks</Text>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Post a Request (Name your price)</Text>
              <TextInput value={dishName} onChangeText={setDishName} style={styles.lightInput} />
              <TextInput
                value={offeredPrice}
                onChangeText={setOfferedPrice}
                keyboardType="numeric"
                style={styles.lightInput}
              />
              <TouchableOpacity
                style={styles.primaryBtn}
                onPress={async () => {
                  await fetch(`${API_BASE}/api/requests`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      customerId: 'cust_camille',
                      dishName,
                      cuisine: 'Maghrebi',
                      serviceType: 'cook_for_me',
                      ingredientMode: 'cook_buys_all',
                      ingredientsHave: [],
                      ingredientsMissing: ['Fresh market ingredients'],
                      maxGroceryBudget: 16,
                      portions: 2,
                      allergies: [],
                      diet: [],
                      scheduledDate: new Date().toISOString().slice(0, 10),
                      scheduledTime: '19:30',
                      placeType: 'delivery',
                      recommendedMin: 24,
                      recommendedMax: 38,
                      offeredPrice: Number(offeredPrice) || 28,
                      exactAddress: '14 Rue de la Roquette, Paris',
                      notes: 'Posted from Expo Go',
                      photoUrl: '',
                    }),
                  });
                  await loadData();
                  setTab('offers');
                }}
              >
                <Text style={styles.primaryBtnText}>Post Request (€{offeredPrice})</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {tab === 'offers' && (
          <View style={styles.section}>
            <Text style={styles.h2}>Live Offers ({offers.length})</Text>
            {offers.map((o) => (
              <View key={o.id} style={styles.card}>
                <Text style={styles.cardTitle}>{o.cookName} · €{o.cookingPrice} + €{o.groceryCost}</Text>
                <Text style={styles.muted}>{o.menuDescription}</Text>
              </View>
            ))}
          </View>
        )}

        {tab === 'orders' && (
          <View style={styles.section}>
            <Text style={styles.h2}>Orders ({orders.length})</Text>
            {orders.map((ord) => (
              <View key={ord.id} style={styles.card}>
                <Text style={styles.cardTitle}>{ord.dishName} · {ord.status.toUpperCase()}</Text>
                <Text style={styles.muted}>Total €{ord.totalPaid} · Escrow {ord.paymentStatus}</Text>
              </View>
            ))}
          </View>
        )}

        {tab === 'cook' && (
          <View style={styles.section}>
            <Text style={styles.h2}>Cook Space · Open Requests ({requests.length})</Text>
            {requests.map((r) => (
              <View key={r.id} style={styles.card}>
                <Text style={styles.cardTitle}>{r.dishName} · €{r.offeredPrice}</Text>
                <Text style={styles.muted}>{r.neighborhood} · {r.portions} portions</Text>
              </View>
            ))}
          </View>
        )}

        {tab === 'admin' && (
          <View style={styles.section}>
            <Text style={styles.h2}>Admin Panel</Text>
            <Text style={styles.muted}>Manage cook verification, 15% commission & disputes.</Text>
          </View>
        )}
      </ScrollView>

      <View style={styles.tabBar}>
        {(role === 'cook'
          ? (['cook', 'orders'] as Tab[])
          : role === 'admin'
          ? (['admin', 'orders'] as Tab[])
          : (['explore', 'offers', 'orders'] as Tab[])
        ).map((tKey) => (
          <TouchableOpacity key={tKey} onPress={() => setTab(tKey)} style={styles.tabItem}>
            <Text style={[styles.tabText, tab === tKey && styles.tabActive]}>{tKey.toUpperCase()}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  authContainer: { flex: 1, backgroundColor: '#161514', padding: 24, justifyContent: 'center', gap: 12 },
  brand: { color: '#FFFFFF', fontSize: 36, fontWeight: '800' },
  tagline: { color: '#F4A236', fontSize: 16, marginBottom: 18 },
  input: { backgroundColor: '#262422', color: '#FFFFFF', padding: 14, borderRadius: 12 },
  primaryBtn: { backgroundColor: '#E85D2C', padding: 15, borderRadius: 12, alignItems: 'center' },
  primaryBtnText: { color: '#FFFFFF', fontWeight: '700' },
  secondaryBtn: { backgroundColor: '#262422', padding: 14, borderRadius: 12, alignItems: 'center' },
  secondaryBtnText: { color: '#FFFFFF', fontWeight: '600' },
  container: { flex: 1, backgroundColor: '#FAFAF8' },
  header: { flexDirection: 'row', justifyContent: 'space-between', padding: 16, backgroundColor: '#FFF', borderBottomWidth: 1, borderColor: '#ECE9E2' },
  headerBrand: { fontWeight: '800', fontSize: 16, color: '#161514' },
  logout: { color: '#E85D2C', fontWeight: '600' },
  body: { flex: 1, padding: 16 },
  section: { gap: 12 },
  h2: { fontSize: 20, fontWeight: '700', color: '#161514' },
  card: { backgroundColor: '#FFF', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: '#ECE9E2', gap: 8 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#161514' },
  muted: { fontSize: 13, color: '#666' },
  lightInput: { backgroundColor: '#FAFAF8', borderWidth: 1, borderColor: '#DDD', padding: 12, borderRadius: 10 },
  tabBar: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 14, backgroundColor: '#FFF', borderTopWidth: 1, borderColor: '#ECE9E2' },
  tabItem: { paddingHorizontal: 12, paddingVertical: 4 },
  tabText: { fontSize: 12, fontWeight: '600', color: '#888' },
  tabActive: { color: '#E85D2C' },
});
