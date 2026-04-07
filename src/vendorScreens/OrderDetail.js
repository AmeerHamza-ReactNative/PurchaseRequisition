// import React, { useEffect, useState } from 'react';
// import {ActivityIndicator,ScrollView,StyleSheet,Text,TouchableOpacity,View,Alert,Modal,TextInput,PermissionsAndroid} from 'react-native';
// import { useSafeAreaInsets } from 'react-native-safe-area-context';
// import LinearGradient from 'react-native-linear-gradient';
// import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
// import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
// import FontAwesome from 'react-native-vector-icons/FontAwesome';
// import Ionicons from 'react-native-vector-icons/Ionicons';
// import Feather from 'react-native-vector-icons/Feather';
// import FontAwesome6 from 'react-native-vector-icons/FontAwesome6';
// import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
// import axios from 'axios';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import DateTimePicker from '@react-native-community/datetimepicker';
// import ReactNativeBlobUtil from 'react-native-blob-util';
// import { useColorScheme } from 'react-native';
// import { lightTheme, darkTheme } from '../theme/theme';

// const OrderDetail = ({ route, navigation }) => {
//   const { id } = route.params;
//   const insets = useSafeAreaInsets();
//   const colorScheme = useColorScheme();
//   const theme = colorScheme === 'light' ? lightTheme : darkTheme;

//   const [loading, setLoading] = useState(true);
//   const [data, setData] = useState(null);
//   const [updating, setUpdating] = useState(false);

//   const [mainSelectedStatus, setMainSelectedStatus] = useState('');
//   const [mainShowDropdown, setMainShowDropdown] = useState(false);

//   const [relatedSelectedStatus, setRelatedSelectedStatus] = useState('');
//   const [relatedShowDropdown, setRelatedShowDropdown] = useState(false);

//   const [expandedShipmentId, setExpandedShipmentId] = useState(null);
 
//   const [showCreateModal, setShowCreateModal] = useState(false);
//   const [currentShipmentOrder, setCurrentShipmentOrder] = useState(null);
//   const [shipmentForm, setShipmentForm] = useState({
//     shipment_date: '',
//     expected_delivery: '',
//     courier_name: '',
//     tracking_number: '',
//     vehicle_number: '',
//     shipment_notes: '',
//     items: [],
//   });
//   const [creatingShipment, setCreatingShipment] = useState(false);
//   const [showShipmentDatePicker, setShowShipmentDatePicker] = useState(false);
//   const [showExpectedDatePicker, setShowExpectedDatePicker] = useState(false);

//   // Receiving Modal State
//   const [showReceivingModal, setShowReceivingModal] = useState(false);
//   const [selectedShipment, setSelectedShipment] = useState(null);

//   const statusOptions = [
//     'pending', 'accepted', 'partially_shipped', 'shipped', 'completed', 'cancelled',
//   ];

//   const statusProgress = {
//     pending: 0, accepted: 1, partially_shipped: 2, shipped: 3, completed: 4, cancelled: 5,
//   };

//   const canTransitionTo = (currentStatus, newStatus) => {
//     if (!currentStatus || !newStatus) return true;
//     if (newStatus === 'cancelled') return true;
//     const currentLevel = statusProgress[currentStatus] ?? 0;
//     const newLevel = statusProgress[newStatus] ?? 0;
//     return newLevel >= currentLevel;
//   };

//   useEffect(() => {
//     fetchOrder();
//   }, []);

//   const fetchOrder = async () => {
//     setLoading(true);
//     try {
//       const token = await AsyncStorage.getItem('authToken');
//       const res = await axios.get(
//         `https://procurement.itwork.center/api/vendor/orders/${id}`,
//         { headers: { Authorization: `Bearer ${token}` } }
//       );
//       // console.log('Orders Detail :',res.data.data);
//       if (res.data?.success) {
//         setData(res.data.data);
//         setMainSelectedStatus(res.data.data.order.status);
//         if (res.data.data.related_orders?.[0]) {
//           setRelatedSelectedStatus(res.data.data.related_orders[0].status);
//         }
//       }
//     } catch (err) {
//       console.log('Fetch error:', err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const updateOrderStatus = async (orderId, newStatus, currentStatus) => {
//     if (!canTransitionTo(currentStatus, newStatus)) {
//       Alert.alert('Invalid Transition', `Cannot change from "${currentStatus}" to "${newStatus}".\nStatus cannot go backwards.`);
//       return;
//     }
//     try {
//       setUpdating(true);
//       const token = await AsyncStorage.getItem('authToken');
//       const payload = { status: newStatus };
//       await axios.put(
//         `https://procurement.itwork.center/api/vendor/orders/${orderId}/status`,
//         payload,
//         { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } }
//       );
//       fetchOrder();
//     } catch (err) {
//       const errMsg = err?.response?.data?.message || err.message || 'Unknown error';
//       Alert.alert('Status Update Failed', errMsg);
//     } finally {
//       setUpdating(false);
//     }
//   };

//   const openCreateShipmentModal = (order) => {
//     if (!order?.can_ship) {
//       Alert.alert('Not Allowed', 'This order cannot be shipped at the moment.');
//       return;
//     }

//     setCurrentShipmentOrder(order);

//     const prefilledItems = order.items.map(item => ({
//       sale_order_item_id: item.id,
//       shipped_quantity: String(item.remaining_qty > 0 ? item.remaining_qty : 0),
//     }));

//     const today = new Date();
//     const formatDate = (d) => d.toISOString().split('T')[0];
//     const expectedDate = new Date(today);
//     expectedDate.setDate(today.getDate() + (order.delivery_days || 0));

//     const lastShipment = order.shipments?.length > 0 ? order.shipments[order.shipments.length - 1] : null;

//     setShipmentForm({
//       shipment_date: formatDate(today),
//       expected_delivery: formatDate(expectedDate),
//       courier_name: lastShipment?.courier_name || 'N/A',
//       tracking_number: lastShipment?.tracking_number || 'N/A',
//       vehicle_number: lastShipment?.vehicle_number || 'N/A',
//       shipment_notes: lastShipment?.notes || order.notes || 'N/A',
//       items: prefilledItems,
//     });
//     setShowCreateModal(true);
//   };

//   const handleCreateShipment = async () => {
//     const { shipment_date, expected_delivery, courier_name, tracking_number, vehicle_number, shipment_notes, items } = shipmentForm;

//     const parsedItems = items.map(i => ({
//       sale_order_item_id: i.sale_order_item_id,
//       shipped_quantity: parseFloat(i.shipped_quantity) || 0,
//     }));

//     if (!shipment_date || !expected_delivery || !courier_name || !tracking_number || !vehicle_number) {
//       Alert.alert('Missing Fields', 'Please fill all required fields.');
//       return;
//     }
//     if (!parsedItems.some(i => i.shipped_quantity > 0)) {
//       Alert.alert('No Quantity', 'Please enter shipped quantity for at least one item.');
//       return;
//     }

//     const payload = {
//       shipment_date,
//       expected_delivery,
//       courier_name,
//       tracking_number,
//       vehicle_number,
//       shipment_notes: shipment_notes || null,
//       items: parsedItems,
//     };

//     setCreatingShipment(true);
//     try {
//       const token = await AsyncStorage.getItem('authToken');
//       await axios.post(
//         `https://procurement.itwork.center/api/vendor/orders/${currentShipmentOrder.id}/shipment`,
//         payload,
//         { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } }
//       );
//       Alert.alert('Success', 'Shipment created successfully!');
//       setShowCreateModal(false);
//       setCurrentShipmentOrder(null);
//       fetchOrder();
//     } catch (error) {
//       const errMsg = error?.response?.data?.message || error.message || 'Unknown error';
//       Alert.alert('Shipment Failed', errMsg);
//     } finally {
//       setCreatingShipment(false);
//     }
//   };

//   const updateShippedQuantity = (index, value) => {
//     setShipmentForm(prev => {
//       const newItems = prev.items.map((item, i) =>
//         i === index ? { ...item, shipped_quantity: value } : item
//       );
//       return { ...prev, items: newItems };
//     });
//   };

//   const openReceivingModal = (shipment) => {
//     setSelectedShipment(shipment);
//     setShowReceivingModal(true);
//   };

//   const formatDateTime = (iso) => {
//     if (!iso) return '—';
//     const d = new Date(iso);
//     return (
//       d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric',timeZone: 'UTC' }) +
//       ', ' +
//       d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true,timeZone: 'UTC' })
//     );
//   };
  
//   const openPdfInViewer = (pdfUrl, title = 'Document Preview') => {
//     if (!pdfUrl) {
//       Alert.alert('Error', 'PDF URL is not available');
//       return;
//     }
//     navigation.navigate('PDFViewer', { pdfUrl, title });
//   };
 
//   const downloadPdf = async (pdfUrl, fileName) => {
//     const writegranted = await PermissionsAndroid.request(
//       PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
//       {
//         title: 'App Write storage Permission',
//         message:
//           'App needs access to your storage ' +
//           'so you can download Pdf.',
//         buttonNeutral: 'Ask Me Later',
//         buttonNegative: 'Cancel',
//         buttonPositive: 'OK',
//       },
//     );
//     if (writegranted === PermissionsAndroid.RESULTS.GRANTED) {
//       console.log('You can download the Pdf');
//     } else {
//       console.log('Storage permission denied');
//     }
//     if (!pdfUrl) {
//       Alert.alert('Error', 'PDF URL is not available');
//       return;
//     }
//     try {
//       const token = await AsyncStorage.getItem('authToken');
//       if (!token) {
//         Alert.alert('Error', 'Authentication token not found');
//         return;
//       }

//       const config = {
//         fileCache: true,
//         appendExt: 'pdf',
//         path: ReactNativeBlobUtil.fs.dirs.DownloadDir + `/${fileName}.pdf`,
//         addAndroidDownloads: {
//           useDownloadManager: true,
//           notification: true,
//           title: fileName,
//           description: 'Downloading PDF...',
//           mime: 'application/pdf',
//         }
//       };

//       const res = await ReactNativeBlobUtil.config(config)
//         .fetch('GET', pdfUrl, {
//           Authorization: `Bearer ${token}`
//         });

//       Alert.alert('Success', `PDF downloaded successfully!\nSaved as: ${fileName}.pdf`);
//     } catch (err) {
//       console.error('Download Error:', err);
//       Alert.alert('Download Failed', err.message || 'Could not download PDF');
//     } finally {
//       setUpdating(false);
//     }
//   };

//   if (loading) {
//     return (
//       <View style={[styles.center,{backgroundColor:theme.background}]}>
//         <ActivityIndicator size="large" color={theme.header} />
//       </View>
//     );
//   }

//   // if (!data?.order) {
//   //   return (
//   //     <View style={[styles.center,{backgroundColor:theme.background}]}>
//   //       <Text style={{ color:theme.header, fontSize: 18 }}>Order not found</Text>
//   //     </View>
//   //   );
//   // }

//   if (!data || data === null || Object.keys(data).length === 0) {
//     return (
//       <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.background }}>
//         <TouchableOpacity
//           style={{ justifyContent: 'center', backgroundColor:theme.tabbackgroung, padding: 10,borderRadius:10 }}
//           onPress={fetchOrder}>
//           <Text style={{ fontSize: 18, fontWeight: '500', textAlign: 'center',color:"#fff" }}>Reload</Text>
//         </TouchableOpacity>
//         <Text style={{color:theme.header}}>Data not Fetched Correctly! Check your connection.</Text>
//       </View>
//     );
//   }

//   const mainOrder = data.order;
//   const relatedOrder = data.related_orders?.[0];

//   return (
//     <View style={[styles.container, { paddingTop: insets.top,backgroundColor:theme.background }]}>

//       <TouchableOpacity style={[styles.backBtn,{backgroundColor:theme.background}]} onPress={() => navigation.goBack()}>
//         <Ionicons name="arrow-back" color={theme.header} size={25} />
//         {/* <Text style={styles.backText}>Back</Text> */}
//       </TouchableOpacity>
//       <ScrollView contentContainerStyle={{ padding: 10 }} showsVerticalScrollIndicator={false}>
 
//         <View style={styles.mainCard}>
//           <LinearGradient colors={['#14562e', '#16a049']} start={{ x: 0, y: 0 }}  end={{ x: 1, y: 1 }} style={styles.cardHeader}>
//             <View style={styles.headerRow}>
//               <MaterialCommunityIcons name="file-document-multiple" size={26} color="#fff" />
//               <Text style={styles.saleTitle}>{mainOrder.sale_order_number}</Text>
//               <View style={styles.shippedBadge}>
//                 <Text style={styles.statusText}>{mainOrder.status.toUpperCase()}</Text>
//               </View>
//             </View>

//             <View style={styles.actionBar}>
//               <TouchableOpacity
//                 style={mainOrder.can_ship ? styles.actionBtn : styles.disabledBtn}
//                 onPress={() => openCreateShipmentModal(mainOrder)}
//                 disabled={!mainOrder.can_ship}
//               >
//                 <MaterialCommunityIcons name="truck-fast" size={18} color="#fff" />
//                 <Text style={styles.actionText}>Create Shipment</Text>
//                 <MaterialIcons name={mainOrder.can_ship ? "lock-open" : "lock"} size={20} color="#fff" />
//               </TouchableOpacity>
 
//               <TouchableOpacity
//                 style={styles.actionBtn}
//                 onPress={() => openPdfInViewer(
//                   `https://procurement.itwork.center/api/vendor/orders/${mainOrder.id}/pdf`,
//                   `${mainOrder.sale_order_number} - Preview`
//                 )}
//               >
//                 <MaterialCommunityIcons name="eye" size={18} color="#fff" />
//                 <Text style={styles.actionText}>Preview</Text>
//               </TouchableOpacity>
 
//               <TouchableOpacity
//                 style={styles.actionBtn}
//                 onPress={() => downloadPdf(
//                   `https://procurement.itwork.center/api/vendor/orders/${mainOrder.id}/pdf`,
//                   `${mainOrder.sale_order_number}_Order`
//                 )}
//                 disabled={updating}
//               >
//                 <MaterialCommunityIcons name="file-pdf-box" size={18} color="#fff" />
//                 <Text style={styles.actionText}>PDF</Text>
//               </TouchableOpacity>

//               <View style={{ position: 'relative' }}>

//                 <TouchableOpacity style={styles.actionBtn} onPress={() => setMainShowDropdown(!mainShowDropdown)}>
//                   <Text style={styles.statusDropdownText}>{mainSelectedStatus} {mainShowDropdown ? '▲' : '▼'}</Text>
//                 </TouchableOpacity>

//                 {mainShowDropdown && (
//                   <View style={styles.dropdownMenu}>
//                     {statusOptions.map((item) => {
//                       const isAllowed = canTransitionTo(mainOrder.status, item);
//                       return (
//                         <TouchableOpacity
//                           key={item}
//                           style={[styles.dropdownItem, item === mainSelectedStatus && styles.dropdownItemSelected, !isAllowed && styles.dropdownItemDisabled]}
//                           disabled={!isAllowed}
//                           onPress={() => {
//                             setMainSelectedStatus(item);
//                             setMainShowDropdown(false);
//                           }}
//                         >
//                           <Text style={[styles.dropdownItemText, !isAllowed && { color: '#64748b' }]}>
//                             {item} {!isAllowed && '(Not Allowed)'}
//                           </Text>
//                         </TouchableOpacity>
//                       );
//                     })}
//                   </View>
//                 )}
//               </View>

//               <TouchableOpacity style={styles.actionBtn} onPress={() => updateOrderStatus(mainOrder.id, mainSelectedStatus, mainOrder.status)} disabled={updating}>
//                 <Text style={styles.updateText}>{updating ? 'Updating...' : 'Update'}</Text>
//               </TouchableOpacity>
//             </View>
//           </LinearGradient>

