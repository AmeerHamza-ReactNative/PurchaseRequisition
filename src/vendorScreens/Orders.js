// import { ActivityIndicator, FlatList, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
// import React, { useCallback, useEffect, useState } from 'react';
// import { useSafeAreaInsets } from 'react-native-safe-area-context';
// import { useColorScheme } from 'react-native';
// import { lightTheme, darkTheme } from '../theme/theme';
// import Entypo from 'react-native-vector-icons/Entypo';
// import axios from 'axios';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import LinearGradient from 'react-native-linear-gradient';
// import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
// import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
// import { useFocusEffect } from '@react-navigation/native';

// const Orders = ({ navigation }) => {
//   const insets = useSafeAreaInsets();
//   const colorScheme = useColorScheme();
//   const theme = colorScheme === 'light' ? lightTheme : darkTheme;

//   const [loading, setLoading] = useState(false);
//   const [orders, setOrders] = useState([]);
//   const [Stats, setStats] = useState(null);

//   useFocusEffect(
//     useCallback(()=> {
//       getData();
//     },[])
//   )

//   const getData = async () => {
//     try {
//       setLoading(true);
//       const token = await AsyncStorage.getItem('authToken');

//       const response = await axios.get(
//         'https://procurement.itwork.center/api/vendor/purchase-orders',
//         {
//           headers: { Authorization: `Bearer ${token}` },
//         }
//       );

//       setOrders(response.data.data.orders.data || []);
//       // console.log('Stats:',response.data.data.stats);
//       setStats(response.data.data.stats);
//       // console.log('Orders Screen :', response.data.data.orders.data);
//     } catch (error) {
//       console.log('Orders Error:', error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const getStatusStyle = (status) => {
//     switch (status?.toLowerCase()) {
//       case 'pending':
//         return { bg: '#FFF4D6', text: '#9A6B00' };
//       case 'shipped':
//         return { bg: '#E0EDFF', text: '#1D4ED8' };
//       case 'partially_shipped':
//         return { bg: '#FFEBE0', text: '#D97706' };
//       case 'completed':
//         return { bg: '#D1FAE5', text: '#065F46' };
//       default:
//         return { bg: '#F3F4F6', text: '#374151' };
//     }
//   };

//   if (loading) {
//     return (
//       <View style={[styles.loader, { backgroundColor: theme.background }]}>
//         <ActivityIndicator size="large" color={theme.header} />
//         <Text style={{ color: theme.header, marginTop: 10 }}>Loading...</Text>
//       </View>
//     );
//   }
//   if (!orders || orders === null || Object.keys(orders).length === 0) {
//     return (
//       <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.background }}>
//         <TouchableOpacity
//           style={{ justifyContent: 'center', backgroundColor:theme.tabbackgroung, padding: 10,borderRadius:10 }}
//           onPress={getData}>
//           <Text style={{ fontSize: 18, fontWeight: '500', textAlign: 'center',color:"#fff" }}>Reload</Text>
//         </TouchableOpacity>
//         <Text>Data not Fetched Correctly! Check your connection.</Text>
//       </View>
//     );
//   }

//   return (
//     <View style={[styles.container, { paddingTop: insets.top, backgroundColor: theme.background }]}>

//       <View style={styles.topHeader}>
//         <Entypo name="shopping-cart" size={28} color="#346edf" />
//         <Text style={[styles.title, { color: theme.header }]}>Vendors Orders</Text>
//       </View>

//       <ScrollView
//         horizontal
//         showsHorizontalScrollIndicator={true}
//         style={styles.cardsContainer}
//         contentContainerStyle={styles.cardsContent}
//       >
//         <View style={styles.card}>
//           <View style={[styles.iconContainer, { backgroundColor: '#E0F2FE' }]}>
//             <FontAwesome5 name="file-alt" size={30} color="#0369A1" />
//           </View>
          
