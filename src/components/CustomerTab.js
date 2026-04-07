import {Text} from 'react-native'
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useColorScheme } from 'react-native';
import { lightTheme, darkTheme } from '../theme/theme';

import Feather from 'react-native-vector-icons/Feather';
// Screens
import Home from '../customerScreens/Home';
import Profile from '../customerScreens/Profile';

const Tab = createBottomTabNavigator();

const TabNavigator = () => {

  const colorScheme = useColorScheme();
    const theme = colorScheme === 'light' ? lightTheme : darkTheme;
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: theme.tabbackgroung,
        },
        tabBarHideOnKeyboard:true
      }}
    >
      <Tab.Screen
        name="Home"
        component={Home}
        options={{
          tabBarIcon: ({ focused }) => (
            <Feather name="home" size={28} color={focused ? '#1e90ff' : '#fff'} />
          ),
          tabBarLabel: ({ focused }) => (
            <Text style={{ color: focused ? '#1e90ff' : '#fff', fontSize: 10 }}>
              Home
            </Text>
          ),
        }}
      />

      <Tab.Screen
        name="Profile"
        component={Profile}
        options={{
          tabBarIcon: ({ focused }) => (
            <Feather
              name="user"
              size={28}
              color={focused ? '#1e90ff' : '#fff'}
            />
          ),
          tabBarLabel: ({ focused }) => (
            <Text style={{ color: focused ? '#1e90ff' : '#fff', fontSize: 10 }}>
              Profile
            </Text>
          ),
        }}
      />
    </Tab.Navigator>
  );
};

export default TabNavigator;