//           <View style={styles.cardBody}>
//             <View style={styles.summaryGrid}>
//               <View style={styles.summaryItem}>
//                 <Text style={styles.summaryLabel}>PO NUMBER</Text>
//                 <Text style={styles.summaryValueGreen}>{mainOrder.sale_order_number}</Text>
//               </View>
//               <View style={styles.summaryItem}>
//                 <Text style={styles.summaryLabel}>ORDER DATE</Text>
//                 <Text style={styles.summaryValue}>{formatDateTime(mainOrder.ordered_at)}</Text>
//               </View>
//               <View style={styles.summaryItem}>
//                 <Text style={styles.summaryLabel}>PAYMENT TERMS</Text>
//                 <View style={styles.tagBlue}>
//                   <Text style={styles.tagText}>{mainOrder.payment_terms}</Text>
//                 </View>
//               </View>
//               <View style={styles.summaryItem}>
//                 <Text style={styles.summaryLabel}>DELIVERY DAYS</Text>
//                 <View style={styles.deliveryTag}>
//                   <MaterialCommunityIcons name="truck-fast" size={16} color="#4ade80" />
//                   <Text style={styles.deliveryText}>{mainOrder.delivery_days} days</Text>
//                 </View>
//               </View>
//               <View style={styles.summaryItem}>
//                 <Text style={styles.summaryLabel}>STATUS</Text>
//                 <View style={styles.tagGreen}>
//                   <Text style={styles.tagText}>{mainOrder.status}</Text>
//                 </View>
//               </View>
//               <View style={styles.summaryItem}>
//                 <Text style={styles.summaryLabel}>TOTAL VALUE</Text>
//                 <Text style={styles.totalBig}>PKR {Number(mainOrder.total_amount).toLocaleString()}.00</Text>
//               </View>
//             </View>
//           </View>

//           <View style={styles.tableSection}>
//             <Text style={styles.sectionTitle}>ORDER ITEMS ({mainOrder.items?.length || 0})</Text>
//             <ScrollView horizontal showsHorizontalScrollIndicator={false}>
//               <View>
//                 <View style={styles.tableHeader}>
//                   <Text style={[styles.th, { width: 40 }]}>SR</Text>
//                   <Text style={[styles.th, { width: 160 }]}>ITEM</Text>
//                   <Text style={[styles.th, { width: 90 }]}>UNIT</Text>
//                   <Text style={[styles.th, { width: 90 }]}>ORDERED</Text>
//                   <Text style={[styles.th, { width: 90 }]}>SHIPPED</Text>
//                   <Text style={[styles.th, { width: 100 }]}>REMAINING</Text>
//                   <Text style={[styles.th, { width: 110 }]}>APPROVED QTY</Text>
//                   <Text style={[styles.th, { width: 90 }]}>UNIT PRICE</Text>
//                   <Text style={[styles.th, { width: 100 }]}>TOTAL</Text>
//                   <Text style={[styles.th, { width: 120 }]}>STATUS</Text>
//                 </View>
//                 {mainOrder.items?.map((item, i) => {
//                   const shippedPercent = item.ordered_qty > 0 ? (item.shipped_qty / item.ordered_qty) * 100 : 0;
//                   return (
//                     <View key={item.id} style={styles.tableRow}>
//                       <Text style={[styles.td, { width: 40 }]}>{i + 1}</Text>
//                       <Text style={[styles.td, { width: 160 }]}>{item.item_name || '-'}</Text>
//                       <Text style={[styles.td, { width: 90 }]}>{item.unit || '-'}</Text>
//                       <Text style={[styles.td, { width: 90 }]}>{item.ordered_qty || '-'}</Text>
//                       <View style={{ width: 90, alignItems: 'center' }}>
//                         <Text style={styles.td}>{item.shipped_qty}</Text>
//                         {item.ordered_qty > 0 && (
//                           <View style={styles.progressBar}>
//                             <View style={[styles.progressFill, { width: `${shippedPercent}%` }]} />
//                           </View>
//                         )}
//                       </View>
//                       <Text style={[styles.td, { width: 100 }]}>{item.remaining_qty}</Text>
//                       <Text style={[styles.td, { width: 110 }]}>{item.approved_qty}</Text>
//                       <Text style={[styles.td, { width: 90 }]}>{item.unit_price}</Text>
//                       <Text style={[styles.tdTotal, { width: 100 }]}>{item.total_price}</Text>
//                       <View style={[styles.statusCell, { width: 120 }]}>
//                         <View style={styles.tagGreenSmall}>
//                           <Text style={styles.tagTextSmall}>{item.ship_status}</Text>
//                         </View>
//                       </View>
//                     </View>
//                   );
//                 })}
//               </View>
//             </ScrollView>

//             <View style={styles.totalFooter}>
//               <Text style={styles.footerLabel}>Total Order Value:</Text>
//               <Text style={styles.footerTotal}>PKR {Number(mainOrder.total_amount).toLocaleString()}.00</Text>
//             </View>
//           </View>
 
//           {mainOrder.shipments?.length > 0 && (
//             <View>
//               <View style={{ paddingHorizontal:16,paddingVertical:8 }}>
//                 <Text style={styles.sectionTitle}>SHIPMENT HISTORY ({mainOrder.shipments.length})</Text>
//               </View>
//               <View>
//                 {mainOrder.shipments.map((sh) => {
//                   const isExpanded = expandedShipmentId === sh.id;
//                   return (
//                     <View key={sh.id} style={styles.shipmentCard}>
//                       <View style={styles.shipmentHeader}>
//                         <View style={{ backgroundColor: '#22c55e', padding: 8, borderRadius: 8 }}>
//                           <MaterialCommunityIcons name="truck" size={24} color="#fff" />
//                         </View>
//                         <View style={{ marginLeft: 12, flex: 1 }}>
//                           <Text style={styles.shipmentNumber}>{sh.shipment_number}</Text>
//                           <Text style={styles.shipmentDate}>
//                             {formatDateTime(sh.shipment_date)} | {sh.courier_name} | {sh.tracking_number} | {sh.vehicle_number}
//                           </Text>
//                         </View>
//                       </View>

//                       <View style={styles.shipmentActions}>
//                         <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:10}}>
//                           <View style={styles.actionPillGreen}>
//                             {
//                               sh.shipment_type === 'complete' && (
//                                 <FontAwesome name='check-circle' size={20} color='#22c55e' />
//                               )
//                             }
//                             <Text style={styles.actionPillText}>{sh.shipment_type} Shipment</Text>
//                           </View>

//                           <View style={styles.actionPillYellow}>
//                             <Feather name='clock' size={20} color='#eab308' />
//                             <Text style={styles.actionPillText}>{sh.status} Dispatch</Text>
//                           </View>

//                           <View style={styles.actionPillbrown}>
//                             <Feather name='clock' size={20} color='#eab308' />
//                             <Text style={styles.actionPillText}>{sh.receiving_status} Receiving</Text>
//                           </View>
//                         </ScrollView>

//                         <Text style={{color:"#fff",fontSize:12,fontWeight:'600',alignSelf:"center"}}>Actions :</Text>

//                         <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:10}}>
//                           <TouchableOpacity
//                             style={[
//                               styles.actionReciving,
//                               {
//                                 backgroundColor:
//                                   sh.receiving_status?.toLowerCase() === 'fully_received' ||
//                                   sh.receiving_status?.toLowerCase() === 'received'
//                                     ? '#0d8e83'
//                                     : '#3470da',
//                               },
//                             ]}
//                             onPress={() => openReceivingModal(sh)}
//                           >
//                             <FontAwesome5 name='clipboard-list' color='#fff' size={20} />
//                             <Text style={styles.actionPillText}>
//                               {sh.receiving_status?.toLowerCase() === 'fully_received' ||
//                               sh.receiving_status?.toLowerCase() === 'received'
//                                 ? 'Received'
//                                 : 'Receiving'}
//                             </Text>
//                           </TouchableOpacity>
  
//                           <TouchableOpacity
//                             style={styles.actionPillPurple}
//                             onPress={() => openPdfInViewer(
//                               `https://procurement.itwork.center/api/vendor/orders/${mainOrder.id}/shipments/${sh.id}/pdf`,
//                               `${sh.shipment_number} - Shipment Preview`
//                             )}
//                           >
//                             <FontAwesome6 name='eye' size={20} color='#fff' />
//                             <Text style={styles.actionPillText}>Preview</Text>
//                           </TouchableOpacity>
  
//                           <TouchableOpacity
//                             style={styles.actionPillRed}
//                             onPress={() => downloadPdf(
//                               `https://procurement.itwork.center/api/vendor/orders/${mainOrder.id}/shipments/${sh.id}/pdf`,
//                               `${sh.shipment_number}_Shipment`
//                             )}
//                             disabled={updating}
//                           >
//                             <FontAwesome6 name='file-pdf' size={20} color='#fff' />
//                             <Text style={styles.actionPillText}>PDF</Text>
//                           </TouchableOpacity>

//                           <TouchableOpacity
//                             style={styles.actionPillGray}
//                             onPress={() => setExpandedShipmentId(isExpanded ? null : sh.id)}
//                           >
//                             <Text style={styles.actionPillText}>Items ({sh.items_count}) {isExpanded ? '▲' : '▼'}</Text>
//                           </TouchableOpacity>
//                         </ScrollView>
//                       </View>

//                       {isExpanded && sh.items && sh.items.length > 0 && (
//                         <View>
//                         <ScrollView horizontal showsHorizontalScrollIndicator={true} contentContainerStyle={{ borderWidth: 1, borderRadius: 10 }}>
//                           <View style={styles.shipmentItemsTable}>
//                             <View style={styles.shipmentTableHeader}>
//                               <Text style={[styles.shipTh, { width: 30 }]}>#</Text>
//                               <Text style={[styles.shipTh, { width: 140 }]}>ITEM</Text>
//                               <Text style={[styles.shipTh, { width: 80 }]}>UNIT</Text>
//                               <Text style={[styles.shipTh, { width: 80 }]}>ORDERED</Text>
//                               <Text style={[styles.shipTh, { width: 90 }]}>PREV SHIPPED</Text>
//                               <Text style={[styles.shipTh, { width: 90 }]}>THIS SHIPMENT</Text>
//                               <Text style={[styles.shipTh, { width: 90 }]}>REMAINING</Text>
//                               <Text style={[styles.shipTh, { width: 80 }]}>RECEIVED</Text>
//                               <Text style={[styles.shipTh, { width: 120 }]}>STATUS</Text>
//                             </View>
//                             {sh.items.map((item, idx) => (
//                               <View key={idx} style={styles.shipmentTableRow}>
//                                 <Text style={[styles.shipTd, { width: 30 }]}>{idx + 1}</Text>
//                                 <Text style={[styles.shipTd, { width: 140 }]}>{item?.item_name}</Text>
//                                 <Text style={[styles.shipTd, { width: 80 }]}>{item?.unit || '-'}</Text>
//                                 <Text style={[styles.shipTd, { width: 80 }]}>{item?.ordered_quantity}</Text>
//                                 <Text style={[styles.shipTd, { width: 90 }]}>{item?.previously_shipped}</Text>
//                                 <Text style={[styles.shipTd, { width: 90 }]}>{item?.shipped_quantity}</Text>
//                                 <Text style={[styles.shipTd, { width: 90 }]}>{item?.remaining_quantity}</Text>
//                                 <Text style={[styles.shipTd, { width: 80 }]}>{item?.received_quantity}</Text>
//                                 <View style={{ width: 120, alignItems: 'center' }}>
//                                   <View style={styles.tagGreenSmall}>
//                                     <Text style={styles.tagTextSmall}>{item?.status}</Text>
//                                   </View>
//                                 </View>
//                               </View>
//                             ))}
//                           </View>
              
//                         </ScrollView>
//                         {sh.notes && (
//                           <View style={styles.notesContainer}>
//                             <Text style={styles.notesLabel}>Notes:</Text>
//                             <Text style={styles.notesText}>{sh.notes}</Text>
//                           </View>
//                         )}
//                         </View>
//                       )}

//                       {/* {sh.notes && (
//                         <View style={styles.notesContainer}>
//                           <Text style={styles.notesLabel}>Notes:</Text>
//                           <Text style={styles.notesText}>{sh.notes}</Text>
//                         </View>
//                       )} */}
//                     </View>
//                   );
//                 })}
//               </View>
//             </View>
//           )}

//         </View>
 
//         {relatedOrder && (
//           <View style={styles.relatedCard}>
//             <LinearGradient colors={['#1f1c4f', '#4137c5']} start={{ x: 0, y: 0 }}  end={{ x: 1, y: 1 }} style={styles.cardHeader}>
//               <View style={styles.headerRow}>
//                 <MaterialCommunityIcons name="file-document-multiple" size={26} color="#fff" />
//                 <Text style={styles.saleTitle}>{relatedOrder.sale_order_number}</Text>
//                 <View style={styles.pendingBadge}>
//                   <Text style={styles.statusText}>{relatedOrder.status}</Text>
//                 </View>
//               </View>

//               <View style={styles.actionBar}>
//                 <TouchableOpacity
//                   style={relatedOrder.can_ship ? styles.relatedactionBtn : styles.disabledBtn}
//                   onPress={() => openCreateShipmentModal(relatedOrder)}
//                   disabled={!relatedOrder.can_ship}
//                 >
//                   <MaterialCommunityIcons name="truck-fast" size={18} color="#fff" />
//                   <Text style={styles.actionText}>Create Shipment</Text>
//                   <MaterialIcons name={relatedOrder.can_ship ? "lock-open" : "lock"} size={20} color="#fff" />
//                 </TouchableOpacity>
 
//                 <TouchableOpacity
//                   style={styles.relatedactionBtn}
//                   onPress={() => openPdfInViewer(
//                     `https://procurement.itwork.center/api/vendor/orders/${relatedOrder.id}/pdf`,
//                     `${relatedOrder.sale_order_number} - Preview`
//                   )}
//                 >
//                   <MaterialCommunityIcons name="eye" size={18} color="#fff" />
//                   <Text style={styles.actionText}>Preview</Text>
//                 </TouchableOpacity>
 
//                 <TouchableOpacity
//                   style={styles.relatedactionBtn}
//                   onPress={() => downloadPdf(
//                     `https://procurement.itwork.center/api/vendor/orders/${relatedOrder.id}/pdf`,
//                     `${relatedOrder.sale_order_number}_Order`
//                   )}
//                   disabled={updating}
//                 >
//                   <MaterialCommunityIcons name="file-pdf-box" size={18} color="#fff" />
//                   <Text style={styles.actionText}>PDF</Text>
//                 </TouchableOpacity>

//                 <View style={{ position: 'relative' }}>

//                   <TouchableOpacity style={styles.relatedactionBtn} onPress={() => setRelatedShowDropdown(!relatedShowDropdown)}>
//                     <Text style={styles.statusDropdownText}>{relatedSelectedStatus} {relatedShowDropdown ? '▲' : '▼'}</Text>
//                   </TouchableOpacity>

//                   {relatedShowDropdown && (
//                     <View style={styles.dropdownMenu}>
//                       {statusOptions.map((item) => {
//                         const isAllowed = canTransitionTo(relatedOrder.status, item);
//                         return (
//                           <TouchableOpacity
//                             key={item}
//                             style={[styles.dropdownItem, item === relatedSelectedStatus && styles.dropdownItemSelected, !isAllowed && styles.dropdownItemDisabled]}
//                             disabled={!isAllowed}
//                             onPress={() => {
//                               setRelatedSelectedStatus(item);
//                               setRelatedShowDropdown(false);
//                             }}
//                           >
//                             <Text style={[styles.dropdownItemText, !isAllowed && { color: '#64748b' }]}>
//                               {item} {!isAllowed && '(Not Allowed)'}
//                             </Text>
//                           </TouchableOpacity>
//                         );
//                       })}
//                     </View>
//                   )}
//                 </View>

