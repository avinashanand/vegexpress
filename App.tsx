import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import RootNavigator from './src/navigation/RootNavigator';
import { CartProvider } from './src/state/CartContext';
import { ProductsProvider } from './src/state/ProductsContext';
import { SessionProvider } from './src/state/SessionContext';

// Provider order matters: Cart derives prices from Products + Session, so it sits inside both.
export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <SessionProvider>
        <ProductsProvider>
          <CartProvider>
            <RootNavigator />
          </CartProvider>
        </ProductsProvider>
      </SessionProvider>
    </SafeAreaProvider>
  );
}