//             <Text style={styles.cardLabel}>TOTAL</Text>
//             <Text style={styles.cardValue}>{Stats?.total_orders ?? 0}</Text>
          
//         </View>

//         <View style={styles.card}>
//           <View style={[styles.iconContainer, { backgroundColor: '#FEF3C7' }]}>
//             <FontAwesome5 name="hourglass-half" size={30} color="#D97706" />
//           </View>
          
//             <Text style={styles.cardLabel}>PENDING</Text>
//             <Text style={styles.cardValue}>{Stats?.pending_orders ?? 0}</Text>
          
//         </View>

//         <View style={styles.card}>
//           <View style={[styles.iconContainer, { backgroundColor: '#D1FAE5' }]}>
//             <FontAwesome5 name="check-circle" size={30} color="#10B981" />
//           </View>
           
//             <Text style={styles.cardLabel}>ACCEPTED</Text>
//             <Text style={styles.cardValue}>{Stats?.accepted_orders ?? 0}</Text>
           
//         </View>

//         <View style={styles.card}>
//           <View style={[styles.iconContainer, { backgroundColor: '#DBEAFE' }]}>
//             <MaterialCommunityIcons name="truck-delivery" size={30} color="#1E40AF" />
//           </View>
           
//             <Text style={styles.cardLabel}>SHIPPED</Text>
//             <Text style={styles.cardValue}>{Stats?.shipped_orders ?? 0}</Text>
           
//         </View>

//         <View style={styles.card}>
//           <View style={[styles.iconContainer, { backgroundColor: '#FFEDD5' }]}>
//             <FontAwesome5 name="truck-loading" size={30} color="#EA580C" />
//           </View>
           
//             <Text style={styles.cardLabel}>PART. SHIPPED</Text>
//             <Text style={styles.cardValue}>{Stats?.partially_shipped_orders ?? 0}</Text>
           
//         </View>

//         <View style={styles.card}>
//           <View style={[styles.iconContainer, { backgroundColor: '#F3E8FF' }]}>
//             <FontAwesome5 name="money-bill-wave" size={30} color="#7C3AED" />
//           </View>
           
//             <Text style={styles.cardLabel}>TOTAL VALUE</Text>
//             <Text style={styles.cardValue} >
//               {Stats?.total_value.toLocaleString() ?? 0}
//             </Text>
           
//         </View>
//       </ScrollView>

//       <ScrollView
//         horizontal
//         showsHorizontalScrollIndicator={false}
//         contentContainerStyle={styles.scrollContent}
//       >
//         <View style={{ elevation: 5,paddingBottom:10 }}>
//           <LinearGradient
//             colors={['#1f1c4e', '#4237c6']}
//             start={{ x: 0, y: 0 }}
//             end={{ x: 1, y: 0 }}
//             style={styles.gradientHeader}
//           >
//             <View style={styles.tableHeader}>
//               <Text style={[styles.headerCell, { width: 45, textAlign: 'center' }]}>#</Text>
//               <Text style={[styles.headerCell, { width: 150 }]}>ORDER NUMBER</Text>
//               <Text style={[styles.headerCell, { width: 100, textAlign: 'center' }]}>VENDOR</Text>
//               <Text style={[styles.headerCell, { width: 135 }]}>REQUISITION</Text>
//               <Text style={[styles.headerCell, { width: 115 }]}>ORDER DATE</Text>
//               <Text style={[styles.headerCell, { width: 100, textAlign: 'center' }]}>SHIPMENTS</Text>
//               <Text style={[styles.headerCell, { width: 120, textAlign: 'right' }]}>TOTAL (PKR)</Text>
//               <Text style={[styles.headerCell, { width: 170, textAlign: 'center' }]}>STATUS</Text>
//               <Text style={[styles.headerCell, { width: 110, textAlign: 'center' }]}>ACTION</Text>
//             </View>
//           </LinearGradient>