//                 <TouchableOpacity style={styles.relatedactionBtn} onPress={() => updateOrderStatus(relatedOrder.id, relatedSelectedStatus, relatedOrder.status)} disabled={updating}>
//                   <Text style={styles.updateText}>{updating ? 'Updating...' : 'Update'}</Text>
//                 </TouchableOpacity>
//               </View>
//             </LinearGradient>

//             <View style={styles.pendingMessage}>
//               <MaterialIcons name="lock" size={20} color="#f59e0b" />
//               <Text style={styles.pendingMessageText}>
//                 Please proceed with delivery as per the terms below.
//               </Text>
//             </View>

//             <View style={styles.cardBody}>
//               <View style={styles.summaryGrid}>
//                 <View style={styles.summaryItem}>
//                   <Text style={styles.summaryLabel}>PO NUMBER</Text>
//                   <Text style={styles.summaryValueGreen}>{relatedOrder.sale_order_number}</Text>
//                 </View>
//                 <View style={styles.summaryItem}>
//                   <Text style={styles.summaryLabel}>ORDER DATE</Text>
//                   <Text style={styles.summaryValue}>{formatDateTime(mainOrder.ordered_at)}</Text>
//                 </View>
//                 <View style={styles.summaryItem}>
//                   <Text style={styles.summaryLabel}>PAYMENT TERMS</Text>
//                   <View style={styles.tagBlue}>
//                     <Text style={styles.tagText}>{relatedOrder.payment_terms}</Text>
//                   </View>
//                 </View>
//                 <View style={styles.summaryItem}>
//                   <Text style={styles.summaryLabel}>DELIVERY DAYS</Text>
//                   <View style={styles.deliveryTag}>
//                     <MaterialCommunityIcons name="truck-fast" size={16} color="#4ade80" />
//                     <Text style={styles.deliveryText}>{relatedOrder.delivery_days} days</Text>
//                   </View>
//                 </View>
//                 <View style={styles.summaryItem}>
//                   <Text style={styles.summaryLabel}>STATUS</Text>
//                   <View style={styles.tagOrange}>
//                     <Text style={styles.tagText}>{relatedOrder.status}</Text>
//                   </View>
//                 </View>
//                 <View style={styles.summaryItem}>
//                   <Text style={styles.summaryLabel}>TOTAL VALUE</Text>
//                   <Text style={styles.totalBig}>PKR {Number(relatedOrder.total_amount).toLocaleString()}.00</Text>
//                 </View>
//               </View>
//             </View>

//             <View style={styles.tableSection}>
//               <Text style={styles.sectionTitle}>ORDER ITEMS ({relatedOrder.items?.length || 0})</Text>
//               <ScrollView horizontal showsHorizontalScrollIndicator={false}>
//                 <View>
//                   <View style={styles.tableHeader}>
//                     <Text style={[styles.th, { width: 40 }]}>SR</Text>
//                     <Text style={[styles.th, { width: 160 }]}>ITEM</Text>
//                     <Text style={[styles.th, { width: 90 }]}>UNIT</Text>
//                     <Text style={[styles.th, { width: 90 }]}>ORDERED</Text>
//                     <Text style={[styles.th, { width: 90 }]}>SHIPPED</Text>
//                     <Text style={[styles.th, { width: 100 }]}>REMAINING</Text>
//                     <Text style={[styles.th, { width: 110 }]}>APPROVED QTY</Text>
//                     <Text style={[styles.th, { width: 90 }]}>UNIT PRICE</Text>
//                     <Text style={[styles.th, { width: 100 }]}>TOTAL</Text>
//                     <Text style={[styles.th, { width: 120 }]}>STATUS</Text>
//                   </View>
//                   {relatedOrder.items?.map((item, i) => (
//                     <View key={item.id} style={styles.tableRow}>
//                       <Text style={[styles.td, { width: 40 }]}>{i + 1}</Text>
//                       <Text style={[styles.td, { width: 160 }]}>{item.item_name}</Text>
//                       <Text style={[styles.td, { width: 90 }]}>{item.unit_price || '-'}</Text>
//                       <Text style={[styles.td, { width: 90 }]}>{item.ordered_qty?.toFixed(2)}</Text>
//                       <Text style={[styles.td, { width: 90 }]}>{item.shipped_qty}</Text>
//                       <Text style={[styles.td, { width: 100 }]}>{item.remaining_qty?.toFixed(2)}</Text>
//                       <Text style={[styles.td, { width: 110 }]}>{item.approved_qty || '-'}</Text>
//                       <Text style={[styles.td, { width: 90 }]}>{Number(item.unit_price).toLocaleString()}</Text>
//                       <Text style={[styles.tdTotal, { width: 100 }]}>{Number(item.total_price).toLocaleString()}kk</Text>
//                       <View style={[styles.statusCell, { width: 120 }]}>
//                         <View style={styles.tagOrangeSmall}>
//                           <Text style={styles.tagTextSmall}>{item.ship_status || 'N/A'}</Text>
//                         </View>
//                       </View>
//                     </View>
//                   ))}
//                 </View>
//               </ScrollView>

//               <View style={styles.totalFooter}>
//                 <Text style={styles.footerLabel}>Total Order Value:</Text>
//                 <Text style={styles.footerTotal}>PKR {Number(relatedOrder.total_amount).toLocaleString()}.00</Text>
//               </View>
//             </View>
 
//             {relatedOrder.shipments?.length > 0 && (
//               <View>
//                 <View style={{ paddingVertical: 10, paddingHorizontal: 3 }}>
//                   <Text style={styles.sectionTitle}>SHIPMENT HISTORY ({relatedOrder.shipments.length})</Text>
//                 </View>
//                 <View>
//                   {relatedOrder.shipments.map((sh) => {
//                     const isExpanded = expandedShipmentId === sh.id;
//                     return (
//                       <View key={sh.id} style={styles.shipmentCard}>
//                         <View style={styles.shipmentHeader}>
//                           <View style={{ backgroundColor: '#22c55e', padding: 8, borderRadius: 8 }}>
//                             {
//                               sh.shipment_type !== 'complete' ? (
//                                 <MaterialCommunityIcons name="truck" size={24} color="#fff" />
//                               ) : (
//                                 <FontAwesome5 name="check-double" size={24} color="#fff" />
//                               )
//                             }
                            
//                           </View>
//                           <View style={{ marginLeft: 12, flex: 1 }}>
//                             <Text style={styles.shipmentNumber}>{sh.shipment_number}</Text>
//                             <Text style={styles.shipmentDate}>
//                               {formatDateTime(sh.shipment_date || 'N/A')} | {sh.courier_name || 'N/A'} | {sh.tracking_number || 'N/A'} | {sh.vehicle_number || 'N/A'}
//                             </Text>
//                           </View>
//                         </View>

//                         <View style={styles.shipmentActions}>
//                           <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:5}}>
//                           <View style={styles.actionPillGreen}>
//                             {
//                               sh.shipment_type === 'complete' && (
//                                 <FontAwesome name='check-circle' size={20} color='#22c55e' />
//                               )
//                             }
//                             <Text style={styles.actionPillText}>{sh.shipment_type} Shipment</Text>
//                           </View>

//                           <View style={styles.actionPillYellow}>
//                             { 
//                             sh.status=== 'delivered' 
//                               ? ( <FontAwesome5 name='check-double' color='#eab308' size={20} /> ) 
//                               : ( <Feather name='clock' size={20} color='#eab308' /> ) 
//                             }
//                             <Text style={styles.actionPillText}>{sh.status} Dispatch</Text>
//                           </View>

//                           <View style={styles.actionPillbrown}>
//                             { 
//                             sh.receiving_status=== 'fully_received' 
//                               ? ( <FontAwesome5 name='check-double' color='#eab308' size={20} /> ) 
//                               : ( <Feather name='clock' size={20} color='#eab308' /> ) 
//                             }
                            
//                             <Text style={styles.actionPillText}>{sh.receiving_status} Receiving</Text>
//                           </View>
//                           </ScrollView>

//                           {/* <View style={{width:'100%',backgroundColor:'#fff',borderWidth:1,borderColor:'#fff'}}/> */}

//                           <Text style={{color:"#fff",fontSize:12,fontWeight:'600',alignSelf:"center"}}>Actions :</Text>

//                           <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:5}}>

//                           <TouchableOpacity
//                             style={[
//                               styles.actionReciving,
//                               {
//                                 backgroundColor:
//                                   sh.receiving_status?.toLowerCase() === 'fully_received' ||
//                                   sh.receiving_status?.toLowerCase() === 'received'
//                                     ? '#0d8e83'
//                                     : '#3470da',
//                               },
//                             ]}
//                             onPress={() => openReceivingModal(sh)}
//                           >
//                             {
//                               sh.receiving_status?.toLowerCase() === 'fully_received' ||
//                               sh.receiving_status?.toLowerCase() === 'received'
//                                 ? (<FontAwesome5 name='check-double' color='#fff' size={20} />)
//                                 : (<FontAwesome5 name="clipboard-list" size={24} color="#fff" />)
//                             }
                            
//                             <Text style={styles.actionPillText}>
//                               {sh.receiving_status?.toLowerCase() === 'fully_received' ||
//                                sh.receiving_status?.toLowerCase() === 'received'
//                                 ? 'Received'
//                                 : 'Receiving'}
//                             </Text>
//                           </TouchableOpacity>
 
//                           <TouchableOpacity
//                             style={styles.actionPillPurple}
//                             onPress={() => openPdfInViewer(
//                               `https://procurement.itwork.center/api/vendor/orders/${relatedOrder.id}/shipments/${sh.id}/pdf`,
//                               `${sh.shipment_number} - Shipment Preview`
//                             )}
//                           >
//                             <FontAwesome6 name='eye' size={20} color='#fff' />
//                             <Text style={styles.actionPillText}>Preview</Text>
//                           </TouchableOpacity>
 
//                           <TouchableOpacity
//                             style={styles.actionPillRed}
//                             onPress={() => downloadPdf(
//                               `https://procurement.itwork.center/api/vendor/orders/${relatedOrder.id}/shipments/${sh.id}/pdf`,
//                               `${sh.shipment_number}_Shipment`
//                             )}
//                             disabled={updating}
//                           >
//                             <FontAwesome6 name='file-pdf' size={20} color='#fff' />
//                             <Text style={styles.actionPillText}>PDF</Text>
//                           </TouchableOpacity>

//                           <TouchableOpacity
//                             style={styles.actionPillGray}
//                             onPress={() => setExpandedShipmentId(isExpanded ? null : sh.id)}
//                           >
//                             <Text style={styles.actionPillText}>Items ({sh.items_count}) {isExpanded ? '▲' : '▼'}</Text>
//                           </TouchableOpacity>
//                           </ScrollView>
//                         </View>

//                         {isExpanded && sh.items && sh.items.length > 0 && (
//                           <View>
//                           <ScrollView horizontal showsHorizontalScrollIndicator={true} contentContainerStyle={{ borderWidth: 1, borderRadius: 10 }}>
//                             <View style={styles.shipmentItemsTable}>
//                               <View style={styles.shipmentTableHeader}>
//                                 <Text style={[styles.shipTh, { width: 30 }]}>#</Text>
//                                 <Text style={[styles.shipTh, { width: 140 }]}>ITEM</Text>
//                                 <Text style={[styles.shipTh, { width: 80 }]}>UNIT</Text>
//                                 <Text style={[styles.shipTh, { width: 80 }]}>ORDERED</Text>
//                                 <Text style={[styles.shipTh, { width: 90 }]}>PREV SHIPPED</Text>
//                                 <Text style={[styles.shipTh, { width: 90 }]}>THIS SHIPMENT</Text>
//                                 <Text style={[styles.shipTh, { width: 90 }]}>REMAINING</Text>
//                                 <Text style={[styles.shipTh, { width: 80 }]}>RECEIVED</Text>
//                                 <Text style={[styles.shipTh, { width: 120 }]}>STATUS</Text>
//                               </View>
//                               {sh.items.map((item, idx) => (
//                                 <View key={idx} style={styles.shipmentTableRow}>
//                                   <Text style={[styles.shipTd, { width: 30 }]}>{idx + 1}</Text>
//                                   <Text style={[styles.shipTd, { width: 140 }]}>{item.item_name}</Text>
//                                   <Text style={[styles.shipTd, { width: 80 }]}>{item?.unit || '-'}</Text>
//                                   {/* <View style={{ width: 90, alignItems: 'center' }}>
//                                     <Text style={styles.td}>{item.shipped_qty}</Text>
//                                     {item.ordered_qty > 0 && (
//                                       <View style={styles.progressBar}>
//                                         <View style={[styles.progressFill, { width: `${shippedPercent}%` }]} />
//                                       </View>
//                                     )}
//                                   </View> */}
//                                   <Text style={[styles.shipTd, { width: 80 }]}>{item.ordered_quantity}</Text>
//                                   <Text style={[styles.shipTd, { width: 90 }]}>{item.previously_shipped}</Text>
//                                   <Text style={[styles.shipTd, { width: 90 }]}>{item.shipped_quantity}</Text>
//                                   <Text style={[styles.shipTd, { width: 90 }]}>{item.remaining_quantity}</Text>
//                                   <Text style={[styles.shipTd, { width: 80 }]}>{item.received_quantity}</Text>
//                                   <View style={{ width: 120, alignItems: 'center' }}>
//                                     <View style={styles.tagGreenSmall}>
//                                       <Text style={styles.tagTextSmall}>{item.status}</Text>
//                                     </View>
//                                   </View>
//                                 </View>
//                               ))}
//                             </View>
//                           </ScrollView>
//                           {sh.notes && (
//                             <View style={styles.notesContainer}>
//                               <Text style={styles.notesLabel}>Notes:</Text>
//                               <Text style={styles.notesText}>{sh.notes}</Text>
//                             </View>
//                           )}
//                           </View>
//                         )}

//                         {/* {sh.notes && (
//                           <View style={styles.notesContainer}>
//                             <Text style={styles.notesLabel}>Notes:</Text>
//                             <Text style={styles.notesText}>{sh.notes}</Text>
//                           </View>
//                         )} */}
//                       </View>
//                     );
//                   })}
//                 </View>
//               </View>
//             )}
//           </View>
//         )}

//       </ScrollView>
 
//       <Modal visible={showCreateModal} animationType="slide" transparent>
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContent}>
//             <Text style={styles.modalTitle}>
//               Create Shipment - {currentShipmentOrder?.sale_order_number}
//             </Text>
//             <ScrollView showsVerticalScrollIndicator={false}>
//               <Text style={styles.label}>Shipment Date *</Text>
//               <TouchableOpacity style={styles.dateInput} onPress={() => setShowShipmentDatePicker(true)}>
//                 <MaterialCommunityIcons name="calendar" size={18} color="#94a3b8" />
//                 <Text style={styles.dateInputText}>{shipmentForm.shipment_date || 'Select date'}</Text>
//               </TouchableOpacity>
//               {showShipmentDatePicker && (
//                 <DateTimePicker
//                   value={shipmentForm.shipment_date ? new Date(shipmentForm.shipment_date) : new Date()}
//                   mode="date"
//                   onChange={(event, selectedDate) => {
//                     setShowShipmentDatePicker(false);
//                     if (selectedDate) {
//                       setShipmentForm(prev => ({ ...prev, shipment_date: selectedDate.toISOString().split('T')[0] }));
//                     }
//                   }}
//                 />
//               )}

