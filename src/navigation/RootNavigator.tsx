import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { useCart } from '../state/CartContext';
import { useSession } from '../state/SessionContext';
import { colors } from '../theme';
import InventoryScreen from '../screens/admin/InventoryScreen';
import AdminOrdersScreen from '../screens/admin/AdminOrdersScreen';
import ReportsScreen from '../screens/admin/ReportsScreen';
import CatalogScreen from '../screens/customer/CatalogScreen';
import CartScreen from '../screens/customer/CartScreen';
import OnboardingScreen from '../screens/customer/OnboardingScreen';
import OrdersScreen from '../screens/customer/OrdersScreen';
import ProfileScreen from '../screens/customer/ProfileScreen';

const Tab = createBottomTabNavigator();

const icon = (emoji: string) => ({ focused }: { focused: boolean }) => (
  <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.45 }}>{emoji}</Text>
);

const tabScreenOptions = {
  headerShown: false,
  tabBarActiveTintColor: colors.primary,
  tabBarInactiveTintColor: colors.faint,
  tabBarStyle: { borderTopColor: colors.line, height: 58, paddingBottom: 6, paddingTop: 6 },
  tabBarLabelStyle: { fontSize: 11, fontWeight: '600' as const },
};

function CustomerTabs() {
  const { count } = useCart();
  return (
    <Tab.Navigator screenOptions={tabScreenOptions}>
      <Tab.Screen name="Shop" component={CatalogScreen} options={{ tabBarIcon: icon('🥬') }} />
      <Tab.Screen name="Cart" component={CartScreen} options={{ tabBarIcon: icon('🛒'), tabBarBadge: count || undefined }} />
      <Tab.Screen name="Orders" component={OrdersScreen} options={{ tabBarIcon: icon('📦') }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ tabBarIcon: icon('👤') }} />
    </Tab.Navigator>
  );
}

function AdminTabs() {
  const { exitAdmin } = useSession();
  return (
    <Tab.Navigator screenOptions={tabScreenOptions}>
      <Tab.Screen name="Inventory" component={InventoryScreen} options={{ tabBarIcon: icon('📋') }} />
      <Tab.Screen name="Queue" component={AdminOrdersScreen} options={{ tabBarIcon: icon('🧾') }} />
      <Tab.Screen name="Reports" component={ReportsScreen} options={{ tabBarIcon: icon('📊') }} />
      <Tab.Screen
        name="Exit"
        component={InventoryScreen}
        options={{ tabBarIcon: icon('🚪') }}
        listeners={{ tabPress: (e) => { e.preventDefault(); exitAdmin(); } }}
      />
    </Tab.Navigator>
  );
}

export default function RootNavigator() {
  const { loading, onboarded, role } = useSession();

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
        <Text style={{ fontSize: 40 }}>🥬</Text>
        <ActivityIndicator color={colors.primary} style={{ marginTop: 12 }} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {role === 'admin' ? <AdminTabs /> : onboarded ? <CustomerTabs /> : <OnboardingScreen />}
    </NavigationContainer>
  );
}