//           <View style={styles.tableBody}>
//             <FlatList
//               data={orders}
//               keyExtractor={(item) => item.id.toString()}
//               renderItem={({ item, index }) => {
//                 const statusStyle = getStatusStyle(item.status);

//                 return (
//                   <View style={styles.tableRow}>
//                     <Text style={[styles.cell, { width: 45, color: '#6B7280' }]}>
//                       {index + 1}
//                     </Text>

//                     <Text style={[styles.cell, { width: 150, fontWeight: '600', color: '#111827' }]}>
//                       {item.sale_order_number || '—'}
//                     </Text>

//                     <View style={styles.vendorContainer}>
//                       <View style={styles.vendorCircle}>
//                         <Text style={styles.vendorInitial}>U</Text>
//                       </View>
//                       <Text style={styles.vendorName}>{item.vendor?.name || 'user 1'}</Text>
//                     </View>

//                     <View style={styles.requisitionPill}>
//                       <Text style={styles.requisitionText}>
//                         {item.merged_requisition?.number || '—'}
//                       </Text>
//                     </View>

//                     <Text style={[styles.cell, { width: 115, color: '#374151' }]}>
//                       {item.ordered_at ? item.ordered_at.split(' ')[0] : '—'}
//                     </Text>

//                     <View style={styles.shipmentPill}>
//                       <MaterialCommunityIcons name="truck-fast" size={18} color="#1d4ed8" />
//                       <Text style={styles.shipmentText}>
//                         {item.shipments_count || '—'}
//                       </Text>
//                     </View>

//                     <Text style={[styles.cell, {
//                       width: 120,
//                       textAlign: 'right',
//                       color: '#10B981',
//                       fontWeight: '600'
//                     }]}>
//                       {parseFloat(item.total_amount || 0).toLocaleString('en-US', {
//                         minimumFractionDigits: 2,
//                         maximumFractionDigits: 2,
//                       })}
//                     </Text>


//                     <View style={[styles.statusBadge]}>
//                       <View style={{ backgroundColor: statusStyle.bg, padding: 5, borderRadius: 6 }}>
//                         <Text style={[styles.statusText, { color: statusStyle.text }]}>
//                           {item.status ? item.status.replace(/_/g, ' ') : '—'}
//                         </Text>
//                       </View>
//                     </View>


//                     <TouchableOpacity
//                       style={styles.viewButtonContainer}
//                       onPress={() => navigation.navigate('MainOrdersDetail', { id: item.id })}>
//                       <LinearGradient
//                         colors={['#07024d', '#4237c6']}
//                         start={{ x: 0, y: 0 }}
//                         end={{ x: 1, y: 0 }}
//                         style={styles.viewButton}
//                       >
//                         <Entypo name="eye" color="#fff" size={22} />
//                         <Text style={styles.viewButtonText}>View</Text>
//                       </LinearGradient>
//                     </TouchableOpacity>
//                   </View>
//                 );
//               }}
//             />
//           </View>
//         </View>
//       </ScrollView>
//     </View>
//   );
// };

// export default Orders;

