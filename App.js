import React from 'react'
import MainNavigationContainer from './src/components/MainNavigationContainer';
import SplashScreen from './src/screens/SplashScreen';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import GraphScreen from './src/vendorScreens/GraphScreen';
const App = () => {
  return (
    <MainNavigationContainer/>
  )
}

export default App