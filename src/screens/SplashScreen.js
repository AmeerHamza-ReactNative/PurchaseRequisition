// import { View, Image, Text, ActivityIndicator } from 'react-native';
// import React, { useEffect, useRef } from 'react';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import { useSafeAreaInsets } from 'react-native-safe-area-context';

// const SplashScreen = ({ navigation }) => {
//   const insets = useSafeAreaInsets();
//   const hasNavigated = useRef(false);

//   useEffect(() => {
//     const checkLoginStatus = async () => {
//       try {
//         const token = await AsyncStorage.getItem('authToken');

//         if (hasNavigated.current) return;
//         hasNavigated.current = true;

//         if (token) {
//           navigation.replace('VendorTab');   
//         } else {
//           navigation.replace('LoginScreen');
//         }
//       } catch (error) {
//         console.error('Error reading auth token:', error);
//         if (!hasNavigated.current) {
//           hasNavigated.current = true;
//           navigation.replace('LoginScreen');
//         }
//       }
//     };

//     checkLoginStatus();
 
//     const minSplashTimer = setTimeout(() => {
//       if (!hasNavigated.current) {
//         hasNavigated.current = true;
//         navigation.replace('LoginScreen');
//       }
//     }, 1800);

//     return () => clearTimeout(minSplashTimer);
//   }, [navigation]);

//   return (
//     <View
//       style={{
//         flex: 1,
//         justifyContent: 'center',
//         alignItems: 'center',
//         backgroundColor: '#ffffff',
//         paddingTop: insets.top,
//         paddingBottom: insets.bottom,
//       }}
//     >
//       <Image
//         style={{ height: 280, width: 280 }}
//         source={require('../assets/pictures/Dynamiclogo.png')}
//         resizeMode="contain"
//       />
//       <Text style={{ fontSize: 28, fontWeight: 'bold', color: '#0066ff', marginTop: 24 }}>
//         Dynamic Bits
//       </Text>

//       <ActivityIndicator size="large" color="#0066ff" style={{ marginTop: 40 }} />
//     </View>
//   );
// };

// export default SplashScreen;

import { View, Image, Text, ActivityIndicator } from 'react-native';
import React, { useEffect, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const SplashScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const hasNavigated = useRef(false);

  useEffect(() => {
    const checkLoginStatus = async () => {
      try {
        const token = await AsyncStorage.getItem('authToken');
 
        if (hasNavigated.current) return;
        hasNavigated.current = true;

        if (token) { 
          navigation.replace('VendorTab');
        } else { 
          navigation.replace('LoginScreen');
        }
      } catch (error) {
        console.error('Error checking auth token:', error); 
        if (!hasNavigated.current) {
          hasNavigated.current = true;
          navigation.replace('LoginScreen');
        }
      }
    };

    checkLoginStatus();

    const minSplashTimer = setTimeout(() => {
      if (!hasNavigated.current) {
        hasNavigated.current = true;
        navigation.replace('LoginScreen');
      }
    }, 1800); 

    return () => clearTimeout(minSplashTimer);
  }, [navigation]);

  return (
    <View
      style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#ffffff', 
        paddingTop: insets.top,
        paddingBottom: insets.bottom,
      }}
    >
      <Image
        style={{ height: 300, width: 300 }}
        source={require('../assets/pictures/Dynamiclogo.png')}
      />
      <Text
        style={{
          fontSize: 28,
          fontWeight: 'bold',
          color: '#01017e',
          marginTop: 24,
        }}
      >
        Dynamic Bits
      </Text>

      <ActivityIndicator
        size="large"
        color="#0066ff"
        style={{ marginTop: 40 }}
      />
    </View>
  );
};

export default SplashScreen;