// const styles = StyleSheet.create({
//   container: { flex: 1 },
//   topHeader: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 12,
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//   },
//   title: {
//     fontSize: 22,
//     fontWeight: '700',
//   },
//   scrollContent: {
//     paddingHorizontal: 10,
//     paddingBottom: 30,
//   },
//   cardsContainer: {
//     marginBottom: 8,
//   },
//   cardsContent: {
//     paddingHorizontal: 10,
//     gap: 6,
//   },
//   card: {
//     backgroundColor: '#fff',
//     borderRadius: 8,
//     padding: 10,
//     height:140,
//     width:130,
//     elevation:4,
//     alignItems: 'center',
//     gap:5,
//     marginBottom:55,
//     marginTop:5
//   },
//   iconContainer: {
//     padding:5,
//     borderRadius: 8,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   cardValue: {
//     fontSize: 22,
//     fontWeight: '700',
//     color: '#1F2937',
//     marginBottom: 4,
//     textAlign:'center'
//   },
//   cardLabel: {
//     fontSize: 12,
//     fontWeight: '600',
//     color: '#6B7280',
//     textAlign: 'center',
//   },
//   gradientHeader: {
//     borderTopLeftRadius: 12,
//     borderTopRightRadius: 12,
//     overflow: 'hidden',
//     borderLeftWidth: 0.5,
//     borderRightWidth: 0.5,
//     borderRightColor: '#fff',
//     borderLeftColor: '#fff',
//     borderTopColor: '#fff',
//     borderTopWidth: 0.5
//   },
//   tableHeader: {
//     flexDirection: 'row',
//     paddingVertical: 8,
//     paddingHorizontal: 8,
//     gap: 5
//   },
//   headerCell: {
//     color: '#fff',
//     fontWeight: '500',
//     fontSize: 12,
//     textAlign: 'center'
//   },
//   tableBody: {
//     backgroundColor: '#fff',
//     borderBottomLeftRadius: 12,
//     borderBottomRightRadius: 12,
//     overflow: 'hidden',
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 4 },
//     shadowOpacity: 0.08,
//     shadowRadius: 8,
//     elevation: 5,
//   },
//   tableRow: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingVertical: 8,
//     paddingHorizontal: 8,
//     borderBottomWidth: 1,
//     borderBottomColor: '#F3F4F6',
//     gap: 5
//   },
//   cell: {
//     fontSize: 14,
//     textAlign: 'center'
//   },
//   vendorContainer: {
//     width: 100,
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 8,
//   },
//   vendorCircle: {
//     width: 28,
//     height: 28,
//     borderRadius: 14,
//     backgroundColor: '#10B981',
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   vendorInitial: {
//     color: '#fff',
//     fontWeight: '700',
//     fontSize: 14,
//   },
//   vendorName: {
//     fontSize: 14,
//     color: '#111827',
//   },
//   requisitionPill: {
//     width: 135,
//     backgroundColor: '#EDE9FE',
//     paddingHorizontal: 10,
//     paddingVertical: 6,
//     borderRadius: 8,
//     alignItems: 'center',
//   },
//   requisitionText: {
//     color: '#7C3AED',
//     fontSize: 14,
//     fontWeight: '500',
//   },
//   shipmentPill: {
//     width: 100,
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'center',
//     backgroundColor: '#DBEAFE',
//     paddingHorizontal: 10,
//     paddingVertical: 6,
//     borderRadius: 8,
//     gap: 6,
//   },
//   shipmentText: {
//     color: '#1E40AF',
//     fontSize: 14,
//     fontWeight: '600',
//   },
//   statusBadge: {
//     width: 170,
//     alignItems: 'center',
//     paddingVertical: 7,
//     borderRadius: 999,
//   },
//   statusText: {
//     fontSize: 13,
//     fontWeight: '600',
//     textTransform: 'capitalize',
//   },
//   viewButtonContainer: {
//     width: 110,
//     alignItems: 'center',
//   },
//   viewButton: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'center',
//     paddingVertical: 10,
//     paddingHorizontal: 18,
//     borderRadius: 10,
//     gap: 8,
//   },
//   viewButtonText: {
//     color: '#fff',
//     fontWeight: '600',
//     fontSize: 15,
//   },
//   loader: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
// });



import { ActivityIndicator, FlatList, ScrollView, StyleSheet, Text, TouchableOpacity, View, TextInput } from 'react-native';
import React, { useCallback, useEffect, useState, useMemo } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColorScheme } from 'react-native';
import { lightTheme, darkTheme } from '../theme/theme';
import Entypo from 'react-native-vector-icons/Entypo';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LinearGradient from 'react-native-linear-gradient';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import { useFocusEffect } from '@react-navigation/native';
import DropDownPicker from 'react-native-dropdown-picker';