//               <Text style={styles.label}>Expected Delivery *</Text>
//               <TouchableOpacity style={styles.dateInput} onPress={() => setShowExpectedDatePicker(true)}>
//                 <MaterialCommunityIcons name="calendar" size={18} color="#94a3b8" />
//                 <Text style={styles.dateInputText}>{shipmentForm.expected_delivery || 'Select date'}</Text>
//               </TouchableOpacity>
//               {showExpectedDatePicker && (
//                 <DateTimePicker
//                   value={shipmentForm.expected_delivery ? new Date(shipmentForm.expected_delivery) : new Date()}
//                   mode="date"
//                   onChange={(event, selectedDate) => {
//                     setShowExpectedDatePicker(false);
//                     if (selectedDate) {
//                       setShipmentForm(prev => ({ ...prev, expected_delivery: selectedDate.toISOString().split('T')[0] }));
//                     }
//                   }}
//                 />
//               )}

//               <Text style={styles.label}>Courier Name *</Text>
//               <TextInput style={styles.input} placeholder="TCS" value={shipmentForm.courier_name} onChangeText={(t) => setShipmentForm(prev => ({ ...prev, courier_name: t }))} />

//               <Text style={styles.label}>Tracking Number *</Text>
//               <TextInput style={styles.input} placeholder="TCS-123456" value={shipmentForm.tracking_number} onChangeText={(t) => setShipmentForm(prev => ({ ...prev, tracking_number: t }))} />

//               <Text style={styles.label}>Vehicle Number *</Text>
//               <TextInput style={styles.input} placeholder="ABC-1234" value={shipmentForm.vehicle_number} onChangeText={(t) => setShipmentForm(prev => ({ ...prev, vehicle_number: t }))} />

//               <Text style={styles.label}>Shipment Notes</Text>
//               <TextInput style={[styles.input, { height: 80, textAlignVertical: 'top' }]} multiline placeholder="Handle with care" value={shipmentForm.shipment_notes} onChangeText={(t) => setShipmentForm(prev => ({ ...prev, shipment_notes: t }))} />

//               <Text style={styles.label}>Quantity of Items to Ship</Text>
//               {shipmentForm.items.map((item, index) => {
//                 const orderItem = currentShipmentOrder?.items.find((oi) => oi.id === item.sale_order_item_id);
//                 return (
//                   <View key={index} style={styles.itemRow}>
//                     <TextInput
//                       style={styles.quantityInput}
//                       keyboardType="numeric"
//                       value={item.shipped_quantity.toString()}
//                       onChangeText={(val) => updateShippedQuantity(index, val)}
//                     />
//                     <Text style={styles.itemName}>{orderItem?.item_name} ({orderItem?.unit})</Text>
//                   </View>
//                 );
//               })}
//             </ScrollView>

//             <View style={styles.modalButtons}>
//               <TouchableOpacity style={styles.cancelBtn} onPress={() => { setShowCreateModal(false); setCurrentShipmentOrder(null); }}>
//                 <Text style={styles.cancelText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity style={styles.createBtn} onPress={handleCreateShipment} disabled={creatingShipment}>
//                 <Text style={styles.createText}>{creatingShipment ? 'Creating...' : 'Create Shipment'}</Text>
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>
 
//       <Modal
//         visible={showReceivingModal}
//         animationType="slide"
//         transparent
//         onRequestClose={() => setShowReceivingModal(false)}
//       >
//         <View style={styles.modalOverlay}>
//           <View style={styles.receivingModalContent}>
//             {selectedShipment && (
//               <>
//                 <View style={[
//                   styles.receivingHeader,
//                   (selectedShipment.receiving_status?.toLowerCase() === 'fully_received' ||
//                    selectedShipment.receiving_status?.toLowerCase() === 'received')
//                     ? { backgroundColor: '#0f766e' }
//                     : { backgroundColor: '#1e40af' }
//                 ]}>
//                   <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
//                     {(selectedShipment.receiving_status?.toLowerCase() === 'fully_received' ||
//                       selectedShipment.receiving_status?.toLowerCase() === 'received') ? (
//                       <MaterialCommunityIcons name="check-circle" size={24} color="#fff" />
//                     ) : (
//                       <MaterialCommunityIcons name="clock-outline" size={24} color="#fff" />
//                     )}
//                     <Text style={styles.receivingHeaderTitle}>Receiving Details</Text>
//                   </View>
//                   <TouchableOpacity onPress={() => setShowReceivingModal(false)}>
//                     <MaterialCommunityIcons name="close" size={24} color="#fff" />
//                   </TouchableOpacity>
//                 </View>

//                 <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1 }}>
//                   <View style={styles.shipmentInfoBar}>
//                     <Text style={styles.shipmentInfoText}>
//                       <Text style={{ fontWeight: '700' }}>{selectedShipment.shipment_number}</Text> | 
//                       {formatDateTime(selectedShipment.shipment_date)} | 
//                       {selectedShipment.courier_name} | 
//                       {selectedShipment.tracking_number}
//                     </Text>
//                   </View>

//                   {(selectedShipment.receiving_status?.toLowerCase() !== 'fully_received' &&
//                    selectedShipment.receiving_status?.toLowerCase() !== 'received') && (
//                     <View style={styles.awaitingContainer}>
//                       <MaterialCommunityIcons name="clock-outline" size={80} color="#cbd5e1" />
//                       <Text style={styles.awaitingTitle}>Receiving Not Started Yet</Text>
//                       <Text style={styles.awaitingSubtitle}>
//                         The admin has not recorded any receiving for this shipment yet.
//                       </Text>
//                     </View>
//                   )}

//                   {(selectedShipment.receiving_status?.toLowerCase() === 'fully_received' ||
//                    selectedShipment.receiving_status?.toLowerCase() === 'received') && (
//                     <View style={{ padding: 10 }}>
//                       <Text style={styles.sectionTitle}>ITEM-WISE RECEIVING DETAILS</Text>
//                       <ScrollView horizontal showsHorizontalScrollIndicator={false}>
//                         <View>
//                           <View style={styles.receivingTableHeader}>
//                             <Text style={[styles.receivingTh, { width: 30 }]}>#</Text>
//                             <Text style={[styles.receivingTh, { width: 140 }]}>ITEM</Text>
//                             <Text style={[styles.receivingTh, { width: 100 }]}>SHIPPED QTY</Text>
//                             <Text style={[styles.receivingTh, { width: 100 }]}>RECEIVED QTY</Text>
//                             <Text style={[styles.receivingTh, { width: 110 }]}>SHORT / EXCESS</Text>
//                             <Text style={[styles.receivingTh, { width: 90 }]}>% RECEIVED</Text>
//                             <Text style={[styles.receivingTh, { width: 80 }]}>NOTE</Text>
//                             <Text style={[styles.receivingTh, { width: 80 }]}>STATUS</Text>
//                           </View>

//                           {selectedShipment.items?.map((item, idx) => {
//                             const percent = item.shipped_quantity > 0
//                               ? Math.round((item.received_quantity / item.shipped_quantity) * 100)
//                               : 0;

//                             return (
//                               <View key={idx} style={styles.receivingTableRow}>
//                                 <Text style={[styles.receivingTd, { width: 30 }]}>{idx + 1}</Text>
//                                 <Text style={[styles.receivingTd, { width: 140 }]}>{item.item_name}</Text>
//                                 <Text style={[styles.receivingTd, { width: 100 }]}>{item.shipped_quantity}</Text>
//                                 <Text style={[styles.receivingTd, { width: 100 }]}>{item.received_quantity}</Text>
//                                 <Text style={[styles.receivingTd, { width: 110 }]}>✓ Full</Text>
//                                 <Text style={[styles.receivingTd, { width: 90 }]}>{percent}%</Text>
//                                 <Text style={[styles.receivingTd, { width: 80 }]}>ok</Text>
//                                 <View style={{ width: 80, alignItems: 'center' }}>
//                                   <View style={styles.okTag}>
//                                     <Text>OK</Text>
//                                   </View>
//                                 </View>
//                               </View>
//                             );
//                           })}
//                         </View>
//                       </ScrollView>

//                       <ScrollView horizontal>
//                       <View style={styles.receivingTotals}>
//                         <View style={styles.totalBox}>
//                           <Text style={styles.totalLabel}>TOTAL SHIPPED</Text>
//                           <Text style={styles.totalValue}>
//                             {selectedShipment.items?.reduce((sum, i) => sum + (i.shipped_quantity || 0), 0)}
//                           </Text>
//                         </View>
//                         <View style={styles.totalBox}>
//                           <Text style={styles.totalLabel}>TOTAL RECEIVED</Text>
//                           <Text style={styles.totalValue}>
//                             {selectedShipment.items?.reduce((sum, i) => sum + (i.received_quantity || 0), 0)}
//                           </Text>
//                         </View>
//                         <View style={styles.totalBox}>
//                           <Text style={styles.totalLabel}>TOTAL SHORT</Text>
//                           <Text style={styles.totalValueGreen}>✓ None</Text>
//                         </View>
//                         <View style={styles.totalBox}>
//                           <Text style={styles.totalLabel}>OVERALL</Text>
//                           <Text style={styles.totalValueGreen}>100%</Text>
//                         </View>
//                       </View>
//                       </ScrollView>
//                     </View>
//                   )}
//                 </ScrollView>

//                 <TouchableOpacity style={styles.closeBtn} onPress={() => setShowReceivingModal(false)}>
//                   <Text style={styles.closeBtnText}>✕ Close</Text>
//                 </TouchableOpacity>
//               </>
//             )}
//           </View>
//         </View>
//       </Modal>
//     </View>
//   );
// };

// export default OrderDetail;

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: '#0f172a' },
//   center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
//   backBtn: {
//     position: 'absolute',
//     top: 15,
//     left: 15,
//     zIndex: 100,
//     width: 46,
//     height: 46,
//     borderRadius: 23,
//     justifyContent: 'center',
//     alignItems: 'center',
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.15,
//     shadowRadius: 4,
//     elevation: 5,
//   },
//   mainCard: { backgroundColor: '#1e293b', borderRadius: 12, marginBottom: 10, overflow: 'hidden', borderWidth: 1, borderColor: '#334155' },
//   relatedCard: { backgroundColor: '#1e293b', borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderColor: '#334155' },
//   cardHeader: { padding: 16 },
//   headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
//   saleTitle: { color: '#fff', fontSize: 18, fontWeight: '700' },
//   shippedBadge: { backgroundColor: '#22c55e', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
//   pendingBadge: { backgroundColor: '#f59e0b', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
//   statusText: { color: '#fff', fontWeight: '700', fontSize: 13 },
//   actionBar: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
//   // actionBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#16a34a', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8, gap: 6 },
//   actionBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#38955b',borderWidth:1,borderColor:'#fff', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8, gap: 6 },
//   relatedactionBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#5951bd',borderWidth:1,borderColor:'#fff', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8, gap: 6 },
//   disabledBtn: { backgroundColor: '#474f5a', flexDirection: 'row', alignItems: 'center', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8, gap: 6 },
//   actionText: { color: '#fff', fontSize: 13, fontWeight: '600' },
//   statusDropdown: { paddingVertical: 8, paddingHorizontal: 16, backgroundColor: '#334155', borderRadius: 8 },
//   statusDropdownText: { color: '#fff', fontWeight: '700', fontSize: 13 },
//   dropdownMenu: { position: 'absolute', top: 45, right: 0, backgroundColor: '#1e293b', borderRadius: 8, padding: 8, zIndex: 100, borderWidth: 1, borderColor: '#334155', width: 180 },
//   dropdownItem: { paddingVertical: 10, paddingHorizontal: 12, borderRadius: 6 },
//   dropdownItemSelected: { backgroundColor: '#334155' },
//   dropdownItemDisabled: { backgroundColor: '#1e293b' },
//   dropdownItemText: { color: '#fff', fontSize: 14 },
//   updateBtn: { paddingVertical: 8, paddingHorizontal: 16, backgroundColor: '#22c55e', borderRadius: 8 },
//   updateText: { color: '#fff', fontWeight: '700' },
//   cardBody: { padding: 10, backgroundColor: '#1e293b' },
//   summaryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
//   summaryItem: { width: '48%', backgroundColor: '#334155', padding: 12, borderRadius: 10 },
//   summaryLabel: { color: '#94a3b8', fontSize: 12, marginBottom: 4 },
//   summaryValue: { color: '#e2e8f0', fontWeight: '600' },
//   summaryValueGreen: { color: '#22c55e', fontWeight: '600' },
//   totalBig: { color: '#fbbf24', fontSize: 18, fontWeight: '700' },
//   tagBlue: { backgroundColor: '#1e40af30', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, alignSelf: 'flex-start' },
//   tagText: { color: 'green', fontWeight: '600', textAlign: 'center' },
//   deliveryTag: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#334155', padding: 6, borderRadius: 12 },
//   deliveryText: { color: '#4ade80', fontWeight: '600' },
//   tagGreen: { backgroundColor: '#22c55e', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
//   tagOrange: { backgroundColor: '#f59e0b', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
//   tableSection: { padding: 16, backgroundColor: '#1e293b' },
//   sectionTitle: { color: '#fff', fontSize: 16, fontWeight: '700' },
//   tableHeader: { flexDirection: 'row', backgroundColor: '#334155', paddingVertical: 10 },
//   th: { color: '#cbd5e1', fontWeight: '700', textAlign: 'center', fontSize: 12 },
//   tableRow: { flexDirection: 'row', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#334155' },
//   td: { color: '#e2e8f0', fontSize: 13, textAlign: 'center' },
//   tdTotal: { color: '#fbbf24', fontWeight: '700', textAlign: 'center' },
//   statusCell: { justifyContent: 'center', alignItems: 'center' },
//   tagGreenSmall: { backgroundColor: '#22c55e30', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
//   tagOrangeSmall: { backgroundColor: '#f59e0b30', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
//   tagTextSmall: { color: '#fff', fontSize: 11, fontWeight: '600' },
//   progressBar: { height: 4, width: '80%', backgroundColor: '#334155', borderRadius: 4, marginTop: 4, overflow: 'hidden' },
//   progressFill: { height: 4, backgroundColor: '#22c55e', borderRadius: 4 },
//   totalFooter: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 4, backgroundColor: '#f0fdf4' },
//   footerLabel: { color: '#94a3b8', fontWeight: '600' },
//   footerTotal: { color: '#22c55e', fontWeight: '700', fontSize: 16 },
//   shipmentCard: { backgroundColor: '#334155', borderRadius: 12, padding: 10,marginTop:6},
//   shipmentHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
//   shipmentNumber: { color: '#fff', fontWeight: '700', fontSize: 16 },
//   shipmentDate: { color: '#94a3b8', fontSize: 13 },
//   shipmentActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 },
//   actionPillGreen: { flexDirection:'row', backgroundColor: '#22c55e20', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 20, borderWidth: 1, borderColor: '#22c55e',gap:6,justifyContent:"center",alignItems:'center' },
//   actionPillYellow: {flexDirection:'row', backgroundColor: '#eab30820', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: '#eab308',gap:6,justifyContent:"center",alignItems:'center' },
//   actionPillGray: {flexDirection:'row', backgroundColor: '#64748b20', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, borderWidth: 1, borderColor: '#fff',gap:6,justifyContent:"center",alignItems:'center' },
//   actionPillbrown: {flexDirection:'row', backgroundColor: '#64748b20', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: '#eab308',gap:6,justifyContent:"center",alignItems:'center' },
//   actionReciving: {flexDirection:'row', paddingHorizontal:10, borderRadius: 10,justifyContent:"center",alignItems:'center',borderWidth:1,borderColor:'#fff',gap:6,justifyContent:"center",alignItems:'center' },
//   actionPillPurple: { flexDirection:'row',justifyContent:"center",alignItems:'center', backgroundColor: '#8b5cf6', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, borderWidth: 1, borderColor: '#8b5cf6',borderWidth:1,borderColor:'#fff',gap:5},
//   actionPillRed: { flexDirection:'row',justifyContent:"center",alignItems:'center',backgroundColor: '#ef4444', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, borderWidth: 1, borderColor: '#ef4444',borderWidth:1,borderColor:'#fff',gap:5},
//   actionPillText: { color: '#fff', fontSize: 12, fontWeight: '600' },
//   shipmentItemsTable: { marginTop: 10, backgroundColor: '#1e293b', borderRadius: 8, overflow: 'hidden' },
//   shipmentTableHeader: { flexDirection: 'row', backgroundColor: '#334155' },
//   shipTh: { color: '#cbd5e1', fontWeight: '600', textAlign: 'center', fontSize: 12 },
//   shipmentTableRow: { flexDirection: 'row', paddingVertical: 4, borderBottomWidth: 1, borderBottomColor: '#475569' },
//   shipTd: { color: '#e2e8f0', fontSize: 13, textAlign: 'center' },
//   notesContainer: { backgroundColor: '#fefce8', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 8, marginTop: 8, borderLeftWidth: 4, borderLeftColor: '#eab308' },
//   notesLabel: { color: '#854d0e', fontWeight: '700', },
//   notesText: { color: '#713f12', fontSize: 14 },
//   pendingMessage: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#451a03', padding: 10, gap: 10 },
//   pendingMessageText: { color: '#fbbf24', fontSize: 14, fontWeight: '600' },
//   modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'center', alignItems: 'center' },
//   modalContent: { backgroundColor: '#1e293b', width: '92%', maxHeight: '85%', borderRadius: 12, padding: 16 },
//   modalTitle: { fontSize: 20, fontWeight: '700', color: '#fff', textAlign: 'center', marginBottom: 16 },
//   label: { color: '#94a3b8', fontSize: 14, marginTop: 12, marginBottom: 4 },
//   input: { backgroundColor: '#334155', color: '#fff', padding: 12, borderRadius: 8, fontSize: 15, marginBottom: 8 },
//   dateInput: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#334155', padding: 12, borderRadius: 8, marginBottom: 8 },
//   dateInputText: { color: '#fff', fontSize: 15 },
//   itemRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#334155', padding: 12, borderRadius: 8, marginTop: 8, gap: 8 },
//   itemName: { flex: 1, color: '#fff', fontSize: 15 },
//   quantityInput: { backgroundColor: '#1e293b', color: '#fff', width: 80, textAlign: 'center', padding: 8, borderRadius: 6 },
//   modalButtons: { flexDirection: 'row', gap: 12, marginTop: 20 },
//   cancelBtn: { flex: 1, padding: 14, backgroundColor: '#334155', borderRadius: 8, alignItems: 'center' },
//   createBtn: { flex: 1, padding: 14, backgroundColor: '#22c55e', borderRadius: 8, alignItems: 'center' },
//   cancelText: { color: '#fff', fontWeight: '600' },
//   createText: { color: '#fff', fontWeight: '700' },
//   receivingModalContent: { backgroundColor: '#fff', width: '95%', maxHeight: '92%', borderRadius: 12, overflow: 'hidden' },
//   receivingHeader: { padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
//   receivingHeaderTitle: { color: '#fff', fontSize: 18, fontWeight: '700' },
//   shipmentInfoBar: { backgroundColor: '#f8fafc', padding: 14, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
//   shipmentInfoText: { fontSize: 14, color: '#334155' },
//   awaitingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
//   awaitingTitle: { fontSize: 18, fontWeight: '600', color: '#334155', marginTop: 20 },
//   awaitingSubtitle: { fontSize: 14, color: '#64748b', textAlign: 'center', marginTop: 8 },
//   receivingTableHeader: { flexDirection: 'row', backgroundColor: '#f1f5f9', paddingVertical: 12 },
//   receivingTh: { color: '#64748b', fontWeight: '700', fontSize: 12, textAlign: 'center' },
//   receivingTableRow: { flexDirection: 'row', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
//   receivingTd: { color: '#334155', fontSize: 13, textAlign: 'center' },
//   receivingTotals: { flexDirection: 'row', backgroundColor: '#f0fdf4', padding: 8, margin:8, borderRadius: 10, justifyContent: 'space-between' },
//   totalBox: {marginHorizontal:10 },
//   totalLabel: { fontSize: 12, color: '#64748b', marginBottom: 4 },
//   totalValue: { fontSize: 18, fontWeight: '700', color: '#1e40af' },
//   totalValueGreen: { fontSize: 18, fontWeight: '700', color: '#10b981' },
//   closeBtn: { backgroundColor: '#334155', paddingVertical: 14, alignItems: 'center', margin: 16, borderRadius: 8 },
//   closeBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
// });







