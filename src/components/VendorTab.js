import {Text} from 'react-native'
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useColorScheme } from 'react-native';
import { lightTheme, darkTheme } from '../theme/theme';

import Feather from 'react-native-vector-icons/Feather';
import AntDesign from 'react-native-vector-icons/AntDesign';
import FontAwesome6 from 'react-native-vector-icons/FontAwesome6';
import Entypo from 'react-native-vector-icons/Entypo';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

// Screens
import Home from '../vendorScreens/Home';
import Profile from '../vendorScreens/Profile';
import Orders from '../vendorScreens/Orders';
import DashBoard from '../vendorScreens/DashBoard';
const Tab = createBottomTabNavigator();

const VendorTab = () => {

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
        name="DashBoard"
        component={DashBoard}
        options={{
          tabBarIcon: ({ focused }) => (
            <MaterialIcons name="dashboard" size={28} color={focused ? '#1e90ff' : '#fff'} />
          ),
          tabBarLabel: ({ focused }) => (
            <Text style={{ color: focused ? '#1e90ff' : '#fff', fontSize: 12, lineHeight:12 }}>
              DashBoard
            </Text>
          ),
        }}
      />

      <Tab.Screen
        name="Home"
        component={Home}
        options={{
          tabBarIcon: ({ focused }) => (
            <FontAwesome6 name="file-invoice" size={26} color={focused ? '#1e90ff' : '#fff'} />
          ),
          tabBarLabel: ({ focused }) => (
            <Text style={{ color: focused ? '#1e90ff' : '#fff', fontSize: 12, lineHeight:14 }}>
              RFQ
            </Text>
          ),
        }}
      />

      <Tab.Screen
        name="Orders"
        component={Orders}
        options={{
          tabBarIcon: ({ focused }) => (
            <Entypo name="shopping-cart" size={28} color={focused ? '#1e90ff' : '#fff'} />
          ),
          tabBarLabel: ({ focused }) => (
            <Text style={{ color: focused ? '#1e90ff' : '#fff', fontSize: 12, lineHeight:12 }}>
              Orders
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
            <Text style={{ color: focused ? '#1e90ff' : '#fff', fontSize: 12, lineHeight:12 }}>
              Profile
            </Text>
          ),
        }}
      />
    </Tab.Navigator>
  );
};

export default VendorTab;