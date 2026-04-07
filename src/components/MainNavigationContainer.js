import { View, Text } from 'react-native'
import React from 'react'
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// Screens
import LoginScreen from '../screens/LoginScreen';
import SplashScreen from '../screens/SplashScreen';
import Customertab from '../components/CustomerTab';
import VendorTab from '../components/VendorTab';
import ProfileDetail from '../vendorScreens/ProfileDetail';
import RFQItemDetail from '../vendorScreens/RFQItemDetail';
import SubmitQuotation from '../vendorScreens/SubmitQuotation';
import OrderDetail from '../vendorScreens/OrderDetail';
import PDFViewer from '../vendorScreens/PDFViewer';
import MainOrdersDetail from '../vendorScreens/MainOrdersDetail';
import PurchaseOrderShipmentPDF from '../vendorScreens/PurchaseOrderShipmentPDF';
const Stack = createNativeStackNavigator();
const MainNavigationContainer = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{headerShown:false}}>
        <Stack.Screen name='SplashScreen' component={SplashScreen} />
        <Stack.Screen name='LoginScreen' component={LoginScreen}/>
        <Stack.Screen name='CustomerTab' component={Customertab} />
        <Stack.Screen name='VendorTab' component={VendorTab}  />
        <Stack.Screen name='RFQItemDetail' component={RFQItemDetail} />
        <Stack.Screen name='SubmitQuotation' component={SubmitQuotation}/>
        <Stack.Screen name='OrderDetail' component={OrderDetail}/>
        <Stack.Screen name='PDFViewer' component={PDFViewer}/>
        <Stack.Screen name='MainOrdersDetail' component={MainOrdersDetail} />
        <Stack.Screen name='PurchaseOrderShipmentPDF' component={PurchaseOrderShipmentPDF} />
        <Stack.Screen name='ProfileDetail' component={ProfileDetail}  />
      </Stack.Navigator>
    </NavigationContainer>
  )
}

export default MainNavigationContainer