import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Alert,
  Modal,
  TextInput,
  PermissionsAndroid,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Feather from 'react-native-vector-icons/Feather';
import FontAwesome6 from 'react-native-vector-icons/FontAwesome6';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DateTimePicker from '@react-native-community/datetimepicker';
import ReactNativeBlobUtil from 'react-native-blob-util';
import { useColorScheme } from 'react-native';
import { lightTheme, darkTheme } from '../theme/theme';

const OrderDetail = ({ route, navigation }) => {
  const { id } = route.params;
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'light' ? lightTheme : darkTheme;

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [updating, setUpdating] = useState(false);
  const [mainSelectedStatus, setMainSelectedStatus] = useState('');
  const [mainShowDropdown, setMainShowDropdown] = useState(false);
  const [relatedSelectedStatus, setRelatedSelectedStatus] = useState('');
  const [relatedShowDropdown, setRelatedShowDropdown] = useState(false);
  const [expandedShipmentId, setExpandedShipmentId] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [currentShipmentOrder, setCurrentShipmentOrder] = useState(null);
  const [shipmentForm, setShipmentForm] = useState({
    shipment_date: '',
    expected_delivery: '',
    courier_name: '',
    tracking_number: '',
    vehicle_number: '',
    shipment_notes: '',
    items: [],
  });
  const [creatingShipment, setCreatingShipment] = useState(false);
  const [showShipmentDatePicker, setShowShipmentDatePicker] = useState(false);
  const [showExpectedDatePicker, setShowExpectedDatePicker] = useState(false);
  const [showReceivingModal, setShowReceivingModal] = useState(false);
  const [selectedShipment, setSelectedShipment] = useState(null);

  const statusOptions = [
    'pending', 'accepted', 'partially_shipped', 'shipped', 'completed', 'cancelled',
  ];

  const statusProgress = {
    pending: 0, accepted: 1, partially_shipped: 2, shipped: 3, completed: 4, cancelled: 5,
  };

  const canTransitionTo = (currentStatus, newStatus) => {
    if (!currentStatus || !newStatus) return true;
    if (newStatus === 'cancelled') return true;
    const currentLevel = statusProgress[currentStatus] ?? 0;
    const newLevel = statusProgress[newStatus] ?? 0;
    return newLevel >= currentLevel;
  };

  useEffect(() => {
    fetchOrder();
  }, []);

  const fetchOrder = async () => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('authToken');
      const res = await axios.get(
        `https://procurement.itwork.center/api/vendor/orders/${id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data?.success) {
        setData(res.data.data);
        setMainSelectedStatus(res.data.data.order.status);
        if (res.data.data.related_orders?.[0]) {
          setRelatedSelectedStatus(res.data.data.related_orders[0].status);
        }
      }
    } catch (err) {
      console.log('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId, newStatus, currentStatus) => {
    if (!canTransitionTo(currentStatus, newStatus)) {
      Alert.alert('Invalid Transition', `Cannot change from "${currentStatus}" to "${newStatus}".\nStatus cannot go backwards.`);
      return;
    }
    try {
      setUpdating(true);
      const token = await AsyncStorage.getItem('authToken');
      await axios.put(
        `https://procurement.itwork.center/api/vendor/orders/${orderId}/status`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } }
      );
      fetchOrder();
    } catch (err) {
      const errMsg = err?.response?.data?.message || err.message || 'Unknown error';
      Alert.alert('Status Update Failed', errMsg);
    } finally {
      setUpdating(false);
    }
  };

  const openCreateShipmentModal = (order) => {
    if (!order?.can_ship) {
      Alert.alert('Not Allowed', 'This order cannot be shipped at the moment.');
      return;
    }
    setCurrentShipmentOrder(order);
    const prefilledItems = order.items.map(item => ({
      sale_order_item_id: item.id,
      shipped_quantity: String(item.remaining_qty > 0 ? item.remaining_qty : 0),
    }));
    const today = new Date();
    const formatDate = (d) => d.toISOString().split('T')[0];
    const expectedDate = new Date(today);
    expectedDate.setDate(today.getDate() + (order.delivery_days || 0));
    const lastShipment = order.shipments?.length > 0 ? order.shipments[order.shipments.length - 1] : null;
    setShipmentForm({
      shipment_date: formatDate(today),
      expected_delivery: formatDate(expectedDate),
      courier_name: lastShipment?.courier_name || 'TCS',
      tracking_number: lastShipment?.tracking_number || '',
      vehicle_number: lastShipment?.vehicle_number || '',
      shipment_notes: lastShipment?.notes || order.notes || '',
      items: prefilledItems,
    });
    setShowCreateModal(true);
  };

  const handleCreateShipment = async () => {
    const { shipment_date, expected_delivery, courier_name, tracking_number, vehicle_number, shipment_notes, items } = shipmentForm;
    const parsedItems = items.map(i => ({
      sale_order_item_id: i.sale_order_item_id,
      shipped_quantity: parseFloat(i.shipped_quantity) || 0,
    }));
    if (!shipment_date || !expected_delivery || !courier_name || !tracking_number || !vehicle_number) {
      Alert.alert('Missing Fields', 'Please fill all required fields.');
      return;
    }
    if (!parsedItems.some(i => i.shipped_quantity > 0)) {
      Alert.alert('No Quantity', 'Please enter shipped quantity for at least one item.');
      return;
    }
    setCreatingShipment(true);
    try {
      const token = await AsyncStorage.getItem('authToken');
      await axios.post(
        `https://procurement.itwork.center/api/vendor/orders/${currentShipmentOrder.id}/shipment`,
        {
          shipment_date,
          expected_delivery,
          courier_name,
          tracking_number,
          vehicle_number,
          shipment_notes: shipment_notes || null,
          items: parsedItems,
        },
        { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } }
      );
      Alert.alert('Success', 'Shipment created successfully!');
      setShowCreateModal(false);
      setCurrentShipmentOrder(null);
      fetchOrder();
    } catch (error) {
      const errMsg = error?.response?.data?.message || error.message || 'Unknown error';
      Alert.alert('Shipment Failed', errMsg);
    } finally {
      setCreatingShipment(false);
    }
  };

  const updateShippedQuantity = (index, value) => {
    setShipmentForm(prev => ({
      ...prev,
      items: prev.items.map((item, i) =>
        i === index ? { ...item, shipped_quantity: value } : item
      ),
    }));
  };

  const openReceivingModal = (shipment) => {
    setSelectedShipment(shipment);
    setShowReceivingModal(true);
  };

  const formatDateTime = (iso) => {
    if (!iso) return '—';
    const d = new Date(iso);
    return (
      d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) +
      ', ' +
      d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })
    );
  };

  const openPdfInViewer = (pdfUrl, title = 'Document Preview') => {
    if (!pdfUrl) {
      Alert.alert('Error', 'PDF URL is not available');
      return;
    }
    navigation.navigate('PDFViewer', { pdfUrl, title });
  };

  const downloadPdf = async (pdfUrl, fileName) => {
    const writegranted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
      {
        title: 'App Write storage Permission',
        message: 'App needs access to your storage so you can download Pdf.',
        buttonNeutral: 'Ask Me Later',
        buttonNegative: 'Cancel',
        buttonPositive: 'OK',
      },
    );
    if (!pdfUrl) {
      Alert.alert('Error', 'PDF URL is not available');
      return;
    }
    try {
      const token = await AsyncStorage.getItem('authToken');
      if (!token) {
        Alert.alert('Error', 'Authentication token not found');
        return;
      }
      const config = {
        fileCache: true,
        appendExt: 'pdf',
        path: ReactNativeBlobUtil.fs.dirs.DownloadDir + `/${fileName}.pdf`,
        addAndroidDownloads: {
          useDownloadManager: true,
          notification: true,
          title: fileName,
          description: 'Downloading PDF...',
          mime: 'application/pdf',
        }
      };
      await ReactNativeBlobUtil.config(config).fetch('GET', pdfUrl, {
        Authorization: `Bearer ${token}`
      });
      Alert.alert('Success', `PDF downloaded successfully!\nSaved as: ${fileName}.pdf`);
    } catch (err) {
      console.error('Download Error:', err);
      Alert.alert('Download Failed', err.message || 'Could not download PDF');
    }
  };

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.header} />
      </View>
    );
  }

  if (!data || Object.keys(data).length === 0) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <TouchableOpacity
          style={[styles.reloadBtn, { backgroundColor: theme.header }]}
          onPress={fetchOrder}>
          <Text style={{ color: '#fff', fontSize: 18, fontWeight: '500' }}>Reload</Text>
        </TouchableOpacity>
        <Text style={{ color: theme.header, marginTop: 10 }}>Data not fetched correctly! Check your connection.</Text>
      </View>
    );
  }

  const mainOrder = data.order;
  const relatedOrder = data.related_orders?.[0];

  return (
    <View style={[styles.container, { backgroundColor: theme.background, paddingTop: insets.top }]}>
      <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back" color={theme.header} size={28} />
      </TouchableOpacity>

      <ScrollView contentContainerStyle={{ padding: 12 }} showsVerticalScrollIndicator={false}>
        <View style={[styles.mainCard, { backgroundColor: theme.cardbg, borderColor: colorScheme === 'light' ? '#e2e8f0' : '#334155' }]}>
          <LinearGradient
            colors={['#14562e', '#16a049']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.cardHeader}>
            <View style={styles.headerRow}>
              <MaterialCommunityIcons name="file-document-multiple" size={26} color="#fff" />
              <Text style={styles.saleTitle}>{mainOrder.sale_order_number}</Text>
              <View style={styles.shippedBadge}>
                <Text style={styles.statusText}>{mainOrder.status.toUpperCase()}</Text>
              </View>
            </View>

            <View style={styles.actionBar}>
              <TouchableOpacity
                style={[styles.actionBtn, !mainOrder.can_ship && styles.disabledBtn]}
                onPress={() => openCreateShipmentModal(mainOrder)}
                disabled={!mainOrder.can_ship}>
                <MaterialCommunityIcons name="truck-fast" size={18} color="#fff" />
                <Text style={styles.actionText}>Create Shipment</Text>
                <MaterialIcons name={mainOrder.can_ship ? "lock-open" : "lock"} size={20} color="#fff" />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() => openPdfInViewer(
                  `https://procurement.itwork.center/api/vendor/orders/${mainOrder.id}/pdf`,
                  `${mainOrder.sale_order_number} - Preview`
                )}>
                <MaterialCommunityIcons name="eye" size={18} color="#fff" />
                <Text style={styles.actionText}>Preview</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() => downloadPdf(
                  `https://procurement.itwork.center/api/vendor/orders/${mainOrder.id}/pdf`,
                  `${mainOrder.sale_order_number}_Order`
                )}>
                <MaterialCommunityIcons name="file-pdf-box" size={18} color="#fff" />
                <Text style={styles.actionText}>PDF</Text>
              </TouchableOpacity>

              <View style={{ position: 'relative' }}>
                <TouchableOpacity style={styles.statusDropdown} onPress={() => setMainShowDropdown(!mainShowDropdown)}>
                  <Text style={styles.statusDropdownText}>{mainSelectedStatus} {mainShowDropdown ? '▲' : '▼'}</Text>
                </TouchableOpacity>
                {mainShowDropdown && (
                  <View style={styles.dropdownMenu}>
                    {statusOptions.map((item) => {
                      const isAllowed = canTransitionTo(mainOrder.status, item);
                      return (
                        <TouchableOpacity
                          key={item}
                          style={[styles.dropdownItem, !isAllowed && styles.dropdownItemDisabled]}
                          disabled={!isAllowed}
                          onPress={() => {
                            setMainSelectedStatus(item);
                            setMainShowDropdown(false);
                          }}>
                          <Text style={styles.dropdownItemText}>
                            {item} {!isAllowed && '(Not Allowed)'}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                )}
              </View>

              <TouchableOpacity
                style={styles.updateBtn}
                onPress={() => updateOrderStatus(mainOrder.id, mainSelectedStatus, mainOrder.status)}
                disabled={updating}>
                <Text style={styles.updateText}>{updating ? 'Updating...' : 'Update'}</Text>
              </TouchableOpacity>
            </View>
          </LinearGradient>

          <View style={styles.cardBody}>
            <View style={styles.summaryGrid}>
              <View style={[styles.summaryItem, { backgroundColor: colorScheme === 'light' ? '#f8fafc' : '#334155' }]}>
                <Text style={[styles.summaryLabel, { color: theme.label }]}>PO NUMBER</Text>
                <Text style={[styles.summaryValueGreen, { color: theme.success || '#22c55e' }]}>{mainOrder.sale_order_number}</Text>
              </View>
              <View style={[styles.summaryItem, { backgroundColor: colorScheme === 'light' ? '#f8fafc' : '#334155' }]}>
                <Text style={[styles.summaryLabel, { color: theme.label }]}>ORDER DATE</Text>
                <Text style={[styles.summaryValue,{color:theme.header}]}>{formatDateTime(mainOrder.ordered_at)}</Text>
              </View>
              <View style={[styles.summaryItem, { backgroundColor: colorScheme === 'light' ? '#f8fafc' : '#334155' }]}>
                <Text style={[styles.summaryLabel, { color: theme.label }]}>PAYMENT TERMS</Text>
                <View style={styles.tagBlue}>
                  <Text style={styles.tagText}>{mainOrder.payment_terms}</Text>
                </View>
              </View>
              <View style={[styles.summaryItem, { backgroundColor: colorScheme === 'light' ? '#f8fafc' : '#334155' }]}>
                <Text style={[styles.summaryLabel, { color: theme.label }]}>DELIVERY DAYS</Text>
                <View style={styles.deliveryTag}>
                  <MaterialCommunityIcons name="truck-fast" size={16} color={theme.success || '#4ade80'} />
                  <Text style={[styles.deliveryText,{color:theme.header}]}>{mainOrder.delivery_days} days</Text>
                </View>
              </View>
              <View style={[styles.summaryItem, { backgroundColor: colorScheme === 'light' ? '#f8fafc' : '#334155' }]}>
                <Text style={[styles.summaryLabel, { color: theme.label }]}>STATUS</Text>
                <View style={styles.tagGreen}>
                  <Text style={styles.tagText}>{mainOrder.status}</Text>
                </View>
              </View>
              <View style={[styles.summaryItem, { backgroundColor: colorScheme === 'light' ? '#f8fafc' : '#334155' }]}>
                <Text style={[styles.summaryLabel, { color: theme.label }]}>TOTAL VALUE</Text>
                <Text style={[styles.totalBig, { color: theme.totalValue || '#fbbf24' }]}>PKR {Number(mainOrder.total_amount).toLocaleString()}.00</Text>
              </View>
            </View>
          </View>

          <View style={styles.tableSection}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>ORDER ITEMS ({mainOrder.items?.length || 0})</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View>
                <View style={[styles.tableHeader, { backgroundColor: colorScheme === 'light' ? '#f1f5f9' : '#334155' }]}>
                  <Text style={[styles.th, { width: 40,color:theme.header }]}>SR</Text>
                  <Text style={[styles.th, { width: 160,color:theme.header }]}>ITEM</Text>
                  <Text style={[styles.th, { width: 90,color:theme.header }]}>UNIT</Text>
                  <Text style={[styles.th, { width: 90,color:theme.header }]}>ORDERED</Text>
                  <Text style={[styles.th, { width: 90,color:theme.header }]}>SHIPPED</Text>
                  <Text style={[styles.th, { width: 100,color:theme.header }]}>REMAINING</Text>
                  <Text style={[styles.th, { width: 110,color:theme.header }]}>APPROVED QTY</Text>
                  <Text style={[styles.th, { width: 90,color:theme.header }]}>UNIT PRICE</Text>
                  <Text style={[styles.th, { width: 100,color:theme.header }]}>TOTAL</Text>
                  <Text style={[styles.th, { width: 120,color:theme.header }]}>STATUS</Text>
                </View>
                {mainOrder.items?.map((item, i) => {
                  const shippedPercent = item.ordered_qty > 0 ? (item.shipped_qty / item.ordered_qty) * 100 : 0;
                  return (
                    <View key={item.id} style={[styles.tableRow, { borderBottomColor: colorScheme === 'light' ? '#e2e8f0' : '#334155' }]}>
                      <Text style={[styles.td, { width: 40,color:theme.header }]}>{i + 1}</Text>
                      <Text style={[styles.td, { width: 160,color:theme.header }]}>{item.item_name || '-'}</Text>
                      <Text style={[styles.td, { width: 90,color:theme.header }]}>{item.unit || '-'}</Text>
                      <Text style={[styles.td, { width: 90,color:theme.header }]}>{item.ordered_qty || '-'}</Text>
                      <View style={{ width: 90, alignItems: 'center' }}>
                        <Text style={styles.td}>{item.shipped_qty}</Text>
                        {item.ordered_qty > 0 && (
                          <View style={[styles.progressBar, { backgroundColor: colorScheme === 'light' ? '#e2e8f0' : '#334155' }]}>
                            <View style={[styles.progressFill, { width: `${shippedPercent}%` }]} />
                          </View>
                        )}
                      </View>
                      <Text style={[styles.td, { width: 100,color:theme.header }]}>{item.remaining_qty}</Text>
                      <Text style={[styles.td, { width: 110,color:theme.header }]}>{item.approved_qty}</Text>
                      <Text style={[styles.td, { width: 90,color:theme.header }]}>{item.unit_price}</Text>
                      <Text style={[styles.tdTotal, { width: 100,color:theme.header }]}>{item.total_price}</Text>
                      <View style={[styles.statusCell, { width: 120 }]}>
                        <View style={styles.tagGreenSmall}>
                          <Text style={styles.tagTextSmall}>{item.ship_status}</Text>
                        </View>
                      </View>
                    </View>
                  );
                })}
              </View>
            </ScrollView>
            <View style={[styles.totalFooter, { backgroundColor: colorScheme === 'light' ? '#f0fdf4' : '#1a3c34' }]}>
              <Text style={[styles.footerLabel, { color: theme.label }]}>Total Order Value:</Text>
              <Text style={[styles.footerTotal, { color: theme.success || '#22c55e' }]}>PKR {Number(mainOrder.total_amount).toLocaleString()}.00</Text>
            </View>
          </View>

          {mainOrder.shipments?.length > 0 && (
            <View style={styles.shipmentSection}>
              <Text style={[styles.sectionTitle, { color: theme.text, paddingHorizontal: 16, paddingVertical: 12 }]}>SHIPMENT HISTORY ({mainOrder.shipments.length})</Text>
              {mainOrder.shipments.map((sh) => {
                const isExpanded = expandedShipmentId === sh.id;
                return (
                  <View key={sh.id} style={[styles.shipmentCard, { backgroundColor: colorScheme === 'light' ? '#ffffff' : '#334155', borderColor: colorScheme === 'light' ? '#e2e8f0' : '#475569' }]}>
                    <View style={styles.shipmentHeader}>
                      <View style={{ backgroundColor: '#22c55e', padding: 8, borderRadius: 8 }}>
                        <MaterialCommunityIcons name="truck" size={24} color="#fff" />
                      </View>
                      <View style={{ marginLeft: 12, flex: 1 }}>
                        <Text style={[styles.shipmentNumber, { color: theme.text }]}>{sh.shipment_number}</Text>
                        <Text style={[styles.shipmentDate, { color: theme.label }]}>
                          {formatDateTime(sh.shipment_date)} | {sh.courier_name} | {sh.tracking_number} | {sh.vehicle_number}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.shipmentActions}>
                      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                        <View style={styles.actionPillGreen}>
                          {sh.shipment_type === 'complete' && <FontAwesome name="check-circle" size={18} color="#22c55e" />}
                          <Text style={[styles.actionPillText,{color:'#22c55e'}]}>{sh.shipment_type} Shipment</Text>
                        </View>
                        <View style={styles.actionPillYellow}>
                          <Feather name="clock" size={18} color="#eab308" />
                          <Text style={[styles.actionPillText,{color:'#eab308'}]}>{sh.status} Dispatch</Text>
                        </View>
                        <View style={styles.actionPillbrown}>
                          <Feather name="clock" size={18} color="#eab308" />
                          <Text style={[styles.actionPillText,{color:'#eab308'}]}>{sh.receiving_status} Receiving</Text>
                        </View>
                      </ScrollView>

                      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                        <TouchableOpacity
                          style={[styles.actionReciving, {
                            backgroundColor: (sh.receiving_status?.toLowerCase() === 'fully_received' || sh.receiving_status?.toLowerCase() === 'received') ? '#0d8e83' : '#3470da'
                          }]}
                          onPress={() => openReceivingModal(sh)}>
                          <Text style={styles.actionPillText}>
                            {(sh.receiving_status?.toLowerCase() === 'fully_received' || sh.receiving_status?.toLowerCase() === 'received') ? 'Received' : 'Receiving'}
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.actionPillPurple}
                          onPress={() => openPdfInViewer(
                            `https://procurement.itwork.center/api/vendor/orders/${mainOrder.id}/shipments/${sh.id}/pdf`,
                            `${sh.shipment_number} - Shipment Preview`
                          )}>
                          <FontAwesome6 name="eye" size={18} color="#fff" />
                          <Text style={styles.actionPillText}>Preview</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.actionPillRed}
                          onPress={() => downloadPdf(
                            `https://procurement.itwork.center/api/vendor/orders/${mainOrder.id}/shipments/${sh.id}/pdf`,
                            `${sh.shipment_number}_Shipment`
                          )}>
                          <FontAwesome6 name="file-pdf" size={18} color="#fff" />
                          <Text style={styles.actionPillText}>PDF</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.actionPillGray}
                          onPress={() => setExpandedShipmentId(isExpanded ? null : sh.id)}>
                          <Text style={[styles.actionPillText,{color:theme.header}]}>Items ({sh.items_count}) {isExpanded ? '▲' : '▼'}</Text>
                        </TouchableOpacity>
                      </ScrollView>
                    </View>

                    {isExpanded && sh.items && sh.items.length > 0 && (
                      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ borderWidth: 1, borderRadius: 10, borderColor: colorScheme === 'light' ? '#e2e8f0' : '#475569' }}>
                        <View style={styles.shipmentItemsTable}>
                          <View style={[styles.shipmentTableHeader, { backgroundColor: colorScheme === 'light' ? '#f1f5f9' : '#334155' }]}>
                            <Text style={[styles.shipTh, { width: 30 }]}>#</Text>
                            <Text style={[styles.shipTh, { width: 140 }]}>ITEM</Text>
                            <Text style={[styles.shipTh, { width: 80 }]}>UNIT</Text>
                            <Text style={[styles.shipTh, { width: 80 }]}>ORDERED</Text>
                            <Text style={[styles.shipTh, { width: 90 }]}>PREV SHIPPED</Text>
                            <Text style={[styles.shipTh, { width: 90 }]}>THIS SHIPMENT</Text>
                            <Text style={[styles.shipTh, { width: 90 }]}>REMAINING</Text>
                            <Text style={[styles.shipTh, { width: 80 }]}>RECEIVED</Text>
                            <Text style={[styles.shipTh, { width: 120 }]}>STATUS</Text>
                          </View>
                          {sh.items.map((item, idx) => (
                            <View key={idx} style={[styles.shipmentTableRow, { backgroundColor: colorScheme === 'light' ? '#ffffff' : '#475569' }]}>
                              <Text style={[styles.shipTd, { width: 30 }]}>{idx + 1}</Text>
                              <Text style={[styles.shipTd, { width: 140 }]}>{item.item_name}</Text>
                              <Text style={[styles.shipTd, { width: 80 }]}>{item.unit || '-'}</Text>
                              <Text style={[styles.shipTd, { width: 80 }]}>{item.ordered_quantity}</Text>
                              <Text style={[styles.shipTd, { width: 90 }]}>{item.previously_shipped}</Text>
                              <Text style={[styles.shipTd, { width: 90 }]}>{item.shipped_quantity}</Text>
                              <Text style={[styles.shipTd, { width: 90 }]}>{item.remaining_quantity}</Text>
                              <Text style={[styles.shipTd, { width: 80 }]}>{item.received_quantity}</Text>
                              <View style={{ width: 120, alignItems: 'center' }}>
                                <View style={styles.tagGreenSmall}>
                                  <Text style={styles.tagTextSmall}>{item.status}</Text>
                                </View>
                              </View>
                            </View>
                          ))}
                        </View>
                      </ScrollView>
                    )}
                  </View>
                );
              })}
            </View>
          )}
        </View>

        {relatedOrder && (
          <View style={[styles.relatedCard, { backgroundColor: theme.cardbg, borderColor: colorScheme === 'light' ? '#e2e8f0' : '#334155' }]}>
            <LinearGradient
              colors={['#1f1c4f', '#4137c5']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.cardHeader}>
              <View style={styles.headerRow}>
                <MaterialCommunityIcons name="file-document-multiple" size={26} color="#fff" />
                <Text style={styles.saleTitle}>{relatedOrder.sale_order_number}</Text>
                <View style={styles.pendingBadge}>
                  <Text style={styles.statusText}>{relatedOrder.status.toUpperCase()}</Text>
                </View>
              </View>

              <View style={styles.actionBar}>
                <TouchableOpacity
                  style={[styles.actionBtn, !relatedOrder.can_ship && styles.disabledBtn]}
                  onPress={() => openCreateShipmentModal(relatedOrder)}
                  disabled={!relatedOrder.can_ship}>
                  <MaterialCommunityIcons name="truck-fast" size={18} color="#fff" />
                  <Text style={styles.actionText}>Create Shipment</Text>
                  <MaterialIcons name={relatedOrder.can_ship ? "lock-open" : "lock"} size={20} color="#fff" />
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.actionBtn}
                  onPress={() => openPdfInViewer(
                    `https://procurement.itwork.center/api/vendor/orders/${relatedOrder.id}/pdf`,
                    `${relatedOrder.sale_order_number} - Preview`
                  )}>
                  <MaterialCommunityIcons name="eye" size={18} color="#fff" />
                  <Text style={styles.actionText}>Preview</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.actionBtn}
                  onPress={() => downloadPdf(
                    `https://procurement.itwork.center/api/vendor/orders/${relatedOrder.id}/pdf`,
                    `${relatedOrder.sale_order_number}_Order`
                  )}>
                  <MaterialCommunityIcons name="file-pdf-box" size={18} color="#fff" />
                  <Text style={styles.actionText}>PDF</Text>
                </TouchableOpacity>

                <View style={{ position: 'relative' }}>
                  <TouchableOpacity style={styles.statusDropdown} onPress={() => setRelatedShowDropdown(!relatedShowDropdown)}>
                    <Text style={styles.statusDropdownText}>{relatedSelectedStatus} {relatedShowDropdown ? '▲' : '▼'}</Text>
                  </TouchableOpacity>
                  {relatedShowDropdown && (
                    <View style={styles.dropdownMenu}>
                      {statusOptions.map((item) => {
                        const isAllowed = canTransitionTo(relatedOrder.status, item);
                        return (
                          <TouchableOpacity
                            key={item}
                            style={[styles.dropdownItem, !isAllowed && styles.dropdownItemDisabled]}
                            disabled={!isAllowed}
                            onPress={() => {
                              setRelatedSelectedStatus(item);
                              setRelatedShowDropdown(false);
                            }}>
                            <Text style={styles.dropdownItemText}>
                              {item} {!isAllowed && '(Not Allowed)'}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  )}
                </View>

                <TouchableOpacity
                  style={styles.updateBtn}
                  onPress={() => updateOrderStatus(relatedOrder.id, relatedSelectedStatus, relatedOrder.status)}
                  disabled={updating}>
                  <Text style={styles.updateText}>{updating ? 'Updating...' : 'Update'}</Text>
                </TouchableOpacity>
              </View>
            </LinearGradient>

            <View style={styles.cardBody}>
              <View style={styles.summaryGrid}>
                <View style={[styles.summaryItem, { backgroundColor: colorScheme === 'light' ? '#f8fafc' : '#334155' }]}>
                  <Text style={[styles.summaryLabel, { color: theme.label }]}>PO NUMBER</Text>
                  <Text style={[styles.summaryValueGreen, { color: theme.success || '#22c55e' }]}>{relatedOrder.sale_order_number}</Text>
                </View>
                <View style={[styles.summaryItem, { backgroundColor: colorScheme === 'light' ? '#f8fafc' : '#334155' }]}>
                  <Text style={[styles.summaryLabel, { color: theme.label }]}>ORDER DATE</Text>
                  <Text style={[styles.summaryValue,{color:theme.header}]}>{formatDateTime(relatedOrder.ordered_at || mainOrder.ordered_at)}</Text>
                </View>
                <View style={[styles.summaryItem, { backgroundColor: colorScheme === 'light' ? '#f8fafc' : '#334155' }]}>
                  <Text style={[styles.summaryLabel, { color: theme.label }]}>PAYMENT TERMS</Text>
                  <View style={styles.tagBlue}>
                    <Text style={styles.tagText}>{relatedOrder.payment_terms}</Text>
                  </View>
                </View>
                <View style={[styles.summaryItem, { backgroundColor: colorScheme === 'light' ? '#f8fafc' : '#334155' }]}>
                  <Text style={[styles.summaryLabel, { color: theme.label }]}>DELIVERY DAYS</Text>
                  <View style={styles.deliveryTag}>
                    <MaterialCommunityIcons name="truck-fast" size={16} color={theme.success || '#4ade80'} />
                    <Text style={[styles.deliveryText,{color:theme.header}]}>{relatedOrder.delivery_days} days</Text>
                  </View>
                </View>
                <View style={[styles.summaryItem, { backgroundColor: colorScheme === 'light' ? '#f8fafc' : '#334155' }]}>
                  <Text style={[styles.summaryLabel, { color: theme.label }]}>STATUS</Text>
                  <View style={styles.tagOrange}>
                    <Text style={styles.tagText}>{relatedOrder.status}</Text>
                  </View>
                </View>
                <View style={[styles.summaryItem, { backgroundColor: colorScheme === 'light' ? '#f8fafc' : '#334155' }]}>
                  <Text style={[styles.summaryLabel, { color: theme.label }]}>TOTAL VALUE</Text>
                  <Text style={[styles.totalBig, { color: theme.totalValue || '#fbbf24' }]}>PKR {Number(relatedOrder.total_amount).toLocaleString()}.00</Text>
                </View>
              </View>
            </View>

            <View style={styles.tableSection}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>ORDER ITEMS ({relatedOrder.items?.length || 0})</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View>
                  <View style={[styles.tableHeader, { backgroundColor: colorScheme === 'light' ? '#f1f5f9' : '#334155' }]}>
                    <Text style={[styles.th, { width: 40,color:theme.header }]}>SR</Text>
                    <Text style={[styles.th, { width: 160,color:theme.header }]}>ITEM</Text>
                    <Text style={[styles.th, { width: 90,color:theme.header }]}>UNIT</Text>
                    <Text style={[styles.th, { width: 90,color:theme.header }]}>ORDERED</Text>
                    <Text style={[styles.th, { width: 90,color:theme.header }]}>SHIPPED</Text>
                    <Text style={[styles.th, { width: 100,color:theme.header }]}>REMAINING</Text>
                    <Text style={[styles.th, { width: 110,color:theme.header }]}>APPROVED QTY</Text>
                    <Text style={[styles.th, { width: 90,color:theme.header }]}>UNIT PRICE</Text>
                    <Text style={[styles.th, { width: 100,color:theme.header }]}>TOTAL</Text>
                    <Text style={[styles.th, { width: 120,color:theme.header }]}>STATUS</Text>
                  </View>
                  {relatedOrder.items?.map((item, i) => (
                    <View key={item.id} style={[styles.tableRow, { borderBottomColor: colorScheme === 'light' ? '#e2e8f0' : '#334155' }]}>
                      <Text style={[styles.td, { width: 40,color:theme.header }]}>{i + 1}</Text>
                      <Text style={[styles.td, { width: 160,color:theme.header }]}>{item.item_name}</Text>
                      <Text style={[styles.td, { width: 90,color:theme.header }]}>{item.unit || '-'}</Text>
                      <Text style={[styles.td, { width: 90,color:theme.header }]}>{item.ordered_qty?.toFixed(2)}</Text>
                      <Text style={[styles.td, { width: 90,color:theme.header }]}>{item.shipped_qty}</Text>
                      <Text style={[styles.td, { width: 100,color:theme.header }]}>{item.remaining_qty?.toFixed(2)}</Text>
                      <Text style={[styles.td, { width: 110,color:theme.header }]}>{item.approved_qty || '-'}</Text>
                      <Text style={[styles.td, { width: 90,color:theme.header }]}>{item.unit_price}</Text>
                      <Text style={[styles.tdTotal, { width: 100,color:theme.header }]}>{item.total_price}</Text>
                      <View style={[styles.statusCell, { width: 120 }]}>
                        <View style={styles.tagOrangeSmall}>
                          <Text style={styles.tagTextSmall}>{item.ship_status || 'N/A'}</Text>
                        </View>
                      </View>
                    </View>
                  ))}
                </View>
              </ScrollView>
              <View style={[styles.totalFooter, { backgroundColor: colorScheme === 'light' ? '#f0fdf4' : '#1a3c34' }]}>
                <Text style={[styles.footerLabel, { color: theme.label }]}>Total Order Value:</Text>
                <Text style={[styles.footerTotal, { color: theme.success || '#22c55e' }]}>PKR {Number(relatedOrder.total_amount).toLocaleString()}.00</Text>
              </View>
            </View>

            {relatedOrder.shipments?.length > 0 && (
              <View style={styles.shipmentSection}>
                <Text style={[styles.sectionTitle, { color: theme.text, paddingHorizontal: 16, paddingVertical: 12 }]}>SHIPMENT HISTORY ({relatedOrder.shipments.length})</Text>
                {relatedOrder.shipments.map((sh) => {
                  const isExpanded = expandedShipmentId === sh.id;
                  return (
                    <View key={sh.id} style={[styles.shipmentCard, { backgroundColor: colorScheme === 'light' ? '#ffffff' : '#334155', borderColor: colorScheme === 'light' ? '#e2e8f0' : '#475569' }]}>
                      <View style={styles.shipmentHeader}>
                        <View style={{ backgroundColor: '#22c55e', padding: 8, borderRadius: 8 }}>
                          <MaterialCommunityIcons name="truck" size={24} color="#fff" />
                        </View>
                        <View style={{ marginLeft: 12, flex: 1 }}>
                          <Text style={[styles.shipmentNumber, { color: theme.text }]}>{sh.shipment_number}</Text>
                          <Text style={[styles.shipmentDate, { color: theme.label }]}>
                            {formatDateTime(sh.shipment_date)} | {sh.courier_name} | {sh.tracking_number} | {sh.vehicle_number}
                          </Text>
                        </View>
                      </View>

                      <View style={styles.shipmentActions}>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                          <View style={styles.actionPillGreen}>
                            {sh.shipment_type === 'complete' && <FontAwesome name="check-circle" size={18} color="#22c55e" />}
                            <Text style={[styles.actionPillText,{color:'#22c55e'}]}>{sh.shipment_type} Shipment</Text>
                          </View>
                          <View style={styles.actionPillYellow}>
                            <Feather name="clock" size={18} color="#eab308" />
                            <Text style={[styles.actionPillText,{color:'#eab308'}]}>{sh.status} Dispatch</Text>
                          </View>
                          <View style={styles.actionPillbrown}>
                            <Feather name="clock" size={18} color="#eab308" />
                            <Text style={[styles.actionPillText,{color:'#eab308'}]}>{sh.receiving_status} Receiving</Text>
                          </View>
                        </ScrollView>

                        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                          <TouchableOpacity
                            style={[styles.actionReciving, {
                              backgroundColor: (sh.receiving_status?.toLowerCase() === 'fully_received' || sh.receiving_status?.toLowerCase() === 'received') ? '#0d8e83' : '#3470da'
                            }]}
                            onPress={() => openReceivingModal(sh)}>
                            <Text style={styles.actionPillText}>
                              {(sh.receiving_status?.toLowerCase() === 'fully_received' || sh.receiving_status?.toLowerCase() === 'received') ? 'Received' : 'Receiving'}
                            </Text>
                          </TouchableOpacity>

                          <TouchableOpacity
                            style={styles.actionPillPurple}
                            onPress={() => openPdfInViewer(
                              `https://procurement.itwork.center/api/vendor/orders/${relatedOrder.id}/shipments/${sh.id}/pdf`,
                              `${sh.shipment_number} - Shipment Preview`
                            )}>
                            <FontAwesome6 name="eye" size={18} color="#fff" />
                            <Text style={styles.actionPillText}>Preview</Text>
                          </TouchableOpacity>

                          <TouchableOpacity
                            style={styles.actionPillRed}
                            onPress={() => downloadPdf(
                              `https://procurement.itwork.center/api/vendor/orders/${relatedOrder.id}/shipments/${sh.id}/pdf`,
                              `${sh.shipment_number}_Shipment`
                            )}>
                            <FontAwesome6 name="file-pdf" size={18} color="#fff" />
                            <Text style={styles.actionPillText}>PDF</Text>
                          </TouchableOpacity>

                          <TouchableOpacity
                            style={styles.actionPillGray}
                            onPress={() => setExpandedShipmentId(isExpanded ? null : sh.id)}>
                            <Text style={[styles.actionPillText,{color:theme.header}]}>Items ({sh.items_count}) {isExpanded ? '▲' : '▼'}</Text>
                          </TouchableOpacity>
                        </ScrollView>
                      </View>

                      {isExpanded && sh.items && sh.items.length > 0 && (
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ borderWidth: 1, borderRadius: 10, borderColor: colorScheme === 'light' ? '#e2e8f0' : '#475569' }}>
                          <View style={styles.shipmentItemsTable}>
                            <View style={[styles.shipmentTableHeader, { backgroundColor: colorScheme === 'light' ? '#f1f5f9' : '#334155' }]}>
                              <Text style={[styles.shipTh, { width: 30,color:theme.header }]}>#</Text>
                              <Text style={[styles.shipTh, { width: 140,color:theme.header }]}>ITEM</Text>
                              <Text style={[styles.shipTh, { width: 80,color:theme.header }]}>UNIT</Text>
                              <Text style={[styles.shipTh, { width: 80,color:theme.header }]}>ORDERED</Text>
                              <Text style={[styles.shipTh, { width: 90,color:theme.header }]}>PREV SHIPPED</Text>
                              <Text style={[styles.shipTh, { width: 90,color:theme.header }]}>THIS SHIPMENT</Text>
                              <Text style={[styles.shipTh, { width: 90,color:theme.header }]}>REMAINING</Text>
                              <Text style={[styles.shipTh, { width: 80,color:theme.header }]}>RECEIVED</Text>
                              <Text style={[styles.shipTh, { width: 120,color:theme.header }]}>STATUS</Text>
                            </View>
                            {sh.items.map((item, idx) => (
                              <View key={idx} style={[styles.shipmentTableRow, { backgroundColor: colorScheme === 'light' ? '#ffffff' : '#475569' }]}>
                                <Text style={[styles.shipTd, { width: 30,color:theme.header }]}>{idx + 1}</Text>
                                <Text style={[styles.shipTd, { width: 140,color:theme.header }]}>{item.item_name}</Text>
                                <Text style={[styles.shipTd, { width: 80,color:theme.header }]}>{item.unit || '-'}</Text>
                                <Text style={[styles.shipTd, { width: 80,color:theme.header }]}>{item.ordered_quantity}</Text>
                                <Text style={[styles.shipTd, { width: 90,color:theme.header }]}>{item.previously_shipped}</Text>
                                <Text style={[styles.shipTd, { width: 90,color:theme.header }]}>{item.shipped_quantity}</Text>
                                <Text style={[styles.shipTd, { width: 90,color:theme.header }]}>{item.remaining_quantity}</Text>
                                <Text style={[styles.shipTd, { width: 80,color:theme.header }]}>{item.received_quantity}</Text>
                                <View style={{ width: 120, alignItems: 'center' }}>
                                  <View style={styles.tagGreenSmall}>
                                    <Text style={styles.tagTextSmall}>{item.status}</Text>
                                  </View>
                                </View>
                              </View>
                            ))}
                          </View>
                        </ScrollView>
                      )}
                    </View>
                  );
                })}
              </View>
            )}
          </View>
        )}
      </ScrollView>

      <Modal visible={showCreateModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.cardbg }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>Create Shipment - {currentShipmentOrder?.sale_order_number}</Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={[styles.label, { color: theme.label }]}>Shipment Date *</Text>
              <TouchableOpacity style={[styles.dateInput, { backgroundColor: theme.inputBg }]} onPress={() => setShowShipmentDatePicker(true)}>
                <MaterialCommunityIcons name="calendar" size={18} color={theme.placeholder} />
                <Text style={[styles.dateInputText, { color: theme.text }]}>{shipmentForm.shipment_date || 'Select date'}</Text>
              </TouchableOpacity>

              <Text style={[styles.label, { color: theme.label }]}>Expected Delivery *</Text>
              <TouchableOpacity style={[styles.dateInput, { backgroundColor: theme.inputBg }]} onPress={() => setShowExpectedDatePicker(true)}>
                <MaterialCommunityIcons name="calendar" size={18} color={theme.placeholder} />
                <Text style={[styles.dateInputText, { color: theme.text }]}>{shipmentForm.expected_delivery || 'Select date'}</Text>
              </TouchableOpacity>

              <Text style={[styles.label, { color: theme.label }]}>Courier Name *</Text>
              <TextInput
                style={[styles.input, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.inputBorder }]}
                placeholder="TCS"
                placeholderTextColor={theme.placeholder}
                value={shipmentForm.courier_name}
                onChangeText={(t) => setShipmentForm(prev => ({ ...prev, courier_name: t }))}
              />

              <Text style={[styles.label, { color: theme.label }]}>Tracking Number *</Text>
              <TextInput
                style={[styles.input, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.inputBorder }]}
                placeholder="TCS-123456"
                placeholderTextColor={theme.placeholder}
                value={shipmentForm.tracking_number}
                onChangeText={(t) => setShipmentForm(prev => ({ ...prev, tracking_number: t }))}
              />

              <Text style={[styles.label, { color: theme.label }]}>Vehicle Number *</Text>
              <TextInput
                style={[styles.input, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.inputBorder }]}
                placeholder="ABC-1234"
                placeholderTextColor={theme.placeholder}
                value={shipmentForm.vehicle_number}
                onChangeText={(t) => setShipmentForm(prev => ({ ...prev, vehicle_number: t }))}
              />

              <Text style={[styles.label, { color: theme.label }]}>Shipment Notes</Text>
              <TextInput
                style={[styles.input, { height: 80, textAlignVertical: 'top', backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.inputBorder }]}
                multiline
                placeholder="Handle with care"
                placeholderTextColor={theme.placeholder}
                value={shipmentForm.shipment_notes}
                onChangeText={(t) => setShipmentForm(prev => ({ ...prev, shipment_notes: t }))}
              />

              <Text style={[styles.label, { color: theme.label }]}>Quantity of Items to Ship</Text>
              {shipmentForm.items.map((item, index) => {
                const orderItem = currentShipmentOrder?.items.find((oi) => oi.id === item.sale_order_item_id);
                return (
                  <View key={index} style={[styles.itemRow, { backgroundColor: theme.inputBg }]}>
                    <TextInput
                      style={[styles.quantityInput, { backgroundColor: colorScheme === 'light' ? '#f8fafc' : '#1e293b', color: theme.text }]}
                      keyboardType="numeric"
                      value={item.shipped_quantity.toString()}
                      onChangeText={(val) => updateShippedQuantity(index, val)}
                    />
                    <Text style={[styles.itemName, { color: theme.text }]}>{orderItem?.item_name} ({orderItem?.unit})</Text>
                  </View>
                );
              })}
            </ScrollView>

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => { setShowCreateModal(false); setCurrentShipmentOrder(null); }}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.createBtn} onPress={handleCreateShipment} disabled={creatingShipment}>
                <Text style={styles.createText}>{creatingShipment ? 'Creating...' : 'Create Shipment'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showReceivingModal} animationType="slide" transparent onRequestClose={() => setShowReceivingModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.receivingModalContent, { backgroundColor: colorScheme === 'light' ? '#fff' : '#1e293b' }]}>
            {selectedShipment && (
              <>
                <View style={[styles.receivingHeader, {
                  backgroundColor: (selectedShipment.receiving_status?.toLowerCase() === 'fully_received' || selectedShipment.receiving_status?.toLowerCase() === 'received') ? '#0f766e' : '#1e40af'
                }]}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    {(selectedShipment.receiving_status?.toLowerCase() === 'fully_received' || selectedShipment.receiving_status?.toLowerCase() === 'received') ? (
                      <MaterialCommunityIcons name="check-circle" size={24} color="#fff" />
                    ) : (
                      <MaterialCommunityIcons name="clock-outline" size={24} color="#fff" />
                    )}
                    <Text style={styles.receivingHeaderTitle}>Receiving Details</Text>
                  </View>
                  <TouchableOpacity onPress={() => setShowReceivingModal(false)}>
                    <MaterialCommunityIcons name="close" size={24} color="#fff" />
                  </TouchableOpacity>
                </View>

                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1 }}>
                  <View style={styles.shipmentInfoBar}>
                    <Text style={[styles.shipmentInfoText, { color: colorScheme === 'light' ? '#334155' : '#e2e8f0' }]}>
                      <Text style={{ fontWeight: '700' }}>{selectedShipment.shipment_number}</Text> | 
                      {formatDateTime(selectedShipment.shipment_date)} | 
                      {selectedShipment.courier_name} | 
                      {selectedShipment.tracking_number}
                    </Text>
                  </View>

                  {(selectedShipment.receiving_status?.toLowerCase() !== 'fully_received' && selectedShipment.receiving_status?.toLowerCase() !== 'received') && (
                    <View style={styles.awaitingContainer}>
                      <MaterialCommunityIcons name="clock-outline" size={80} color={colorScheme === 'light' ? '#cbd5e1' : '#64748b'} />
                      <Text style={[styles.awaitingTitle, { color: colorScheme === 'light' ? '#334155' : '#e2e8f0' }]}>Receiving Not Started Yet</Text>
                      <Text style={[styles.awaitingSubtitle, { color: colorScheme === 'light' ? '#64748b' : '#94a3b8' }]}>The admin has not recorded any receiving for this shipment yet.</Text>
                    </View>
                  )}

                  {(selectedShipment.receiving_status?.toLowerCase() === 'fully_received' || selectedShipment.receiving_status?.toLowerCase() === 'received') && (
                    <View style={{ padding: 12 }}>
                      <Text style={[styles.sectionTitle, { color: theme.text }]}>ITEM-WISE RECEIVING DETAILS</Text>
                      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                        <View>
                          <View style={[styles.receivingTableHeader, { backgroundColor: colorScheme === 'light' ? '#f1f5f9' : '#334155' }]}>
                            <Text style={[styles.receivingTh, { width: 30 }]}>#</Text>
                            <Text style={[styles.receivingTh, { width: 140 }]}>ITEM</Text>
                            <Text style={[styles.receivingTh, { width: 100 }]}>SHIPPED QTY</Text>
                            <Text style={[styles.receivingTh, { width: 100 }]}>RECEIVED QTY</Text>
                            <Text style={[styles.receivingTh, { width: 110 }]}>SHORT / EXCESS</Text>
                            <Text style={[styles.receivingTh, { width: 90 }]}>% RECEIVED</Text>
                            <Text style={[styles.receivingTh, { width: 80 }]}>NOTE</Text>
                            <Text style={[styles.receivingTh, { width: 80 }]}>STATUS</Text>
                          </View>
                          {selectedShipment.items?.map((item, idx) => {
                            const percent = item.shipped_quantity > 0 ? Math.round((item.received_quantity / item.shipped_quantity) * 100) : 0;
                            return (
                              <View key={idx} style={[styles.receivingTableRow, { borderBottomColor: colorScheme === 'light' ? '#e2e8f0' : '#475569' }]}>
                                <Text style={[styles.receivingTd, { width: 30, color: theme.text }]}>{idx + 1}</Text>
                                <Text style={[styles.receivingTd, { width: 140, color: theme.text }]}>{item.item_name}</Text>
                                <Text style={[styles.receivingTd, { width: 100, color: theme.text }]}>{item.shipped_quantity}</Text>
                                <Text style={[styles.receivingTd, { width: 100, color: theme.text }]}>{item.received_quantity}</Text>
                                <Text style={[styles.receivingTd, { width: 110, color: theme.success }]}>✓ Full</Text>
                                <Text style={[styles.receivingTd, { width: 90, color: theme.text }]}>{percent}%</Text>
                                <Text style={[styles.receivingTd, { width: 80, color: theme.text }]}>ok</Text>
                                <View style={{ width: 80, alignItems: 'center' }}>
                                  <View style={styles.okTag}>
                                    <Text style={{ color: '#fff' }}>OK</Text>
                                  </View>
                                </View>
                              </View>
                            );
                          })}
                        </View>
                      </ScrollView>
                    </View>
                  )}
                </ScrollView>

                <TouchableOpacity style={styles.closeBtn} onPress={() => setShowReceivingModal(false)}>
                  <Text style={styles.closeBtnText}>✕ Close</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default OrderDetail;

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  backBtn: {
    position: 'absolute',
    top: 15,
    left: 15,
    zIndex: 100,
    width: 46,
    height: 46,
    borderRadius: 23,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.9)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 5,
  },
  mainCard: { borderRadius: 12, marginBottom: 16, overflow: 'hidden', borderWidth: 1 },
  relatedCard: { borderRadius: 12, overflow: 'hidden', borderWidth: 1, marginBottom: 16 },
  cardHeader: { padding: 16 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  saleTitle: { color: '#fff', fontSize: 18, fontWeight: '700' },
  shippedBadge: { backgroundColor: '#22c55e', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  pendingBadge: { backgroundColor: '#f59e0b', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  statusText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  actionBar: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#38955b',
    borderWidth: 1,
    borderColor: '#fff',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    gap: 6,
  },
  disabledBtn: { backgroundColor: '#474f5a' },
  actionText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  statusDropdown: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: '#334155',
    borderRadius: 8,
  },
  statusDropdownText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  dropdownMenu: {
    position: 'absolute',
    top: 45,
    right: 0,
    backgroundColor: '#1e293b',
    borderRadius: 8,
    padding: 8,
    zIndex: 100,
    borderWidth: 1,
    borderColor: '#334155',
    width: 180,
  },
  dropdownItem: { paddingVertical: 10, paddingHorizontal: 12, borderRadius: 6 },
  dropdownItemDisabled: { opacity: 0.6 },
  dropdownItemText: { color: '#fff', fontSize: 14 },
  updateBtn: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: '#22c55e',
    borderRadius: 8,
  },
  updateText: { color: '#fff', fontWeight: '700' },
  cardBody: { padding: 12 },
  summaryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  summaryItem: { width: '48%', padding: 12, borderRadius: 10 },
  summaryLabel: { fontSize: 12, marginBottom: 4 },
  summaryValue: { fontWeight: '600' },
  summaryValueGreen: { fontWeight: '600' },
  totalBig: { fontSize: 18, fontWeight: '700' },
  tagBlue: { backgroundColor: '#1e40af30', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, alignSelf: 'flex-start' },
  tagText: { color: '#0066ff', fontWeight: '600' },
  deliveryTag: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: 6, borderRadius: 12 },
  deliveryText: { fontWeight: '600' },
  tagGreen: { backgroundColor: '#22c55e', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  tagOrange: { backgroundColor: '#f59e0b', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  tableSection: { padding: 16 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 12 },
  tableHeader: { flexDirection: 'row', paddingVertical: 10 },
  th: { fontWeight: '700', textAlign: 'center', fontSize: 12 },
  tableRow: { flexDirection: 'row', paddingVertical: 12, borderBottomWidth: 1 },
  td: { fontSize: 13, textAlign: 'center' },
  tdTotal: { fontWeight: '700', textAlign: 'center' },
  statusCell: { justifyContent: 'center', alignItems: 'center' },
  tagGreenSmall: { backgroundColor: '#22c55e30', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  tagOrangeSmall: { backgroundColor: '#f59e0b30', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  tagTextSmall: { color: '#fff', fontSize: 11, fontWeight: '600' },
  progressBar: { height: 4, width: '80%', borderRadius: 4, marginTop: 4, overflow: 'hidden' },
  progressFill: { height: 4, backgroundColor: '#22c55e', borderRadius: 4 },
  totalFooter: { flexDirection: 'row', justifyContent: 'space-between', padding: 12, borderRadius: 8, marginTop: 8 },
  footerLabel: { fontWeight: '600' },
  footerTotal: { fontWeight: '700', fontSize: 16 },
  shipmentSection: { marginTop: 8 },
  shipmentCard: { borderRadius: 12, padding: 12, marginBottom: 12, borderWidth: 1 },
  shipmentHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  shipmentNumber: { fontWeight: '700', fontSize: 16 },
  shipmentDate: { fontSize: 13 },
  shipmentActions: { gap: 12, marginBottom: 12 },
  actionPillGreen: { flexDirection: 'row', backgroundColor: '#22c55e20', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: '#22c55e', gap: 6, alignItems: 'center' },
  actionPillYellow: { flexDirection: 'row', backgroundColor: '#eab30820', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: '#eab308', gap: 6, alignItems: 'center' },
  actionPillbrown: { flexDirection: 'row', backgroundColor: '#64748b20', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: '#eab308', gap: 6, alignItems: 'center' },
  actionReciving: { flexDirection: 'row', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, borderWidth: 1, borderColor: '#fff', gap: 6, alignItems: 'center' },
  actionPillPurple: { flexDirection: 'row', backgroundColor: '#8b5cf6', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, borderWidth: 1, borderColor: '#fff', gap: 6, alignItems: 'center' },
  actionPillRed: { flexDirection: 'row', backgroundColor: '#ef4444', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, borderWidth: 1, borderColor: '#fff', gap: 6, alignItems: 'center' },
  actionPillGray: { flexDirection: 'row', backgroundColor: '#64748b20', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, borderWidth: 1, borderColor: '#fff', gap: 6, alignItems: 'center' },
  actionPillText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  shipmentItemsTable: { backgroundColor: '#1e293b', borderRadius: 8, overflow: 'hidden' },
  shipmentTableHeader: { flexDirection: 'row', paddingVertical: 10 },
  shipTh: { fontWeight: '600', textAlign: 'center', fontSize: 12 },
  shipmentTableRow: { flexDirection: 'row', paddingVertical: 8, borderBottomWidth: 1 },
  shipTd: { fontSize: 13, textAlign: 'center' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { width: '92%', maxHeight: '85%', borderRadius: 12, padding: 16 },
  modalTitle: { fontSize: 20, fontWeight: '700', textAlign: 'center', marginBottom: 16 },
  label: { fontSize: 14, marginTop: 12, marginBottom: 4 },
  input: { padding: 12, borderRadius: 8, fontSize: 15, marginBottom: 8, borderWidth: 1 },
  dateInput: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 8, marginBottom: 8 },
  dateInputText: { fontSize: 15 },
  itemRow: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 8, marginTop: 8, gap: 8 },
  itemName: { flex: 1, fontSize: 15 },
  quantityInput: { width: 80, textAlign: 'center', padding: 8, borderRadius: 6 },
  modalButtons: { flexDirection: 'row', gap: 12, marginTop: 20 },
  cancelBtn: { flex: 1, padding: 14, backgroundColor: '#334155', borderRadius: 8, alignItems: 'center' },
  createBtn: { flex: 1, padding: 14, backgroundColor: '#22c55e', borderRadius: 8, alignItems: 'center' },
  cancelText: { color: '#fff', fontWeight: '600' },
  createText: { color: '#fff', fontWeight: '700' },
  receivingModalContent: { width: '95%', maxHeight: '92%', borderRadius: 12, overflow: 'hidden' },
  receivingHeader: { padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  receivingHeaderTitle: { color: '#fff', fontSize: 18, fontWeight: '700' },
  shipmentInfoBar: { padding: 14, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  shipmentInfoText: { fontSize: 14 },
  awaitingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  awaitingTitle: { fontSize: 18, fontWeight: '600', marginTop: 20 },
  awaitingSubtitle: { fontSize: 14, textAlign: 'center', marginTop: 8 },
  receivingTableHeader: { flexDirection: 'row', paddingVertical: 12 },
  receivingTh: { fontWeight: '700', fontSize: 12, textAlign: 'center' },
  receivingTableRow: { flexDirection: 'row', paddingVertical: 12, borderBottomWidth: 1 },
  receivingTd: { fontSize: 13, textAlign: 'center' },
  closeBtn: { paddingVertical: 14, alignItems: 'center', margin: 16, borderRadius: 8, backgroundColor: '#334155' },
  closeBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  reloadBtn: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8 },
  okTag: { backgroundColor: '#22c55e', paddingHorizontal: 10, paddingVertical: 2, borderRadius: 12 },
});