import NetInfo from '@react-native-community/netinfo';
import LottieView from 'lottie-react-native';

const Orders = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'light' ? lightTheme : darkTheme;

  const [loading, setLoading] = useState(false);
  const [orders, setOrders] = useState([]);
  const [Stats, setStats] = useState(null);
 
  const [searchText, setSearchText] = useState('');
  const [vendorOpen, setVendorOpen] = useState(false);
  const [vendorFilter, setVendorFilter] = useState(null);
  const [vendorItems, setVendorItems] = useState([]);

  const [statusOpen, setStatusOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState(null);
  const [statusItems, setStatusItems] = useState([
    { label: 'All Status', value: null },
    { label: 'Pending', value: 'pending' },
    { label: 'Shipped', value: 'shipped' },
    { label: 'Partially Shipped', value: 'partially_shipped' },
    { label: 'Completed', value: 'completed' },
  ]);

  const [isConnected, setIsConnected] = useState(true);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsConnected(state.isConnected);
    });
    return () => unsubscribe();
  }, []);

  useFocusEffect(
    useCallback(() => {
      if(isConnected){getData();}
    }, [])
  );

  const getData = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('authToken');

      const response = await axios.get(
        'https://procurement.itwork.center/api/vendor/purchase-orders',
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const ordersData = response.data.data.orders.data || [];
      setOrders(ordersData);
      setStats(response.data.data.stats);
 
      const uniqueVendors = [
        { label: 'All Vendors', value: null },
        ...Array.from(new Set(ordersData.map(order => order.vendor?.name).filter(Boolean)))
          .sort()
          .map(name => ({ label: name, value: name }))
      ];
      setVendorItems(uniqueVendors);

    } catch (error) {
      console.log('Orders Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case 'pending':
        return { bg: '#FFF4D6', text: '#9A6B00' };
      case 'shipped':
        return { bg: '#E0EDFF', text: '#1D4ED8' };
      case 'partially_shipped':
        return { bg: '#FFEBE0', text: '#D97706' };
      case 'completed':
        return { bg: '#D1FAE5', text: '#065F46' };
      default:
        return { bg: '#F3F4F6', text: '#374151' };
    }
  };
 
  const filteredOrders = useMemo(() => {
    const search = searchText.toLowerCase().trim();

    return orders.filter(order => {
      const matchesSearch = 
        search === '' || 
        order.sale_order_number?.toLowerCase().includes(search);

      const matchesVendor = 
        !vendorFilter || 
        order.vendor?.name === vendorFilter;

      const matchesStatus = 
        !statusFilter || 
        order.status?.toLowerCase() === statusFilter;

      return matchesSearch && matchesVendor && matchesStatus;
    });
  }, [orders, searchText, vendorFilter, statusFilter]);

  if (loading) {
    return (
      <View style={[styles.loader, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.header} />
        <Text style={{ color: theme.header, marginTop: 10 }}>Loading...</Text>
      </View>
    );
  }

  if (!orders || orders === null || Object.keys(orders).length === 0) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.background }}>
        <TouchableOpacity
          style={{ justifyContent: 'center', backgroundColor:theme.tabbackgroung, padding: 10,borderRadius:10 }}
          onPress={getData}>
          <Text style={{ fontSize: 18, fontWeight: '500', textAlign: 'center',color:"#fff" }}>Reload</Text>
        </TouchableOpacity>
        <Text style={{color:theme.header}}>Data not Fetched Correctly! Check your connection.</Text>
      </View>
    );
  }

  if (!isConnected) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.background }}>
        <LottieView
          source={require('../animation/internet.json')}
          autoPlay
          style={{ width: 200, height: 200 }}
        />
        <Text style={{ color: theme.header }}>No Internet Connection.</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: theme.background }]}>

      <View style={styles.topHeader}>
        <Entypo name="shopping-cart" size={28} color="#346edf" />
        <Text style={[styles.title, { color: theme.header }]}>Vendors Orders</Text>
      </View>
 
      <View style={{padding:10,gap:7}}>
        <View style={{
          backgroundColor:theme.background,
          borderRadius: 8,
          borderWidth: 1,
          height: 49,
          borderColor: '#8b8787',
          width:"100%"
        }}>
          <TextInput
            placeholder="Search order number..."
            placeholderTextColor="#8b8787"
            value={searchText}
            onChangeText={setSearchText}
            clearButtonMode="while-editing"
            style={{
              flex: 1,
              paddingHorizontal: 12,
              height: 48,
              color:'#8b8787',
              fontSize: 15,
            }}
          />
        </View>

        <View style={{ flexDirection:'row',justifyContent:"space-between"}}>
          <View style={{width:'49%'}}>
            <DropDownPicker
              open={vendorOpen}
              value={vendorFilter}
              items={vendorItems}
              setOpen={setVendorOpen}
              setValue={setVendorFilter}
              setItems={setVendorItems}
              placeholder="All Vendors"
              placeholderStyle={{
                color: '#8b8787',
              }}
              arrowIconStyle={{
                tintColor: '#8b8787'
              }}
              tickIconStyle={{
                tintColor: '#1e90ff',
              }}
              style={{
                borderColor: '#8b8787',
                borderRadius: 8,
                height: 48,
                backgroundColor:theme.background
              }}
              textStyle={{ color: '#8b8787' }}
              dropDownContainerStyle={{
                borderColor: '#8b8787',
                backgroundColor:theme.background
              }}
            />
          </View>
          <View style={{width:'49%'}}>
            <DropDownPicker
              open={statusOpen}
              value={statusFilter}
              items={statusItems}
              setOpen={setStatusOpen}
              setValue={setStatusFilter}
              setItems={setStatusItems}
              placeholder="All Status"
              style={{
                borderColor: '#8b8787',
                borderRadius: 8,
                height: 48,
                backgroundColor:theme.background
              }}
              placeholderStyle={{
                color: '#8b8787',
              }}
              tickIconStyle={{
                tintColor: '#1e90ff',
              }}
              arrowIconStyle={{
                tintColor: '#8b8787'
              }}
              textStyle={{ color: '#8b8787' }}
              dropDownContainerStyle={{
                borderColor: '#8b8787',
                backgroundColor:theme.background
              }}
            />
          </View>
        </View>
      </View>

      <ScrollView >
        <View style={{flex:1}}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={true}
            style={styles.cardsContainer}
            contentContainerStyle={styles.cardsContent}
          >
            <View style={styles.card}>
              <View style={[styles.iconContainer, { backgroundColor: '#E0F2FE' }]}>
                <FontAwesome5 name="file-alt" size={30} color="#0369A1" />
              </View>
              
                <Text style={styles.cardLabel}>TOTAL</Text>
                <Text style={styles.cardValue}>{Stats?.total_orders ?? 0}</Text>
              
            </View>

            <View style={styles.card}>
              <View style={[styles.iconContainer, { backgroundColor: '#FEF3C7' }]}>
                <FontAwesome5 name="hourglass-half" size={30} color="#D97706" />
              </View>
              
                <Text style={styles.cardLabel}>PENDING</Text>
                <Text style={styles.cardValue}>{Stats?.pending_orders ?? 0}</Text>
              
            </View>

            <View style={styles.card}>
              <View style={[styles.iconContainer, { backgroundColor: '#D1FAE5' }]}>
                <FontAwesome5 name="check-circle" size={30} color="#10B981" />
              </View>
              
                <Text style={styles.cardLabel}>ACCEPTED</Text>
                <Text style={styles.cardValue}>{Stats?.accepted_orders ?? 0}</Text>
              
            </View>

            <View style={styles.card}>
              <View style={[styles.iconContainer, { backgroundColor: '#DBEAFE' }]}>
                <MaterialCommunityIcons name="truck-delivery" size={30} color="#1E40AF" />
              </View>
              
                <Text style={styles.cardLabel}>SHIPPED</Text>
                <Text style={styles.cardValue}>{Stats?.shipped_orders ?? 0}</Text>
              
            </View>

            <View style={styles.card}>
              <View style={[styles.iconContainer, { backgroundColor: '#FFEDD5' }]}>
                <FontAwesome5 name="truck-loading" size={30} color="#EA580C" />
              </View>
              
                <Text style={styles.cardLabel}>PART. SHIPPED</Text>
                <Text style={styles.cardValue}>{Stats?.partially_shipped_orders ?? 0}</Text>
            </View>

            <View style={styles.card}>
              <View style={[styles.iconContainer, { backgroundColor: '#F3E8FF' }]}>
                <FontAwesome5 name="money-bill-wave" size={30} color="#7C3AED" />
              </View>
              
                <Text style={styles.cardLabel}>TOTAL VALUE</Text>
                <Text style={styles.cardValue} >
                  {Stats?.total_value.toLocaleString() ?? 0}
                </Text>
              
            </View>
          </ScrollView>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            <View style={{ elevation: 5,paddingBottom:10 }}>
              <LinearGradient
                colors={['#1f1c4e', '#4237c6']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.gradientHeader}
              >
                <View style={styles.tableHeader}>
                  <Text style={[styles.headerCell, { width: 45, textAlign: 'center' }]}>#</Text>
                  <Text style={[styles.headerCell, { width: 150 }]}>ORDER NUMBER</Text>
                  <Text style={[styles.headerCell, { width: 100, textAlign: 'center' }]}>VENDOR</Text>
                  <Text style={[styles.headerCell, { width: 135 }]}>REQUISITION</Text>
                  <Text style={[styles.headerCell, { width: 115 }]}>ORDER DATE</Text>
                  <Text style={[styles.headerCell, { width: 100, textAlign: 'center' }]}>SHIPMENTS</Text>
                  <Text style={[styles.headerCell, { width: 120, textAlign: 'right' }]}>TOTAL (PKR)</Text>
                  <Text style={[styles.headerCell, { width: 170, textAlign: 'center' }]}>STATUS</Text>
                  <Text style={[styles.headerCell, { width: 110, textAlign: 'center' }]}>ACTION</Text>
                </View>
              </LinearGradient>

              <View style={styles.tableBody}>
                {filteredOrders.length > 0 ? (
                  <FlatList
                    data={filteredOrders}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={({ item, index }) => {
                      const statusStyle = getStatusStyle(item.status);

                      return (
                        <View style={styles.tableRow}>
                          <Text style={[styles.cell, { width: 45, color: '#6B7280' }]}>
                            {index + 1}
                          </Text>

                          <Text style={[styles.cell, { width: 150, fontWeight: '600', color: '#111827' }]}>
                            {item.sale_order_number || '—'}
                          </Text>

                          <View style={styles.vendorContainer}>
                            <View style={styles.vendorCircle}>
                              <Text style={styles.vendorInitial}>U</Text>
                            </View>
                            <Text style={styles.vendorName}>{item.vendor?.name || 'user 1'}</Text>
                          </View>

                          <View style={styles.requisitionPill}>
                            <Text style={styles.requisitionText}>
                              {item.merged_requisition?.number || '—'}
                            </Text>
                          </View>

                          <Text style={[styles.cell, { width: 115, color: '#374151' }]}>
                            {item.ordered_at ? item.ordered_at.split(' ')[0] : '—'}
                          </Text>

                          <View style={styles.shipmentPill}>
                            <MaterialCommunityIcons name="truck-fast" size={18} color="#1d4ed8" />
                            <Text style={styles.shipmentText}>
                              {item.shipments_count || '—'}
                            </Text>
                          </View>

                          <Text style={[styles.cell, {
                            width: 120,
                            textAlign: 'right',
                            color: '#10B981',
                            fontWeight: '600'
                          }]}>
                            {parseFloat(item.total_amount || 0).toLocaleString('en-US', {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </Text>


                          <View style={[styles.statusBadge]}>
                            <View style={{ backgroundColor: statusStyle.bg, padding: 5, borderRadius: 6 }}>
                              <Text style={[styles.statusText, { color: statusStyle.text }]}>
                                {item.status ? item.status.replace(/_/g, ' ') : '—'}
                              </Text>
                            </View>
                          </View>


                          <TouchableOpacity
                            style={styles.viewButtonContainer}
                            onPress={() => navigation.navigate('MainOrdersDetail', { id: item.id })}>
                            <LinearGradient
                              colors={['#07024d', '#4237c6']}
                              start={{ x: 0, y: 0 }}
                              end={{ x: 1, y: 0 }}
                              style={styles.viewButton}
                            >
                              <Entypo name="eye" color="#fff" size={22} />
                              <Text style={styles.viewButtonText}>View</Text>
                            </LinearGradient>
                          </TouchableOpacity>
                        </View>
                      );
                    }}
                  />
                ) : (
                  <Text style={{color:'#000000',textAlign:"left",marginLeft:20,paddingVertical:10,fontSize:14}}>No orders match your search or filter criteria</Text>
                )}
              </View>
            </View>
          </ScrollView>
        </View>
      </ScrollView>
    </View>
  );
};

export default Orders;

const styles = StyleSheet.create({
  container: { flex: 1 },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
  },
  scrollContent: {
    paddingHorizontal: 10,
    paddingBottom: 30,
  },
  cardsContainer: {
    marginBottom: 8,
  },
  cardsContent: {
    paddingHorizontal: 10,
    gap: 6,
    marginBottom:5
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 10,
    alignItems:"center",
    justifyContent:"center",
    width:130,
    elevation:4,
    alignItems: 'center',
    gap:5,
    marginTop:5
  },
  iconContainer: {
    padding:5,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardValue: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 4,
    textAlign:'center'
  },
  cardLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    textAlign: 'center',
  },
  gradientHeader: {
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    overflow: 'hidden',
    borderLeftWidth: 0.5,
    borderRightWidth: 0.5,
    borderRightColor: '#fff',
    borderLeftColor: '#fff',
    borderTopColor: '#fff',
    borderTopWidth: 0.5
  },
  tableHeader: {
    flexDirection: 'row',
    paddingVertical: 8,
    paddingHorizontal: 8,
    gap: 5
  },
  headerCell: {
    color: '#fff',
    fontWeight: '500',
    fontSize: 12,
    textAlign: 'center'
  },
  tableBody: {
    backgroundColor: '#fff',
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 5,
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    gap: 5
  },
  cell: {
    fontSize: 14,
    textAlign: 'center'
  },
  vendorContainer: {
    width: 100,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  vendorCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
  },
  vendorInitial: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  vendorName: {
    fontSize: 14,
    color: '#111827',
  },
  requisitionPill: {
    width: 135,
    backgroundColor: '#EDE9FE',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    alignItems: 'center',
  },
  requisitionText: {
    color: '#7C3AED',
    fontSize: 14,
    fontWeight: '500',
  },
  shipmentPill: {
    width: 100,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 6,
  },
  shipmentText: {
    color: '#1E40AF',
    fontSize: 14,
    fontWeight: '600',
  },
  statusBadge: {
    width: 170,
    alignItems: 'center',
    paddingVertical: 7,
    borderRadius: 999,
  },
  statusText: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  viewButtonContainer: {
    width: 110,
    alignItems: 'center',
  },
  viewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 10,
    gap: 8,
  },
  viewButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 15,
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});