// import { ScrollView, StyleSheet, Text, TouchableOpacity, View, ActivityIndicator, Alert, Platform, PermissionsAndroid, Modal, TextInput } from 'react-native';
// import React, { useEffect, useState } from 'react';
// import LinearGradient from 'react-native-linear-gradient';
// import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
// import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
// import Entypo from 'react-native-vector-icons/Entypo';
// import FontAwesome from 'react-native-vector-icons/FontAwesome';
// import FontAwesome6 from 'react-native-vector-icons/FontAwesome6';
// import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
// import Ionicons from 'react-native-vector-icons/Ionicons'
// import axios from 'axios';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import ReactNativeBlobUtil from 'react-native-blob-util';
// import DateTimePicker from '@react-native-community/datetimepicker';

// import { useSafeAreaInsets } from 'react-native-safe-area-context';
// import { useColorScheme } from 'react-native';
// import { lightTheme, darkTheme } from '../theme/theme';

// const MainOrdersDetail = ({ navigation, route }) => {
//   const { id } = route.params;
//   const insets = useSafeAreaInsets();
//   const colorScheme = useColorScheme();
//   const theme = colorScheme === 'light' ? lightTheme : darkTheme;

//   const [loading, setLoading] = useState(true);
//   const [orderData, setOrderData] = useState(null);
//   const [expandedShipments, setExpandedShipments] = useState({});
 
//   const [orderDropDown, setOrderDropDown] = useState(false);
//   const [selectedStatus, setSelectedStatus] = useState('');
//   const [statusloading, setStatusLoading] = useState(false);
//   const [downloadingId, setDownloadingId] = useState(null);

//   // Receive Modal States
//   const [recieveModalVisible, setReceiveModalVisible] = useState(false);
//   const [selectedShipmentId, setSelectedShipmentId] = useState(null);
//   const [selectedShipment, setSelectedShipment] = useState(null);
//   const [receivingDate, setReceivingDate] = useState(new Date());
//   const [showDatePicker, setShowDatePicker] = useState(false);
//   const [remarks, setRemarks] = useState('');
//   const [receiveItems, setReceiveItems] = useState([]);
//   const [submitting, setSubmitting] = useState(false);

//   useEffect(() => {
//     getOrderDetail();
//   }, []);

//   const getOrderDetail = async () => {
//     const token = await AsyncStorage.getItem('authToken');
//     try {
//       const response = await axios.get(
//         `https://procurement.itwork.center/api/vendor/purchase-orders/${id}`,
//         {
//           headers: { Authorization: `Bearer ${token}` },
//         }
//       );
//       setOrderData(response?.data?.data);
//       console.log('Full Order Data:', response?.data?.data);
//     } catch (error) {
//       console.log('ERROR fetching order detail:', error?.response?.data || error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const statusOptions = ['shipped', 'completed', 'cancel order'];

//   const updatePurchaseOrderStatus = async () => {
//     if (!selectedStatus) return;
//     try {
//       setStatusLoading(true);
//       const token = await AsyncStorage.getItem('authToken');
//       const response = await axios.patch(
//         `https://procurement.itwork.center/api/vendor/purchase-orders/${id}/status`,
//         { status: selectedStatus },
//         {
//           headers: {
//             Authorization: `Bearer ${token}`,
//             'Content-Type': 'application/json',
//           },
//         }
//       );
//       Alert.alert('Success', 'Status updated successfully');
//       getOrderDetail();
//     } catch (error) {
//       console.log('Update error:', error?.response?.data || error);
//       Alert.alert('Error', error?.response?.data?.message || 'Failed to update status');
//     } finally {
//       setStatusLoading(false);
//     }
//   };

//   const statusTogglepress = () => {
//     updatePurchaseOrderStatus();
//   };

//   const openPdfInViewer = (pdfUrl, title = 'Document Preview') => {
//     if (!pdfUrl) {
//       Alert.alert('Error', 'PDF URL is not available');
//       return;
//     }
//     navigation.navigate('PurchaseOrderShipmentPDF', { pdfUrl, title });
//   };

//   const downloadPdf = async (pdfUrl, shipmentId, fileName = 'shipment.pdf') => {
//     try {
//       if (Platform.OS === 'android' && Platform.Version <= 29) {
//         const granted = await PermissionsAndroid.request(
//           PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
//           {
//             title: 'Storage Permission',
//             message: 'App needs storage access to download PDF files.',
//             buttonPositive: 'Allow',
//             buttonNegative: 'Deny',
//           }
//         );
//         if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
//           Alert.alert('Permission Denied', 'Storage permission is required to download files.');
//           return;
//         }
//       }

//       setDownloadingId(shipmentId);
//       const token = await AsyncStorage.getItem('authToken');

//       const downloadDir = Platform.OS === 'ios'
//         ? ReactNativeBlobUtil.fs.dirs.DocumentDir
//         : ReactNativeBlobUtil.fs.dirs.DownloadDir;

//       const filePath = `${downloadDir}/${fileName}`;

//       const response = await ReactNativeBlobUtil.config({
//         fileCache: true,
//         addAndroidDownloads: {
//           useDownloadManager: false,
//           notification: true,
//           path: filePath,
//           description: `Downloading ${fileName}`,
//           mediaScannable: true,
//           title: fileName,
//           mime: 'application/octet-stream',
//         },
//         path: filePath,
//       }).fetch('GET', pdfUrl, {
//         Authorization: `Bearer ${token}`,
//       });

//       if (Platform.OS === 'ios') {
//         await ReactNativeBlobUtil.ios.previewDocument(response.path());
//       } else {
//         Alert.alert('Download Complete', `PDF saved to Downloads folder as "${fileName}".`);
//       }
//     } catch (error) {
//       console.log('Download error:', error);
//       Alert.alert('Download Failed', 'Could not download the PDF. Please try again.');
//     } finally {
//       setDownloadingId(null);
//     }
//   };

//   const toggleShipment = (shipmentId) => {
//     setExpandedShipments((prev) => ({
//       ...prev,
//       [shipmentId]: !prev[shipmentId],
//     }));
//   };

//   const formatDate = (dateStr) => {
//     if (!dateStr) return '';
//     const date = new Date(dateStr);
//     return date.toLocaleDateString('en-US', {
//       day: 'numeric',
//       month: 'short',
//       year: 'numeric',
//     });
//   };
 

//   const openReceiveModal = (shipment) => {
//     setSelectedShipmentId(shipment.id);
    
//     const initialItems = shipment.items?.map((item) => ({
//       id: item.id,
//       item_name: item.item_name,
//       unit_display: item.unit_display,
//       shipped_qty: parseFloat(item.shipped_qty) || 0,
//       already_received: parseFloat(item.received_qty) || 0,
//       remaining: parseFloat(item.shipped_qty || 0) - parseFloat(item.received_qty || 0),
//       receive_now: parseFloat(item.shipped_qty || 0) - parseFloat(item.received_qty || 0),
//       note: '',
//     })) || [];

//     setReceiveItems(initialItems);
//     setReceivingDate(new Date());
//     setRemarks('');
//     setReceiveModalVisible(true);
//     setSelectedShipment(shipment);
//   };

//   const handleReceiveNowChange = (index, newValue) => {
//     const updated = [...receiveItems];
//     let value = parseFloat(newValue) || 0;
//     const max = updated[index].remaining;

//     if (value < 0) value = 0;
//     if (value > max) value = max;

//     updated[index].receive_now = value;
//     setReceiveItems(updated);
//   };

//   const setMaxReceive = (index) => {
//     const updated = [...receiveItems];
//     updated[index].receive_now = updated[index].remaining;
//     setReceiveItems(updated);
//   };

//   const incrementReceive = (index) => {
//     const updated = [...receiveItems];
//     if (updated[index].receive_now < updated[index].remaining) {
//       updated[index].receive_now += 1;
//       setReceiveItems(updated);
//     }
//   };

//   const decrementReceive = (index) => {
//     const updated = [...receiveItems];
//     if (updated[index].receive_now > 0) {
//       updated[index].receive_now -= 1;
//       setReceiveItems(updated);
//     }
//   };

//   const handleNoteChange = (index, text) => {
//     const updated = [...receiveItems];
//     updated[index].note = text;
//     setReceiveItems(updated);
//   };

//   const confirmReceiving = async () => {
//     if (!selectedShipmentId) return;

//     const payload = {
//       receiving_date: receivingDate.toISOString().split('T')[0],
//       receiving_remarks: remarks.trim(),
//       items: receiveItems
//         .filter(item => item.receive_now > 0)
//         .map(item => ({
//           id: item.id,
//           qty: item.receive_now,
//           note: item.note.trim(),
//         })),
//     };

//     if (payload.items.length === 0) {
//       Alert.alert('Error', 'Please enter quantity to receive at least one item.');
//       return;
//     }

//     setSubmitting(true);
//     try {
//       const token = await AsyncStorage.getItem('authToken');
//       await axios.post(
//         `https://procurement.itwork.center/api/vendor/purchase-orders/${id}/shipments/${selectedShipmentId}/receive`,
//         payload,
//         {
//           headers: {
//             Authorization: `Bearer ${token}`,
//             'Content-Type': 'application/json',
//           },
//         }
//       );

//       Alert.alert('Success', 'Goods received successfully!');
//       setReceiveModalVisible(false);
//       getOrderDetail();
//     } catch (error) {
//       console.log('Receive error:', error?.response?.data || error);
//       Alert.alert('Error', error?.response?.data?.message || 'Failed to confirm receiving');
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   const order = orderData?.order;
//   const vendor = orderData?.vendor;
//   const items = orderData?.items || [];
//   const shipments = orderData?.shipments || [];

//   if (loading) {
//     return (
//       <View style={[styles.loader, { backgroundColor: theme.background }]}>
//         <ActivityIndicator size="large" color={theme.header} />
//       </View>
//     );
//   }

//   return (
//     <View style={[styles.container, { paddingTop: insets.top, backgroundColor: theme.background }]}>
//       <ScrollView showsVerticalScrollIndicator={false}>
//         <View style={styles.scrollContent}>
//           <ScrollView contentContainerStyle={{padding:2}} horizontal showsHorizontalScrollIndicator={false}>
//             <View style={styles.infoCard}>
//               <LinearGradient
//                 colors={['#12514c', '#0d9186']}
//                 start={{ x: 0, y: 0 }}
//                 end={{ x: 1, y: 1 }}
//                 style={styles.header}
//               >
//                 <View style={styles.headerContent}>
//                   <View style={styles.headerLeft}>
//                     <View style={styles.truckIcon}>
//                       <MaterialCommunityIcons name="truck-delivery" size={28} color="#fff" />
//                     </View>
//                     <View>
//                       <Text style={styles.orderNumber}>{order?.sale_order_number}</Text>
//                       <Text style={styles.headerSubtitle}>
//                         All items shipped. Awaiting receiving • {formatDate(order?.ordered_at)}
//                       </Text>
//                     </View>
//                   </View>

//                   <View style={styles.headerActions}>
//                     <View style={{ gap: 8, overflow: 'visible',position:'relative',zIndex: 1000 }}>
//                       <TouchableOpacity
//                         style={styles.statusDropdown}
//                         onPress={() => setOrderDropDown(!orderDropDown)}
//                       >
//                         <Text style={styles.statusText}>
//                           {selectedStatus ? selectedStatus.toUpperCase() : order?.status?.toUpperCase() || 'N/A'}
//                         </Text>
//                         <Entypo name={orderDropDown ? 'chevron-up' : 'chevron-down'} size={18} color="#fff" />
//                       </TouchableOpacity>

//                       {orderDropDown && (
//                         <View style={styles.statusDropDown}>
//                           {statusOptions.map((item) => (
//                             <TouchableOpacity
//                               key={item}
//                               style={styles.dropdownItem}
//                               onPress={() => {
//                                 setSelectedStatus(item);
//                                 setOrderDropDown(false);
//                               }}
//                             >
//                               <Text style={{ color: '#fff' }}>{item}</Text>
//                             </TouchableOpacity>
//                           ))}
//                         </View>
//                       )}
//                     </View>

//                     {
//                       order?.status !== 'completed' &&(
//                         <TouchableOpacity style={styles.updateBtn} onPress={statusTogglepress}>
//                           <View style={{ flexDirection: 'row', gap: 5 }}>
//                             <MaterialIcons name="edit" size={18} color="#10b981" />
//                             <Text style={styles.updateText}>
//                               {statusloading ? 'Updating...' : 'Update'}
//                             </Text>
//                           </View>
//                         </TouchableOpacity>
//                       )
//                     }

//                     <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
//                       <Ionicons name='arrow-back' color='#10b981' size={20}/>
//                       <Text style={styles.backText}>Back</Text>
//                     </TouchableOpacity>
//                   </View>
//                 </View>
//               </LinearGradient>
 
//               <View style={styles.infoGrid}>
//                 <View style={styles.leftColumn}>
//                   <View style={styles.row}>
//                     <Text style={styles.label}># ORDER NO.</Text>
//                     <Text style={styles.value}>{order?.sale_order_number}</Text>
//                   </View>
//                   <View style={styles.row}>
//                     <Text style={styles.label}>STATUS</Text>
//                     <View style={styles.statusPill}>
//                       <Text style={styles.statusPillText}>{order?.status}</Text>
//                     </View>
//                   </View>
//                   <View style={styles.row}>
//                     <Text style={styles.label}>REQUISITION</Text>
//                     <Text style={styles.requisitionText}>
//                       {order?.merged_requisition?.number || 'MERG-N/A'}
//                     </Text>
//                   </View>
//                   <View style={styles.row}>
//                     <Text style={styles.label}>PAYMENT TERMS</Text>
//                     <Text style={styles.paymentText}>{order?.payment_terms || 'N/A'}</Text>
//                   </View>
//                   <View style={styles.row}>
//                     <Text style={styles.label}>TOTAL ORDER VALUE</Text>
//                     <Text style={styles.totalValue}>
//                       PKR {parseFloat(order?.total_amount || 0).toLocaleString()}
//                     </Text>
//                   </View>
//                 </View>

//                 <View style={styles.rightColumn}>
//                   <View style={styles.row}>
//                     <Text style={styles.label}>ORDER DATE</Text>
//                     <Text style={styles.value}>{formatDate(order?.ordered_at)}</Text>
//                   </View>
//                   <View style={styles.row}>
//                     <Text style={styles.label}>ORGANIZATION</Text>
//                     <Text style={styles.value}>
//                       {order?.organization?.name || 'Mighty Media Tech'}
//                     </Text>
//                   </View>
//                   <View style={styles.row}>
//                     <Text style={styles.label}>TOTAL ITEMS</Text>
//                     <Text style={styles.value}>{items.length} items</Text>
//                   </View>
//                   <View style={styles.row}>
//                     <Text style={styles.label}>DELIVERY DAYS</Text>
//                     <Text style={styles.value}>{order?.delivery_days || 'N/A'} days</Text>
//                   </View>
//                 </View>
//               </View>
 
//               <View style={styles.vendorSection}>
//                 <View style={styles.vendorHeader}>
//                   <View style={styles.vendorAvatar}>
//                     <Text style={styles.avatarText}>U</Text>
//                   </View>
//                   <View>
//                     <Text style={styles.vendorName}>{vendor?.name || 'N/A'}</Text>
//                     <Text style={styles.vendorId}>{vendor?.vendor_code || 'N/A'}</Text>
//                     <View style={styles.activeBadge}>
//                       <Text style={styles.activeText}>{vendor?.status.toUpperCase() || 'N/A'}</Text>
//                     </View>
//                   </View>
//                 </View>

//                 {/* <Text style={styles.sectionTitle}>CONTACT</Text>
//                 <View style={styles.contactRow}>
//                   <MaterialCommunityIcons name="email" size={18} color="#3b82f6" />
//                   <Text style={styles.contactText}>{vendor?.email}</Text>
//                 </View>
//                 <View style={styles.contactRow}>
//                   <MaterialCommunityIcons name="phone" size={18} color="#10b981" />
//                   <Text style={styles.contactText}>{vendor?.phone}</Text>
//                 </View>
//                 <View style={styles.contactRow}>
//                   <MaterialCommunityIcons name="phone" size={18} color="#f59e0b" />
//                   <Text style={styles.contactText}>{vendor?.emergency_phone}</Text>
//                 </View> */}
//                 <View style={styles.infoGrid}>
//                   <View style={styles.leftColumn}>
//                     <Text style={styles.sectionTitle}>CONTACT</Text>
//                     <View style={styles.contactRow}>
//                       <MaterialCommunityIcons name="email" size={18} color="#3b82f6" />
//                       <Text style={styles.contactText}>{vendor?.email}</Text>
//                     </View>
//                     <View style={styles.contactRow}>
//                       <MaterialCommunityIcons name="phone" size={18} color="#10b981" />
//                       <Text style={styles.contactText}>{vendor?.phone}</Text>
//                     </View>
//                     <View style={styles.contactRow}>
//                       <MaterialCommunityIcons name="phone" size={18} color="#f59e0b" />
//                       <Text style={styles.contactText}>{vendor?.emergency_phone}</Text>
//                     </View>
//                     <View style={styles.contactRow}>
//                       <FontAwesome name="id-card" size={18} color="#7c3aed" />
//                       <Text style={styles.contactText}>{vendor?.cnic}</Text>
//                     </View>
//                     {/* <View style={styles.contactRow}>
//                       <FontAwesome6 name="location-dot" size={18} color="#db2777" />
//                       <Text style={styles.contactText}>{vendor?.country}</Text>
//                     </View> */}
//                   </View>

//                   <View style={styles.rightColumn}>
//                     <Text style={styles.sectionTitle}>Bank Details</Text>
//                     <View style={styles.contactRow}>
//                       <FontAwesome name="bank" size={18} color="#10b981" />
//                       <Text style={styles.contactText}>{vendor?.bank?.bank_name}</Text>
//                     </View>
//                     <View style={styles.contactRow}>
//                       <FontAwesome5 name="user-alt" size={18} color="#3b82f6" />
//                       <Text style={styles.contactText}>{vendor?.bank?.account_title}</Text>
//                     </View>
//                     <View style={styles.contactRow}>
//                       <FontAwesome5 name="hashtag" size={18} color="#f59e0b" />
//                       <Text style={styles.contactText}>{vendor?.bank?.account_number}</Text>
//                     </View>
//                     <View style={styles.contactRow}>
//                       <FontAwesome name="credit-card" size={18} color="#7c3aed" />
//                       <Text style={styles.contactText}>{vendor?.bank?.iban}</Text>
//                     </View>
//                   </View>
//                 </View>

//                 <View style={{flexDirection:"row",alignItems:'center',gap:7}}>
//                   <FontAwesome6 name="location-dot" size={18} color="#3b82f6" />
//                   <Text style={styles.sectionTitle}>ADDRESS</Text>
//                 </View>
//                 <Text style={styles.addressText}>
//                   {vendor?.address}, {vendor?.city}, {vendor?.country}
//                 </Text>
//               </View>
//             </View>
//           </ScrollView>
//         </View>
 
//         <View style={styles.itemsCard}>
//           <LinearGradient colors={['#14562e', '#16a049']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
//             <View style={styles.itemsHeader}>
//               <MaterialCommunityIcons name="package-variant" size={24} color="#fff" />
//               <Text style={styles.itemsHeaderText}>Order Items ({items.length})</Text>
//             </View>
//           </LinearGradient>

//           <ScrollView horizontal showsHorizontalScrollIndicator={false}>
//             <View>
//               <View style={styles.tableHeader}>
//                 <Text style={[styles.tableHeaderText, { width: 40 }]}>#</Text>
//                 <Text style={[styles.tableHeaderText, { width: 140 }]}>ITEM</Text>
//                 <Text style={[styles.tableHeaderText, { width: 140 }]}>UNIT</Text>
//                 <Text style={[styles.tableHeaderText, { width: 90 }]}>ORDERED</Text>
//                 <Text style={[styles.tableHeaderText, { width: 90 }]}>SHIPPED</Text>
//                 <Text style={[styles.tableHeaderText, { width: 90 }]}>RECEIVED</Text>
//                 <Text style={[styles.tableHeaderText, { width: 90 }]}>PENDING</Text>
//                 <Text style={[styles.tableHeaderText, { width: 100 }]}>PRICE (PKR)</Text>
//                 <Text style={[styles.tableHeaderText, { width: 110 }]}>TOTAL (PKR)</Text>
//                 <Text style={[styles.tableHeaderText, { width: 150 }]}>STATUS</Text>
//               </View>

//               {items.map((item, index) => (
//                 <View key={item.id} style={styles.tableRow}>
//                   <Text style={[styles.cell, { width: 40 }]}>{index + 1}</Text>
//                   <Text style={[styles.cell, { width: 140, textAlign: 'center' }]}>{item.item_name}</Text>
//                   <Text style={[styles.cell, { width: 140 }]}>{item.unit_display}</Text>
//                   <Text style={[styles.cell, { width: 90 }]}>{item.ordered_qty}</Text>
//                   <Text style={[styles.shippedCell, { width: 90 }]}>{item.shipped_qty}</Text>
//                   <Text style={[styles.receivedCell, { width: 90 }]}>{item.received_qty}</Text>
//                   <Text style={[styles.cell, { width: 90 }]}>{item.pending_qty}</Text>
//                   <Text style={[styles.cell, { width: 100 }]}>{item.unit_price}</Text>
//                   <Text style={[styles.cell, { width: 110, fontWeight: '600' }]}>{item.total_price}</Text>
//                   <View style={[styles.partialPill, { width: 150, justifyContent: 'center' }]}>
//                     <Text style={styles.partialText}>{item?.status.toUpperCase()}</Text>
//                   </View>
//                 </View>
//               ))}
//             </View>
//           </ScrollView>

//           <View style={styles.totalFooter}>
//             <Text style={styles.totalLabel}>Total Order Value:</Text>
//             <Text style={styles.totalAmount}>
//               PKR {parseFloat(order?.total_amount || 0).toLocaleString()}
//             </Text>
//           </View>
//         </View>
 
//         {shipments.length > 0 && (
//           <View style={styles.shipmentsContainer}>
//             <LinearGradient
//               colors={['#14562e', '#16a049']}
//               start={{ x: 0, y: 0 }}
//               end={{ x: 1, y: 1 }}
//               style={{ borderTopLeftRadius: 10, borderTopRightRadius: 10 }}
//             >
//               <View style={styles.itemsHeader}>
//                 <MaterialCommunityIcons name="truck-delivery" size={28} color="#fff" />
//                 <Text style={styles.sectionHeader}>Shipments ({shipments.length})</Text>
//               </View>
//             </LinearGradient>

//             {shipments.map((shipment) => {
//               const isExpanded = expandedShipments[shipment.id] ?? false;
//               const isDownloading = downloadingId === shipment.id;
//               const pdfUrl = `https://procurement.itwork.center/api/vendor/purchase-orders/${id}/shipments/${shipment.id}/pdf`;
//               const pdfFileName = `Shipment-${shipment.shipment_number || shipment.id}.pdf`;

//               return (
//                 <View key={shipment.id} style={styles.shipmentCard}>
//                   <View style={styles.shipmentHeader}>
//                     <View style={styles.shipmentInfo}>
//                       {/* <LinearGradient
//                         colors={['#14562e', '#16a049']}
//                         start={{ x: 0, y: 0 }}
//                         end={{ x: 1, y: 1 }}
//                         style={styles.shipmentIcon}
//                       >
//                         <MaterialCommunityIcons name="truck" size={24} color="#fff" />
//                       </LinearGradient> */}

//                       <View style={{ padding: 3, flex: 1 }}>
//                         <View style={{flexDirection:'row',alignItems:"center",gap:7,marginBottom:5}}>
//                           <LinearGradient
//                             colors={['#14562e', '#16a049']}
//                             start={{ x: 0, y: 0 }}
//                             end={{ x: 1, y: 1 }}
//                             style={styles.shipmentIcon}
//                           >
//                             <MaterialCommunityIcons name="truck" size={24} color="#fff" />
//                           </LinearGradient>
//                           <Text style={styles.shipmentNumber}>{shipment.shipment_number}</Text>
//                         </View>
//                         {/* <Text style={styles.shipmentNumber}>{shipment.shipment_number}</Text> */}
//                         <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
//                           <View style={styles.shipmenticonview}>
//                             <FontAwesome name="calendar" size={18} color="gray" />
//                             <Text style={styles.shipmentDate}>{formatDate(shipment.shipment_date)}</Text>
//                           </View>
//                           <View style={{ backgroundColor: 'green', height: 20, width: 2 }} />
//                           <View style={styles.shipmenticonview}>
//                             <MaterialCommunityIcons name="truck" size={24} color="gray" />
//                             <Text style={styles.shipmentDate}>{shipment.courier_name}</Text>
//                           </View>
//                           <View style={{ backgroundColor: 'green', height: 20, width: 2 }} />
//                           <View style={styles.shipmenticonview}>
//                             <FontAwesome name="barcode" size={18} color="gray" />
//                             <Text style={styles.shipmentDate}>{shipment.tracking_number}</Text>
//                           </View>
//                           <View style={{ backgroundColor: 'green', height: 20, width: 2 }} />
//                           <View style={styles.shipmenticonview}>
//                             <FontAwesome5 name="hashtag" size={18} color="gray" />
//                             <Text style={styles.shipmentDate}>{shipment.vehicle_number}</Text>
//                           </View>
//                         </View>
//                       </View>
//                     </View>
//                   </View>

//                   <View style={{ gap: 8, padding: 10, borderBottomWidth: 2, borderBottomColor: 'silver', flexWrap: 'wrap' }}>
//                     <View style={{flexDirection: 'row',gap:10}}>
//                       <View style={styles.completeBadge}>
//                         {shipment?.shipment_type === 'complete' && (
//                           <FontAwesome5 name='check-double'  color='#10b981' size={15}/>
//                         )}
//                         <Text style={styles.completeText}>{shipment.shipment_type?.toUpperCase()}</Text>
//                       </View>

//                       <View style={{
//                         paddingVertical: 6,
//                         paddingHorizontal: 10,
//                         borderRadius: 8,
//                         backgroundColor: shipment.receiving_status !== 'pending' ? '#ccfbf1' : 'silver',
//                       }}>
//                         <Text style={{ color: shipment.receiving_status !== 'pending' ? '#0f767f' : 'white' }}>
//                           {shipment.receiving_status?.toUpperCase()}
//                         </Text>
//                       </View>
//                     </View>

//                     <View style={{flexDirection: 'row',gap:10}}>
//                       {shipment.can_receive === true && shipment.receiving_status !== 'fully_received' && (
//                         <TouchableOpacity
//                           style={{ backgroundColor: '#f0d1ff', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 }}
//                           onPress={() => openReceiveModal(shipment)}
//                         >
//                           <Text style={{ color: '#9932cc', fontWeight: '600' }}>RECEIVE GOODS</Text>
//                         </TouchableOpacity>
//                       )}

//                       <TouchableOpacity style={styles.previewBtn} onPress={() => openPdfInViewer(pdfUrl, `Shipment ${shipment.shipment_number}`)}>
//                         <MaterialIcons name="preview" color={'#4338ca'} size={20} />
//                         <Text style={styles.previewBtnText}>Preview</Text>
//                       </TouchableOpacity>

//                       <TouchableOpacity
//                         style={[styles.downloadBtn, isDownloading && { opacity: 0.6 }]}
//                         onPress={() => downloadPdf(pdfUrl, shipment.id, pdfFileName)}
//                         disabled={isDownloading}
//                       >
//                         {isDownloading ? (
//                           <ActivityIndicator size="small" color="red" />
//                         ) : (
//                           <FontAwesome6 name="file-pdf" color={'red'} size={20} />
//                         )}
//                         <Text style={styles.downloadBtnText}>
//                           {isDownloading ? 'Downloading...' : 'Download'}
//                         </Text>
//                       </TouchableOpacity>

//                       <TouchableOpacity style={styles.expandButton} onPress={() => toggleShipment(shipment.id)}>
//                         <Entypo name={isExpanded ? 'chevron-up' : 'chevron-down'} size={22} color="#166f53" />
//                       </TouchableOpacity>
//                     </View>
//                   </View>

//                   {isExpanded && (
//                     <View style={styles.shipmentDetails}>
//                       <ScrollView horizontal showsHorizontalScrollIndicator={false}>
//                         <View>
//                           <View style={styles.tableHeader}>
//                             <Text style={[styles.tableHeaderText, { width: 40 }]}>#</Text>
//                             <Text style={[styles.tableHeaderText, { width: 140 }]}>ITEM</Text>
//                             <Text style={[styles.tableHeaderText, { width: 100 }]}>UNIT</Text>
//                             <Text style={[styles.tableHeaderText, { width: 90 }]}>ORDERED</Text>
//                             <Text style={[styles.tableHeaderText, { width: 110 }]}>PREV. SHIPPED</Text>
//                             <Text style={[styles.tableHeaderText, { width: 90 }]}>SHIPPED</Text>
//                             <Text style={[styles.tableHeaderText, { width: 90 }]}>RECEIVED</Text>
//                             <Text style={[styles.tableHeaderText, { width: 90 }]}>SHORT</Text>
//                             <Text style={[styles.tableHeaderText, { width: 90 }]}>STATUS</Text>
//                           </View>

//                           {shipment.items?.map((item, idx) => (
//                             <View key={item.id} style={styles.tableRow}>
//                               <Text style={[styles.cell, { width: 40 }]}>{idx + 1}</Text>
//                               <Text style={[styles.cell, { width: 140, textAlign: 'center' }]}>{item.item_name}</Text>
//                               <Text style={[styles.cell, { width: 100 }]}>{item.unit_display}</Text>
//                               <Text style={[styles.cell, { width: 90 }]}>{item.ordered_qty}</Text>
//                               <Text style={[styles.cell, { width: 110 }]}>{item.previously_shipped}</Text>
//                               <Text style={[styles.shippedCell, { width: 90 }]}>{item.shipped_qty}</Text>
//                               <Text style={[styles.receivedCell, { width: 90 }]}>{item.received_qty}</Text>
//                               <Text style={[styles.cell, { width: 90, color: '#ef4444' }]}>{item.short_qty}</Text>
//                               <View style={[styles.partialPill, { width: 90, justifyContent: 'center' }]}>
//                                 <Text style={styles.partialText}>{item.status?.toUpperCase() || 'N/A'}</Text>
//                               </View>
//                             </View>
//                           ))}
//                         </View>
//                       </ScrollView>
//                       <View style={{padding:8,backgroundColor:'#f0fdf4'}}>
//                         {shipment.notes && <Text style={styles.notes}><Text style={{color:"#188538",fontWeight:"600"}}>Notes:</Text> {shipment.notes}</Text>}
//                       </View>
                      
//                     </View>
//                   )}
//                 </View>
//               );
//             })}
//           </View>
//         )}
//       </ScrollView>
 
//       <Modal animationType="slide" transparent={false} visible={recieveModalVisible} onRequestClose={() => setReceiveModalVisible(false)}>
//         <View style={{ flex: 1, backgroundColor: '#f8fafc' }}> 
//           <LinearGradient colors={['#12514c', '#0d9186']} style={modalStyles.header}>
//             <View style={modalStyles.headerContent}>
//               <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
//                 <MaterialCommunityIcons name="package-variant" size={28} color="#fff" />
//                 <View>
//                   <Text style={modalStyles.headerTitle}>Receive Goods</Text>
//                   <View style={{flexDirection:"row",gap:10}}>
//                     {selectedShipment && (
//                       <Text style={modalStyles.headerSubtitle}>
//                         {selectedShipment.shipment_number || selectedShipment.id }
//                       </Text>
//                     )}
//                     {order && (
//                       <Text style={modalStyles.headerSubtitle}>
//                         {order.sale_order_number || 'N/A'}
//                       </Text>
//                     )}
//                   </View>
//                 </View>
//               </View>
//               <TouchableOpacity onPress={() => setReceiveModalVisible(false)}>
//                 <MaterialIcons name="close" size={28} color="#fff" />
//               </TouchableOpacity>
//             </View>
//           </LinearGradient>

//           <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16 }}> 
//             <View style={modalStyles.inputRow}>
//               <View style={{ flex: 1 }}>
//                 <Text style={modalStyles.label}>RECEIVING DATE *</Text>
//                 <TouchableOpacity style={modalStyles.dateInput} onPress={() => setShowDatePicker(true)}>
//                   <Text style={{ color: '#1e2937', fontSize: 16 }}>
//                     {receivingDate.toISOString().split('T')[0]}
//                   </Text>
//                   <MaterialIcons name="calendar-today" size={20} color="#64748b" />
//                 </TouchableOpacity>
//               </View>

//               <View style={{ flex: 1 }}>
//                 <Text style={modalStyles.label}>REMARKS</Text>
//                 <TextInput
//                   style={modalStyles.remarksInput}
//                   placeholder="e.g. Some items damaged..."
//                   placeholderTextColor={'black'}
//                   value={remarks}
//                   onChangeText={setRemarks}
//                   multiline
//                 />
//               </View>
//             </View>

//             {showDatePicker && (
//               <DateTimePicker
//                 value={receivingDate}
//                 mode="date"
//                 display="default"
//                 onChange={(event, selectedDate) => {
//                   setShowDatePicker(false);
//                   if (selectedDate) setReceivingDate(selectedDate);
//                 }}
//               />
//             )}

//             <ScrollView horizontal>
//             <View style={modalStyles.tableContainer}>
//               <View style={modalStyles.tableHeader}>
//                 <Text style={[modalStyles.headerCell, { width: 140 }]}>ITEM</Text>
//                 <Text style={[modalStyles.headerCell, { width: 80 }]}>SHIPPED</Text>
//                 <Text style={[modalStyles.headerCell, { width: 80 }]}>ALREADY RCVD</Text>
//                 <Text style={[modalStyles.headerCell, { width: 80 }]}>REMAINING</Text>
//                 <Text style={[modalStyles.headerCell, { width: 200 }]}>RECEIVE NOW</Text>
//                 <Text style={[modalStyles.headerCell, { width: 200 }]}>NOTE</Text>
//               </View>

//               {receiveItems.map((item, index) => (
//                 <View key={index} style={modalStyles.tableRow}>
//                   <View style={{ width: 140,justifyContent:"center",alignItems:"center" }}>
//                     <Text style={{ fontWeight: '600' }}>{item.item_name}</Text>
//                     <Text style={{ fontSize: 12, color: '#64748b' }}>{item.unit_display}</Text>
//                   </View>

//                   <Text style={[modalStyles.cell, { width: 80, color: '#3b82f6', fontWeight: '600' }]}>{item.shipped_qty}</Text>
//                   <Text style={[modalStyles.cell, { width: 80 }]}>{item.already_received}</Text>
//                   <Text style={[modalStyles.cell, { width: 80, color: '#f59e0b', fontWeight: '600' }]}>{item.remaining}</Text>
 
//                   <View style={{ width: 200, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
//                     <TouchableOpacity style={modalStyles.qtyBtn} onPress={() => decrementReceive(index)}>
//                       <Text style={{ color: '#fff', fontSize: 18 }}>-</Text>
//                     </TouchableOpacity>

//                     <TextInput
//                       style={modalStyles.qtyInput}
//                       keyboardType="numeric"
//                       value={String(item.receive_now)}
//                       onChangeText={(text) => handleReceiveNowChange(index, text)}
//                     />

//                     <TouchableOpacity style={modalStyles.qtyBtn} onPress={() => incrementReceive(index)}>
//                       <Text style={{ color: '#fff', fontSize: 18 }}>+</Text>
//                     </TouchableOpacity>

//                     <TouchableOpacity style={modalStyles.maxBtn} onPress={() => setMaxReceive(index)}>
//                       <Text style={{ color: '#fff', fontSize: 12, fontWeight: '600' }}>Max</Text>
//                     </TouchableOpacity>
//                   </View>
 
//                   <TextInput
//                     style={[modalStyles.noteInput, { width: 200,color:'black' }]}
//                     placeholder="Damage / reason..."
//                     multiline
//                     placeholderTextColor={'black'}
//                     value={item.note}
//                     onChangeText={(text) => handleNoteChange(index, text)}
//                   />
//                 </View>
//               ))}
//             </View>
//             </ScrollView>
//           </ScrollView>
 
//           <View style={modalStyles.bottomBar}>
//             <TouchableOpacity style={modalStyles.cancelBtn} onPress={() => setReceiveModalVisible(false)}>
//               <Text style={modalStyles.cancelText}>Cancel</Text>
//             </TouchableOpacity>

//             <TouchableOpacity 
//               style={[modalStyles.confirmBtn, submitting && { opacity: 0.7 }]} 
//               onPress={confirmReceiving}
//               disabled={submitting}
//             >
//               <MaterialCommunityIcons name="check" size={20} color="#fff" />
//               <Text style={modalStyles.confirmText}>
//                 {submitting ? 'Submitting...' : 'Confirm Receiving'}
//               </Text>
//             </TouchableOpacity>
//           </View>
//         </View>
//       </Modal>
//     </View>
//   );
// };

// export default MainOrdersDetail;
 
// const modalStyles = StyleSheet.create({
//   header: { padding: 16, paddingTop: 50 },
//   headerContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
//   headerTitle: { color: '#fff', fontSize: 20, fontWeight: '700' },
//   headerSubtitle: { color: '#d1fae5', fontSize: 14 },

//   inputRow: { gap: 12, marginBottom: 20 },
//   label: { fontSize: 13, color: '#64748b', marginBottom: 6, fontWeight: '600' },
//   dateInput: {
//     backgroundColor: '#fff',
//     borderWidth: 1,
//     borderColor: '#e2e8f0',
//     borderRadius: 8,
//     padding: 12,
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//   },
//   remarksInput: {
//     backgroundColor: '#fff',
//     borderWidth: 1,
//     borderColor: '#e2e8f0',
//     borderRadius: 8,
//     padding: 12,
//     minHeight: 60,
//     textAlignVertical: 'top',
//   },

//   tableContainer: {
//     backgroundColor: '#fff',
//     borderRadius: 12,
//     overflow: 'hidden',
//     borderWidth: 1,
//     borderColor: '#e2e8f0',
//   },
//   tableHeader: {
//     flexDirection: 'row',
//     backgroundColor: '#f1f5f9',
//     paddingVertical: 12,
//     paddingHorizontal: 8,
//   },
//   headerCell: { fontSize: 12, fontWeight: '600', color: '#64748b', textAlign: 'center' },
//   tableRow: {
//     flexDirection: 'row',
//     paddingVertical: 14,
//     paddingHorizontal: 8,
//     borderBottomWidth: 1,
//     borderBottomColor: '#f1f5f9',
//     alignItems: 'center',
//   },
//   cell: { fontSize: 15, textAlign: 'center', fontWeight: '500' },

//   qtyBtn: {
//     backgroundColor: '#334155',
//     width: 32,
//     height: 32,
//     borderRadius: 6,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   qtyInput: {
//     width: 50,
//     textAlign: 'center',
//     fontSize: 16,
//     fontWeight: '600',
//     borderWidth: 1,
//     borderColor: '#cbd5e1',
//     borderRadius: 6,
//     padding: 6,
//   },
//   maxBtn: {
//     backgroundColor: '#10b981',
//     paddingHorizontal: 12,
//     paddingVertical: 6,
//     borderRadius: 6,
//   },
//   noteInput: {
//     backgroundColor: '#fff',
//     borderWidth: 1,
//     borderColor: '#e2e8f0',
//     borderRadius: 6,
//     padding: 8,
//     fontSize: 13,
//   },

//   bottomBar: {
//     flexDirection: 'row',
//     padding: 16,
//     backgroundColor: '#fff',
//     borderTopWidth: 1,
//     borderTopColor: '#e2e8f0',
//     gap: 12,
//   },
//   cancelBtn: {
//     flex: 1,
//     paddingVertical: 14,
//     borderRadius: 8,
//     backgroundColor: '#f1f5f9',
//     alignItems: 'center',
//   },
//   cancelText: { color: '#475569', fontWeight: '600' },
//   confirmBtn: {
//     flex: 1,
//     paddingVertical: 14,
//     borderRadius: 8,
//     backgroundColor: '#10b981',
//     flexDirection: 'row',
//     justifyContent: 'center',
//     alignItems: 'center',
//     gap: 8,
//   },
//   confirmText: { color: '#fff', fontWeight: '700', fontSize: 16 },
// });

// const styles = StyleSheet.create({
//   container: { flex: 1 },
//   loader: { flex: 1, justifyContent: 'center', alignItems: 'center' },

//   header: { paddingHorizontal:8,paddingVertical:8, borderTopLeftRadius: 10, borderTopRightRadius: 10 },
//   headerContent: { gap: 10 },
//   headerLeft: { flexDirection: 'row', alignItems: 'center',gap:5 },
//   truckIcon: { backgroundColor: 'rgba(255,255,255,0.2)', padding: 8, borderRadius: 10 },
//   orderNumber: { color: '#fff', fontSize: 20, fontWeight: '700' },
//   headerSubtitle: { color: '#d1fae5', fontSize: 13 },

//   headerActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
//   statusDropdown: {
//     backgroundColor: 'rgba(255,255,255,0.25)',
//     paddingHorizontal: 14,
//     paddingVertical: 6,
//     borderRadius: 8,
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 4,
//   },
//   statusDropDown: {
//     backgroundColor: '#1a776f',
//     paddingHorizontal: 15,
//     paddingVertical: 6,
//     borderRadius: 8,
//     alignItems: 'center',
//     position:'absolute',
//     overflow:'hidden',
//     marginTop:40,
//   },
//   dropdownItem: { paddingVertical: 10, paddingHorizontal: 10, borderRadius: 6 },
//   statusText: { color: '#fff', fontWeight: '600' },
//   updateBtn: {
//     backgroundColor: '#fff',
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingHorizontal: 14,
//     paddingVertical: 8,
//     borderRadius: 8,
//     gap: 6,
//   },
//   updateText: { color: '#10b981', fontWeight: '600', textAlign: 'center' },
//   backBtn: { paddingHorizontal: 14, paddingVertical: 8, backgroundColor: '#e9f3f2', borderRadius: 8,flexDirection:'row',gap:6 },
//   backText: { color: '#10b981', fontWeight: '600' },

//   scrollContent: { flex:1, padding: 10, paddingBottom: 100 },

//   infoCard: { backgroundColor: '#fff', borderRadius: 16, marginBottom: 16, overflow: 'hidden',elevation:4 },
//   infoGrid: { flexDirection: 'row', justifyContent: 'space-between' },
//   leftColumn: { flex: 1, padding: 20 },
//   rightColumn: { flex: 1, padding: 20 },

//   row: { marginBottom: 16 },
//   label: { color: '#64748b', fontSize: 13, marginBottom: 2 },
//   value: { color: '#1e2937', fontSize: 15, fontWeight: '600' },
//   requisitionText: { color: '#8b5cf6', fontWeight: '600' },
//   paymentText: { color: '#3b82f6', fontWeight: '600' },
//   totalValue: { color: '#10b981', fontSize: 18, fontWeight: '700' },

//   statusPill: {
//     backgroundColor: '#e0f2fe',
//     paddingHorizontal: 12,
//     paddingVertical: 4,
//     borderRadius: 999,
//     alignSelf: 'flex-start',
//   },
//   statusPillText: { color: '#0369a1', fontWeight: '600' },

//   vendorSection: { marginTop: 20, borderTopWidth: 1, borderTopColor: '#e2e8f0', padding: 20 },
//   vendorHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
//   vendorAvatar: {
//     width: 48,
//     height: 48,
//     borderRadius: 24,
//     backgroundColor: '#10b981',
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   avatarText: { color: '#fff', fontSize: 20, fontWeight: '700' },
//   vendorName: { fontSize: 17, fontWeight: '700', color: '#1e2937' },
//   vendorId: { color: '#64748b', fontSize: 13 },
//   activeBadge: {
//     backgroundColor: '#d1fae5',
//     paddingHorizontal: 10,
//     paddingVertical: 2,
//     borderRadius: 999,
//     alignSelf: 'flex-start',
//     marginTop: 4,
//   },
//   activeText: { color: '#10b981', fontSize: 12, fontWeight: '600' },

//   sectionTitle: { color: '#64748b', fontSize: 13, marginTop: 12, marginBottom: 6 },
//   contactRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
//   contactText: { color: '#334155', fontSize: 14 },
//   addressText: { color: '#64748b', fontSize: 14, lineHeight: 20 },

//   itemsCard: { backgroundColor: '#fff', borderRadius: 16, overflow: 'hidden', marginBottom: 20,elevation:5,width:'95%',alignSelf:"center" },
//   itemsHeader: { padding: 16, flexDirection: 'row', alignItems: 'center', gap: 10 },
//   itemsHeaderText: { color: '#fff', fontSize: 17, fontWeight: '700' },

//   tableHeader: {
//     flexDirection: 'row',
//     backgroundColor: '#f8fafc',
//     paddingVertical: 12,
//     paddingHorizontal: 8,
//     borderBottomWidth: 1,
//     borderBottomColor: '#e2e8f0',
//   },
//   tableHeaderText: { color: '#64748b', fontSize: 12, fontWeight: '600', textAlign: 'center' },

//   tableRow: {
//     flexDirection: 'row',
//     paddingVertical: 12,
//     paddingHorizontal: 8,
//     borderBottomWidth: 1,
//     borderBottomColor: '#f1f5f9',
//     alignItems: 'center',
//   },
//   cell: { color: '#1e2937', fontSize: 14, textAlign: 'center' },
//   shippedCell: { color: '#3b82f6', fontWeight: '600', textAlign: 'center' },
//   receivedCell: { color: '#10b981', fontWeight: '600', textAlign: 'center' },

//   partialPill: {
//     backgroundColor: '#fee2e2',
//     paddingHorizontal: 10,
//     paddingVertical: 4,
//     borderRadius: 6,
//   },
//   partialText: { color: '#ef4444', fontSize: 12, fontWeight: '600', textAlign: 'center' },

//   totalFooter: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     padding: 16,
//     backgroundColor: '#f8fafc',
//     borderTopWidth: 1,
//     borderTopColor: '#e2e8f0',
//   },
//   totalLabel: { fontSize: 15, color: '#64748b', fontWeight: '600' },
//   totalAmount: { fontSize: 17, color: '#10b981', fontWeight: '700' },

//   shipmentsContainer: {
//     marginBottom: 30,
//     backgroundColor: '#fff',
//     borderRadius: 10,
//     overflow: 'hidden',
//     width:'95%',
//     alignSelf:"center",elevation:5
//   },
//   sectionHeader: { color: '#fff', fontSize: 18, fontWeight: '700', marginBottom: 12, paddingLeft: 4 },

//   shipmentCard: { backgroundColor: '#fff', marginBottom: 12, overflow: 'hidden' },
//   shipmentHeader: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     padding: 8,
//   },
//   shipmentInfo: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
//   shipmentIcon: { padding: 8, borderRadius: 10 },
//   shipmentNumber: { fontSize: 16, fontWeight: '700', color: '#1e2937' },
//   shipmenticonview: { flexDirection: 'row', gap: 5, alignItems: 'center' },
//   shipmentDate: { color: 'gray', fontSize: 13 },

//   completeBadge: {
//     backgroundColor: '#d1fae5',
//     paddingHorizontal: 12,
//     paddingVertical: 6,
//     borderRadius:8,
//     flexDirection:'row',
//     justifyContent:"center",
//     gap:5,
//     alignItems:"center"
//   },
//   completeText: { color: '#10b981', fontWeight: '600', fontSize: 13 },

//   previewBtn: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingVertical: 6,
//     paddingHorizontal: 12,
//     gap: 5,
//     backgroundColor: '#e0e7ff',
//     borderRadius: 8,
//   },
//   previewBtnText: { color: '#4338ca', fontWeight: '600', fontSize: 13 },

//   downloadBtn: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingVertical: 6,
//     paddingHorizontal: 12,
//     gap: 5,
//     backgroundColor: '#ffd8d8',
//     borderRadius: 8,
//   },
//   downloadBtnText: { color: 'red', fontWeight: '600', fontSize: 13 },

//   expandButton: {
//     height: 40,
//     width: 40,
//     borderRadius: 10,
//     backgroundColor: '#d3ffe0',
//     justifyContent: 'center',
//     alignItems: 'center',
//   },

//   shipmentDetails: {
//     borderTopWidth: 1,
//     borderTopColor: '#e2e8f0',
//     paddingBottom: 12,
//   },
//   notes: { color: '#64748b', fontStyle: 'italic', paddingHorizontal: 16 },
// });




import { ScrollView, StyleSheet, Text, TouchableOpacity, View, ActivityIndicator, Alert, Platform, PermissionsAndroid, Modal, TextInput } from 'react-native';
import React, { useEffect, useState } from 'react';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Entypo from 'react-native-vector-icons/Entypo';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import FontAwesome6 from 'react-native-vector-icons/FontAwesome6';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import Ionicons from 'react-native-vector-icons/Ionicons';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ReactNativeBlobUtil from 'react-native-blob-util';
import DateTimePicker from '@react-native-community/datetimepicker';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColorScheme } from 'react-native';
import { lightTheme, darkTheme } from '../theme/theme';

const MainOrdersDetail = ({ navigation, route }) => {
  const { id } = route.params;
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'light' ? lightTheme : darkTheme;

  const [loading, setLoading] = useState(true);
  const [orderData, setOrderData] = useState(null);
  const [expandedShipments, setExpandedShipments] = useState({});
 
  const [orderDropDown, setOrderDropDown] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('');
  const [statusloading, setStatusLoading] = useState(false);
  const [downloadingId, setDownloadingId] = useState(null);

  // Receive Modal States
  const [recieveModalVisible, setReceiveModalVisible] = useState(false);
  const [selectedShipmentId, setSelectedShipmentId] = useState(null);
  const [selectedShipment, setSelectedShipment] = useState(null);
  const [receivingDate, setReceivingDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [remarks, setRemarks] = useState('');
  const [receiveItems, setReceiveItems] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getOrderDetail();
  }, []);

  const getOrderDetail = async () => {
    const token = await AsyncStorage.getItem('authToken');
    try {
      const response = await axios.get(
        `https://procurement.itwork.center/api/vendor/purchase-orders/${id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setOrderData(response?.data?.data);
      console.log('Full Order Data:', response?.data?.data);
    } catch (error) {
      console.log('ERROR fetching order detail:', error?.response?.data || error);
    } finally {
      setLoading(false);
    }
  };

  const statusOptions = ['shipped', 'completed', 'cancel order'];

  const updatePurchaseOrderStatus = async () => {
    if (!selectedStatus) return;
    try {
      setStatusLoading(true);
      const token = await AsyncStorage.getItem('authToken');
      const response = await axios.patch(
        `https://procurement.itwork.center/api/vendor/purchase-orders/${id}/status`,
        { status: selectedStatus },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );
      Alert.alert('Success', 'Status updated successfully');
      getOrderDetail();
    } catch (error) {
      console.log('Update error:', error?.response?.data || error);
      Alert.alert('Error', error?.response?.data?.message || 'Failed to update status');
    } finally {
      setStatusLoading(false);
    }
  };

  const statusTogglepress = () => {
    updatePurchaseOrderStatus();
  };

  const openPdfInViewer = (pdfUrl, title = 'Document Preview') => {
    if (!pdfUrl) {
      Alert.alert('Error', 'PDF URL is not available');
      return;
    }
    navigation.navigate('PurchaseOrderShipmentPDF', { pdfUrl, title });
  };

  const downloadPdf = async (pdfUrl, shipmentId, fileName = 'shipment.pdf') => {
    try {
      if (Platform.OS === 'android' && Platform.Version <= 29) {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
          {
            title: 'Storage Permission',
            message: 'App needs storage access to download PDF files.',
            buttonPositive: 'Allow',
            buttonNegative: 'Deny',
          }
        );
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          Alert.alert('Permission Denied', 'Storage permission is required to download files.');
          return;
        }
      }

      setDownloadingId(shipmentId);
      const token = await AsyncStorage.getItem('authToken');

      const downloadDir = Platform.OS === 'ios'
        ? ReactNativeBlobUtil.fs.dirs.DocumentDir
        : ReactNativeBlobUtil.fs.dirs.DownloadDir;

      const filePath = `${downloadDir}/${fileName}`;

      const response = await ReactNativeBlobUtil.config({
        fileCache: true,
        addAndroidDownloads: {
          useDownloadManager: false,
          notification: true,
          path: filePath,
          description: `Downloading ${fileName}`,
          mediaScannable: true,
          title: fileName,
          mime: 'application/octet-stream',
        },
        path: filePath,
      }).fetch('GET', pdfUrl, {
        Authorization: `Bearer ${token}`,
      });

      if (Platform.OS === 'ios') {
        await ReactNativeBlobUtil.ios.previewDocument(response.path());
      } else {
        Alert.alert('Download Complete', `PDF saved to Downloads folder as "${fileName}".`);
      }
    } catch (error) {
      console.log('Download error:', error);
      Alert.alert('Download Failed', 'Could not download the PDF. Please try again.');
    } finally {
      setDownloadingId(null);
    }
  };

  const toggleShipment = (shipmentId) => {
    setExpandedShipments((prev) => ({
      ...prev,
      [shipmentId]: !prev[shipmentId],
    }));
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const openReceiveModal = (shipment) => {
    setSelectedShipmentId(shipment.id);
    
    const initialItems = shipment.items?.map((item) => ({
      id: item.id,
      item_name: item.item_name,
      unit_display: item.unit_display,
      shipped_qty: parseFloat(item.shipped_qty) || 0,
      already_received: parseFloat(item.received_qty) || 0,
      remaining: parseFloat(item.shipped_qty || 0) - parseFloat(item.received_qty || 0),
      receive_now: parseFloat(item.shipped_qty || 0) - parseFloat(item.received_qty || 0),
      note: '',
    })) || [];

    setReceiveItems(initialItems);
    setReceivingDate(new Date());
    setRemarks('');
    setReceiveModalVisible(true);
    setSelectedShipment(shipment);
  };

  const handleReceiveNowChange = (index, newValue) => {
    const updated = [...receiveItems];
    let value = parseFloat(newValue) || 0;
    const max = updated[index].remaining;

    if (value < 0) value = 0;
    if (value > max) value = max;

    updated[index].receive_now = value;
    setReceiveItems(updated);
  };

  const setMaxReceive = (index) => {
    const updated = [...receiveItems];
    updated[index].receive_now = updated[index].remaining;
    setReceiveItems(updated);
  };

  const incrementReceive = (index) => {
    const updated = [...receiveItems];
    if (updated[index].receive_now < updated[index].remaining) {
      updated[index].receive_now += 1;
      setReceiveItems(updated);
    }
  };

  const decrementReceive = (index) => {
    const updated = [...receiveItems];
    if (updated[index].receive_now > 0) {
      updated[index].receive_now -= 1;
      setReceiveItems(updated);
    }
  };

  const handleNoteChange = (index, text) => {
    const updated = [...receiveItems];
    updated[index].note = text;
    setReceiveItems(updated);
  };

  const confirmReceiving = async () => {
    if (!selectedShipmentId) return;

    const payload = {
      receiving_date: receivingDate.toISOString().split('T')[0],
      receiving_remarks: remarks.trim(),
      items: receiveItems
        .filter(item => item.receive_now > 0)
        .map(item => ({
          id: item.id,
          qty: item.receive_now,
          note: item.note.trim(),
        })),
    };

    if (payload.items.length === 0) {
      Alert.alert('Error', 'Please enter quantity to receive at least one item.');
      return;
    }

    setSubmitting(true);
    try {
      const token = await AsyncStorage.getItem('authToken');
      await axios.post(
        `https://procurement.itwork.center/api/vendor/purchase-orders/${id}/shipments/${selectedShipmentId}/receive`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      Alert.alert('Success', 'Goods received successfully!');
      setReceiveModalVisible(false);
      getOrderDetail();
    } catch (error) {
      console.log('Receive error:', error?.response?.data || error);
      Alert.alert('Error', error?.response?.data?.message || 'Failed to confirm receiving');
    } finally {
      setSubmitting(false);
    }
  };

  const order = orderData?.order;
  const vendor = orderData?.vendor;
  const items = orderData?.items || [];
  const shipments = orderData?.shipments || [];

  if (loading) {
    return (
      <View style={[styles.loader, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.header} />
      </View>
    );
  }

  if (!orderData || orderData === null || Object.keys(orderData).length === 0) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.background }}>
        <TouchableOpacity
          style={{ justifyContent: 'center', backgroundColor:theme.tabbackgroung, padding: 10,borderRadius:10 }}
          onPress={getOrderDetail}>
          <Text style={{ fontSize: 18, fontWeight: '500', textAlign: 'center',color:"#fff" }}>Reload</Text>
        </TouchableOpacity>
        <Text style={{color:theme.header}}>Data not Fetched Correctly! Check your connection.</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: theme.background }]}>

      <TouchableOpacity style={[styles.backBtn,{backgroundColor:theme.background}]} onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back" color={theme.header} size={25} />
        {/* <Text style={styles.backText}>Back</Text> */}
      </TouchableOpacity>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        <View style={styles.scrollContent}>
          <View style={styles.infoCard}>
            <LinearGradient
              colors={['#12514c', '#0d9186']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.header}
            >
              <View style={styles.headerContent}>
                <View style={styles.headerLeft}>
                  <View style={styles.truckIcon}>
                    <MaterialCommunityIcons name="truck-delivery" size={28} color="#fff" />
                  </View>
                  <View>
                    <Text style={styles.orderNumber}>{order?.sale_order_number}</Text>
                    <Text style={styles.headerSubtitle}>
                      All items shipped. Awaiting receiving •
                    </Text>
                    <Text style={styles.headerSubtitle}>
                      {formatDate(order?.ordered_at)}
                    </Text>
                  </View>
                </View>

                <View style={styles.headerActions}>
                  <View style={{ gap: 8, position: 'relative', zIndex: 1000 }}>
                    <TouchableOpacity
                      style={styles.statusDropdown}
                      onPress={() => setOrderDropDown(!orderDropDown)}
                    >
                      <Text style={styles.statusText}>
                        {selectedStatus ? selectedStatus.toUpperCase() : order?.status?.toUpperCase() || 'N/A'}
                      </Text>
                      <Entypo name={orderDropDown ? 'chevron-up' : 'chevron-down'} size={18} color="#fff" />
                    </TouchableOpacity>

                    {orderDropDown && (
                      <View style={styles.statusDropDown}>
                        {statusOptions.map((item) => (
                          <TouchableOpacity
                            key={item}
                            style={styles.dropdownItem}
                            onPress={() => {
                              setSelectedStatus(item);
                              setOrderDropDown(false);
                            }}
                          >
                            <Text style={{ color: '#fff' }}>{item}</Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    )}
                  </View>

                  {order?.status !== 'completed' && (
                    <TouchableOpacity style={styles.updateBtn} onPress={statusTogglepress}>
                      <View style={{ flexDirection: 'row', gap: 5 }}>
                        <MaterialIcons name="edit" size={18} color="#10b981" />
                        <Text style={styles.updateText}>
                          {statusloading ? 'Updating...' : 'Update'}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  )}

                  {/* <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" color="#10b981" size={20} />
                    <Text style={styles.backText}>Back</Text>
                  </TouchableOpacity> */}
                </View>
              </View>
            </LinearGradient>

            <View style={styles.infoGrid}>
              <View style={styles.leftColumn}>
                <View style={styles.row}>
                  <Text style={styles.label}># ORDER NO.</Text>
                  <Text style={styles.value}>{order?.sale_order_number}</Text>
                </View>
                <View style={styles.row}>
                  <Text style={styles.label}>STATUS</Text>
                  <View style={styles.statusPill}>
                    <Text style={styles.statusPillText}>{order?.status}</Text>
                  </View>
                </View>
                <View style={styles.row}>
                  <Text style={styles.label}>REQUISITION</Text>
                  <Text style={styles.requisitionText}>
                    {order?.merged_requisition?.number || 'MERG-N/A'}
                  </Text>
                </View>
                <View style={styles.row}>
                  <Text style={styles.label}>PAYMENT TERMS</Text>
                  <Text style={styles.paymentText}>{order?.payment_terms || 'N/A'}</Text>
                </View>
                <View style={styles.row}>
                  <Text style={styles.label}>TOTAL ORDER VALUE</Text>
                  <Text style={styles.totalValue}>
                    PKR {parseFloat(order?.total_amount || 0).toLocaleString()}
                  </Text>
                </View>
              </View>

              <View style={styles.rightColumn}>
                <View style={styles.row}>
                  <Text style={styles.label}>ORDER DATE</Text>
                  <Text style={styles.value}>{formatDate(order?.ordered_at)}</Text>
                </View>
                <View style={styles.row}>
                  <Text style={styles.label}>ORGANIZATION</Text>
                  <Text style={styles.value}>
                    {order?.organization?.name || 'Mighty Media Tech'}
                  </Text>
                </View>
                <View style={styles.row}>
                  <Text style={styles.label}>TOTAL ITEMS</Text>
                  <Text style={styles.value}>{items.length} items</Text>
                </View>
                <View style={styles.row}>
                  <Text style={styles.label}>DELIVERY DAYS</Text>
                  <Text style={styles.value}>{order?.delivery_days || 'N/A'} days</Text>
                </View>
              </View>
            </View>

            <View style={styles.vendorSection}>
              <View style={styles.vendorHeader}>
                <View style={styles.vendorAvatar}>
                  <Text style={styles.avatarText}>U</Text>
                </View>
                <View>
                  <Text style={styles.vendorName}>{vendor?.name || 'N/A'}</Text>
                  <Text style={styles.vendorId}>{vendor?.vendor_code || 'N/A'}</Text>
                  <View style={styles.activeBadge}>
                    <Text style={styles.activeText}>{vendor?.status?.toUpperCase() || 'N/A'}</Text>
                  </View>
                </View>
              </View>

              <View style={styles.infoGrid}>
                <View style={styles.leftColumn}>
                  <Text style={styles.sectionTitle}>CONTACT</Text>
                  <View style={styles.contactRow}>
                    <MaterialCommunityIcons name="email" size={18} color="#3b82f6" />
                    <Text style={styles.contactText}>{vendor?.email}</Text>
                  </View>
                  <View style={styles.contactRow}>
                    <MaterialCommunityIcons name="phone" size={18} color="#10b981" />
                    <Text style={styles.contactText}>{vendor?.phone}</Text>
                  </View>
                  <View style={styles.contactRow}>
                    <MaterialCommunityIcons name="phone" size={18} color="#f59e0b" />
                    <Text style={styles.contactText}>{vendor?.emergency_phone}</Text>
                  </View>
                  <View style={styles.contactRow}>
                    <FontAwesome name="id-card" size={18} color="#7c3aed" />
                    <Text style={styles.contactText}>{vendor?.cnic}</Text>
                  </View>
                </View>

                <View style={styles.rightColumn}>
                  <Text style={styles.sectionTitle}>Bank Details</Text>
                  <View style={styles.contactRow}>
                    <FontAwesome name="bank" size={18} color="#10b981" />
                    <Text style={styles.contactText}>{vendor?.bank?.bank_name}</Text>
                  </View>
                  <View style={styles.contactRow}>
                    <FontAwesome5 name="user-alt" size={18} color="#3b82f6" />
                    <Text style={styles.contactText}>{vendor?.bank?.account_title}</Text>
                  </View>
                  <View style={styles.contactRow}>
                    <FontAwesome5 name="hashtag" size={18} color="#f59e0b" />
                    <Text style={styles.contactText}>{vendor?.bank?.account_number}</Text>
                  </View>
                  <View style={styles.contactRow}>
                    <FontAwesome name="credit-card" size={18} color="#7c3aed" />
                    <Text style={styles.contactText}>{vendor?.bank?.iban}</Text>
                  </View>
                </View>
              </View>

              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 12 }}>
                <FontAwesome6 name="location-dot" size={18} color="#3b82f6" />
                <Text style={styles.sectionTitle}>ADDRESS</Text>
              </View>
              <Text style={styles.addressText}>
                {vendor?.address}, {vendor?.city}, {vendor?.country}
              </Text>
            </View>
          </View>
        </View>
 
        <View style={styles.itemsCard}>
          <LinearGradient colors={['#14562e', '#16a049']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
            <View style={styles.itemsHeader}>
              <MaterialCommunityIcons name="package-variant" size={24} color="#fff" />
              <Text style={styles.itemsHeaderText}>Order Items ({items.length})</Text>
            </View>
          </LinearGradient>

          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View>
              <View style={styles.tableHeader}>
                <Text style={[styles.tableHeaderText, { width: 40 }]}>#</Text>
                <Text style={[styles.tableHeaderText, { width: 140 }]}>ITEM</Text>
                <Text style={[styles.tableHeaderText, { width: 140 }]}>UNIT</Text>
                <Text style={[styles.tableHeaderText, { width: 90 }]}>ORDERED</Text>
                <Text style={[styles.tableHeaderText, { width: 90 }]}>SHIPPED</Text>
                <Text style={[styles.tableHeaderText, { width: 90 }]}>RECEIVED</Text>
                <Text style={[styles.tableHeaderText, { width: 90 }]}>PENDING</Text>
                <Text style={[styles.tableHeaderText, { width: 100 }]}>PRICE (PKR)</Text>
                <Text style={[styles.tableHeaderText, { width: 110 }]}>TOTAL (PKR)</Text>
                <Text style={[styles.tableHeaderText, { width: 150 }]}>STATUS</Text>
              </View>

              {items.map((item, index) => (
                <View key={item.id} style={styles.tableRow}>
                  <Text style={[styles.cell, { width: 40 }]}>{index + 1}</Text>
                  <Text style={[styles.cell, { width: 140, textAlign: 'center' }]}>{item.item_name}</Text>
                  <Text style={[styles.cell, { width: 140 }]}>{item.unit_display}</Text>
                  <Text style={[styles.cell, { width: 90 }]}>{item.ordered_qty}</Text>
                  <Text style={[styles.shippedCell, { width: 90 }]}>{item.shipped_qty}</Text>
                  <Text style={[styles.receivedCell, { width: 90 }]}>{item.received_qty}</Text>
                  <Text style={[styles.cell, { width: 90 }]}>{item.pending_qty}</Text>
                  <Text style={[styles.cell, { width: 100 }]}>{item.unit_price}</Text>
                  <Text style={[styles.cell, { width: 110, fontWeight: '600' }]}>{item.total_price}</Text>
                  <View style={[styles.partialPill, { width: 150, justifyContent: 'center' }]}>
                    <Text style={styles.partialText}>{item?.status?.toUpperCase()}</Text>
                  </View>
                </View>
              ))}
            </View>
          </ScrollView>

          <View style={styles.totalFooter}>
            <Text style={styles.totalLabel}>Total Order Value:</Text>
            <Text style={styles.totalAmount}>
              PKR {parseFloat(order?.total_amount || 0).toLocaleString()}
            </Text>
          </View>
        </View>
 
        {shipments.length > 0 && (
          <View style={styles.shipmentsContainer}>
            <LinearGradient
              colors={['#14562e', '#16a049']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ borderTopLeftRadius: 10, borderTopRightRadius: 10 }}
            >
              <View style={styles.itemsHeader}>
                <MaterialCommunityIcons name="truck-delivery" size={28} color="#fff" />
                <Text style={styles.sectionHeader}>Shipments ({shipments.length})</Text>
              </View>
            </LinearGradient>

            {shipments.map((shipment) => {
              const isExpanded = expandedShipments[shipment.id] ?? false;
              const isDownloading = downloadingId === shipment.id;
              const pdfUrl = `https://procurement.itwork.center/api/vendor/purchase-orders/${id}/shipments/${shipment.id}/pdf`;
              const pdfFileName = `Shipment-${shipment.shipment_number || shipment.id}.pdf`;

              return (
                <View key={shipment.id} style={styles.shipmentCard}>
                  <View style={styles.shipmentHeader}>
                    <View style={styles.shipmentInfo}>
                      <View style={{ padding: 3, flex: 1 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 5 }}>
                          <LinearGradient
                            colors={['#14562e', '#16a049']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                            style={styles.shipmentIcon}
                          >
                            <MaterialCommunityIcons name="truck" size={24} color="#fff" />
                          </LinearGradient>
                          <Text style={styles.shipmentNumber}>{shipment.shipment_number}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                          <View style={styles.shipmenticonview}>
                            <FontAwesome name="calendar" size={18} color="gray" />
                            <Text style={styles.shipmentDate}>{formatDate(shipment.shipment_date)}</Text>
                          </View>
                          <View style={{ backgroundColor: 'green', height: 20, width: 2 }} />
                          <View style={styles.shipmenticonview}>
                            <MaterialCommunityIcons name="truck" size={24} color="gray" />
                            <Text style={styles.shipmentDate}>{shipment.courier_name}</Text>
                          </View>
                          <View style={{ backgroundColor: 'green', height: 20, width: 2 }} />
                          <View style={styles.shipmenticonview}>
                            <FontAwesome name="barcode" size={18} color="gray" />
                            <Text style={styles.shipmentDate}>{shipment.tracking_number}</Text>
                          </View>
                          <View style={{ backgroundColor: 'green', height: 20, width: 2 }} />
                          <View style={styles.shipmenticonview}>
                            <FontAwesome5 name="hashtag" size={18} color="gray" />
                            <Text style={styles.shipmentDate}>{shipment.vehicle_number}</Text>
                          </View>
                        </View>
                      </View>
                    </View>
                  </View>

                  <View style={{ gap: 8, padding: 10, borderBottomWidth: 2, borderBottomColor: 'silver', flexWrap: 'wrap' }}>
                    <View style={{ flexDirection: 'row', gap: 10 }}>
                      <View style={styles.completeBadge}>
                        {shipment?.shipment_type === 'complete' && (
                          <FontAwesome5 name="check-double" color="#10b981" size={15} />
                        )}
                        <Text style={styles.completeText}>{shipment.shipment_type?.toUpperCase()}</Text>
                      </View>

                      <View style={{
                        paddingVertical: 6,
                        paddingHorizontal: 10,
                        borderRadius: 8,
                        backgroundColor: shipment.receiving_status !== 'pending' ? '#ccfbf1' : 'silver',
                      }}>
                        <Text style={{ color: shipment.receiving_status !== 'pending' ? '#0f767f' : 'white' }}>
                          {shipment.receiving_status?.toUpperCase()}
                        </Text>
                      </View>
                    </View>

                    <View style={{ flexDirection: 'row', gap: 10 }}>
                      {shipment.can_receive === true && shipment.receiving_status !== 'fully_received' && (
                        <TouchableOpacity
                          style={{ backgroundColor: '#f0d1ff', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 }}
                          onPress={() => openReceiveModal(shipment)}
                        >
                          <Text style={{ color: '#9932cc', fontWeight: '600' }}>RECEIVE GOODS</Text>
                        </TouchableOpacity>
                      )}

                      <TouchableOpacity style={styles.previewBtn} onPress={() => openPdfInViewer(pdfUrl, `Shipment ${shipment.shipment_number}`)}>
                        <MaterialIcons name="preview" color={'#4338ca'} size={20} />
                        <Text style={styles.previewBtnText}>Preview</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.downloadBtn, isDownloading && { opacity: 0.6 }]}
                        onPress={() => downloadPdf(pdfUrl, shipment.id, pdfFileName)}
                        disabled={isDownloading}
                      >
                        {isDownloading ? (
                          <ActivityIndicator size="small" color="red" />
                        ) : (
                          <FontAwesome6 name="file-pdf" color={'red'} size={20} />
                        )}
                        <Text style={styles.downloadBtnText}>
                          {isDownloading ? 'Downloading...' : 'Download'}
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity style={styles.expandButton} onPress={() => toggleShipment(shipment.id)}>
                        <Entypo name={isExpanded ? 'chevron-up' : 'chevron-down'} size={22} color="#166f53" />
                      </TouchableOpacity>
                    </View>
                  </View>

                  {isExpanded && (
                    <View style={styles.shipmentDetails}>
                      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                        <View>
                          <View style={styles.tableHeader}>
                            <Text style={[styles.tableHeaderText, { width: 40 }]}>#</Text>
                            <Text style={[styles.tableHeaderText, { width: 140 }]}>ITEM</Text>
                            <Text style={[styles.tableHeaderText, { width: 100 }]}>UNIT</Text>
                            <Text style={[styles.tableHeaderText, { width: 90 }]}>ORDERED</Text>
                            <Text style={[styles.tableHeaderText, { width: 110 }]}>PREV. SHIPPED</Text>
                            <Text style={[styles.tableHeaderText, { width: 90 }]}>SHIPPED</Text>
                            <Text style={[styles.tableHeaderText, { width: 90 }]}>RECEIVED</Text>
                            <Text style={[styles.tableHeaderText, { width: 90 }]}>SHORT</Text>
                            <Text style={[styles.tableHeaderText, { width: 90 }]}>STATUS</Text>
                          </View>

                          {shipment.items?.map((item, idx) => (
                            <View key={item.id} style={styles.tableRow}>
                              <Text style={[styles.cell, { width: 40 }]}>{idx + 1}</Text>
                              <Text style={[styles.cell, { width: 140, textAlign: 'center' }]}>{item.item_name}</Text>
                              <Text style={[styles.cell, { width: 100 }]}>{item.unit_display}</Text>
                              <Text style={[styles.cell, { width: 90 }]}>{item.ordered_qty}</Text>
                              <Text style={[styles.cell, { width: 110 }]}>{item.previously_shipped}</Text>
                              <Text style={[styles.shippedCell, { width: 90 }]}>{item.shipped_qty}</Text>
                              <Text style={[styles.receivedCell, { width: 90 }]}>{item.received_qty}</Text>
                              <Text style={[styles.cell, { width: 90, color: '#ef4444' }]}>{item.short_qty}</Text>
                              <View style={[styles.partialPill, { width: 90, justifyContent: 'center' }]}>
                                <Text style={styles.partialText}>{item.status?.toUpperCase() || 'N/A'}</Text>
                              </View>
                            </View>
                          ))}
                        </View>
                      </ScrollView>
                      <View style={{ padding: 8, backgroundColor: '#f0fdf4' }}>
                        {shipment.notes && <Text style={styles.notes}><Text style={{ color: "#188538", fontWeight: "600" }}>Notes:</Text> {shipment.notes}</Text>}
                      </View>
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        )}

      </ScrollView>
 
      <Modal animationType="slide" transparent={false} visible={recieveModalVisible} onRequestClose={() => setReceiveModalVisible(false)}>
        <View style={{ flex: 1, backgroundColor: '#f8fafc' }}> 
          <LinearGradient colors={['#12514c', '#0d9186']} style={modalStyles.header}>
            <View style={modalStyles.headerContent}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <MaterialCommunityIcons name="package-variant" size={28} color="#fff" />
                <View>
                  <Text style={modalStyles.headerTitle}>Receive Goods</Text>
                  <View style={{ flexDirection: "row", gap: 10 }}>
                    {selectedShipment && (
                      <Text style={modalStyles.headerSubtitle}>
                        {selectedShipment.shipment_number || selectedShipment.id}
                      </Text>
                    )}
                    {order && (
                      <Text style={modalStyles.headerSubtitle}>
                        {order.sale_order_number || 'N/A'}
                      </Text>
                    )}
                  </View>
                </View>
              </View>
              <TouchableOpacity onPress={() => setReceiveModalVisible(false)}>
                <MaterialIcons name="close" size={28} color="#fff" />
              </TouchableOpacity>
            </View>
          </LinearGradient>

          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16 }}> 
             
            <View style={modalStyles.inputRow}>
              <View style={{ flex: 1 }}>
                <Text style={modalStyles.label}>RECEIVING DATE *</Text>
                <TouchableOpacity style={modalStyles.dateInput} onPress={() => setShowDatePicker(true)}>
                  <Text style={{ color: '#1e2937', fontSize: 16 }}>
                    {receivingDate.toISOString().split('T')[0]}
                  </Text>
                  <MaterialIcons name="calendar-today" size={20} color="#64748b" />
                </TouchableOpacity>
              </View>

              <View style={{ flex: 1 }}>
                <Text style={modalStyles.label}>REMARKS</Text>
                <TextInput
                  style={modalStyles.remarksInput}
                  placeholder="e.g. Some items damaged..."
                  placeholderTextColor={'black'}
                  value={remarks}
                  onChangeText={setRemarks}
                  multiline
                />
              </View>
            </View>

            {showDatePicker && (
              <DateTimePicker
                value={receivingDate}
                mode="date"
                display="default"
                onChange={(event, selectedDate) => {
                  setShowDatePicker(false);
                  if (selectedDate) setReceivingDate(selectedDate);
                }}
              />
            )}

            <ScrollView horizontal>
              <View style={modalStyles.tableContainer}>
                 
                <View style={modalStyles.tableHeader}>
                  <Text style={[modalStyles.headerCell, { width: 140 }]}>ITEM</Text>
                  <Text style={[modalStyles.headerCell, { width: 80 }]}>SHIPPED</Text>
                  <Text style={[modalStyles.headerCell, { width: 80 }]}>ALREADY RCVD</Text>
                  <Text style={[modalStyles.headerCell, { width: 80 }]}>REMAINING</Text>
                  <Text style={[modalStyles.headerCell, { width: 200 }]}>RECEIVE NOW</Text>
                  <Text style={[modalStyles.headerCell, { width: 200 }]}>NOTE</Text>
                </View>

                {receiveItems.map((item, index) => (
                  <View key={index} style={modalStyles.tableRow}>
                    <View style={{ width: 140, justifyContent: "center", alignItems: "center" }}>
                      <Text style={{ fontWeight: '600' }}>{item.item_name}</Text>
                      <Text style={{ fontSize: 12, color: '#64748b' }}>{item.unit_display}</Text>
                    </View>

                    <Text style={[modalStyles.cell, { width: 80, color: '#3b82f6', fontWeight: '600' }]}>{item.shipped_qty}</Text>
                    <Text style={[modalStyles.cell, { width: 80 }]}>{item.already_received}</Text>
                    <Text style={[modalStyles.cell, { width: 80, color: '#f59e0b', fontWeight: '600' }]}>{item.remaining}</Text>

                    <View style={{ width: 200, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <TouchableOpacity style={modalStyles.qtyBtn} onPress={() => decrementReceive(index)}>
                        <Text style={{ color: '#fff', fontSize: 18 }}>-</Text>
                      </TouchableOpacity>

                      <TextInput
                        style={modalStyles.qtyInput}
                        keyboardType="numeric"
                        value={String(item.receive_now)}
                        onChangeText={(text) => handleReceiveNowChange(index, text)}
                      />

                      <TouchableOpacity style={modalStyles.qtyBtn} onPress={() => incrementReceive(index)}>
                        <Text style={{ color: '#fff', fontSize: 18 }}>+</Text>
                      </TouchableOpacity>

                      <TouchableOpacity style={modalStyles.maxBtn} onPress={() => setMaxReceive(index)}>
                        <Text style={{ color: '#fff', fontSize: 12, fontWeight: '600' }}>Max</Text>
                      </TouchableOpacity>
                    </View>

                    <TextInput
                      style={[modalStyles.noteInput, { width: 200, color: 'black' }]}
                      placeholder="Damage / reason..."
                      multiline
                      placeholderTextColor={'black'}
                      value={item.note}
                      onChangeText={(text) => handleNoteChange(index, text)}
                    />
                  </View>
                ))}
              </View>
            </ScrollView>
          </ScrollView>

          <View style={modalStyles.bottomBar}>
            <TouchableOpacity style={modalStyles.cancelBtn} onPress={() => setReceiveModalVisible(false)}>
              <Text style={modalStyles.cancelText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[modalStyles.confirmBtn, submitting && { opacity: 0.7 }]} 
              onPress={confirmReceiving}
              disabled={submitting}
            >
              <MaterialCommunityIcons name="check" size={20} color="#fff" />
              <Text style={modalStyles.confirmText}>
                {submitting ? 'Submitting...' : 'Confirm Receiving'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default MainOrdersDetail;

const modalStyles = StyleSheet.create({ 
  header: { padding: 16, paddingTop: 50 },
  headerContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: '700' },
  headerSubtitle: { color: '#d1fae5', fontSize: 14 },

  inputRow: { gap: 12, marginBottom: 20 },
  label: { fontSize: 13, color: '#64748b', marginBottom: 6, fontWeight: '600' },
  dateInput: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 8,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  remarksInput: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 8,
    padding: 12,
    minHeight: 60,
    textAlignVertical: 'top',
  },

  tableContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f1f5f9',
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  headerCell: { fontSize: 12, fontWeight: '600', color: '#64748b', textAlign: 'center' },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    alignItems: 'center',
  },
  cell: { fontSize: 15, textAlign: 'center', fontWeight: '500' },

  qtyBtn: {
    backgroundColor: '#334155',
    width: 32,
    height: 32,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qtyInput: {
    width: 50,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 6,
    padding: 6,
  },
  maxBtn: {
    backgroundColor: '#10b981',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  noteInput: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 6,
    padding: 8,
    fontSize: 13,
  },

  bottomBar: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    gap: 12,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
  },
  cancelText: { color: '#475569', fontWeight: '600' },
  confirmBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    backgroundColor: '#10b981',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  confirmText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});

const styles = StyleSheet.create({
  container: { flex: 1 },
  loader: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  header: { paddingHorizontal: 8, paddingVertical: 16, borderTopLeftRadius: 10, borderTopRightRadius: 10 },
  headerContent: {paddingRight:3, gap: 10 },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  truckIcon: { backgroundColor: 'rgba(255,255,255,0.2)', padding: 8, borderRadius: 10 },
  orderNumber: { color: '#fff', fontSize: 20, fontWeight: '700' },
  headerSubtitle: { color: '#d1fae5', fontSize: 13 },

  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  statusDropdown: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statusDropDown: {
    backgroundColor: '#1a776f',
    paddingHorizontal: 15,
    paddingVertical: 6,
    borderRadius: 8,
    alignItems: 'center',
    position: 'absolute',
    overflow: 'hidden',
    marginTop: 40,
  },
  dropdownItem: { paddingVertical: 10, paddingHorizontal: 10, borderRadius: 6 },
  statusText: { color: '#fff', fontWeight: '600' },
  updateBtn: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  updateText: { color: '#10b981', fontWeight: '600', textAlign: 'center' },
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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 5,
  },
  backText: { color: '#10b981', fontWeight: '600' },

  scrollContent: { 
    paddingHorizontal: 10, 
    paddingTop: 8,
    paddingBottom: 20 
  },

  infoCard: { 
    backgroundColor: '#fff', 
    borderRadius: 16, 
    marginBottom: 20, 
    overflow: 'hidden',
    elevation: 4,
    width: '100%' 
  },

  infoGrid: { flexDirection: 'row', justifyContent: 'space-between' },
  leftColumn: { flex: 1, padding: 20 },
  rightColumn: { flex: 1, padding: 20 },

  row: { marginBottom: 16 },
  label: { color: '#64748b', fontSize: 13, marginBottom: 2 },
  value: { color: '#1e2937', fontSize: 15, fontWeight: '600' },
  requisitionText: { color: '#8b5cf6', fontWeight: '600' },
  paymentText: { color: '#3b82f6', fontWeight: '600' },
  totalValue: { color: '#10b981', fontSize: 18, fontWeight: '700' },

  statusPill: {
    backgroundColor: '#e0f2fe',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  statusPillText: { color: '#0369a1', fontWeight: '600' },

  vendorSection: { marginTop: 20, borderTopWidth: 1, borderTopColor: '#e2e8f0', padding: 20 },
  vendorHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  vendorAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#10b981',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: { color: '#fff', fontSize: 20, fontWeight: '700' },
  vendorName: { fontSize: 17, fontWeight: '700', color: '#1e2937' },
  vendorId: { color: '#64748b', fontSize: 13 },
  activeBadge: {
    backgroundColor: '#d1fae5',
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 999,
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  activeText: { color: '#10b981', fontSize: 12, fontWeight: '600' },

  sectionTitle: { color: '#64748b', fontSize: 13, marginTop: 12, marginBottom: 6 },
  contactRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  contactText: { color: '#334155', fontSize: 14 },
  addressText: { color: '#64748b', fontSize: 14, lineHeight: 20 },

  itemsCard: { 
    backgroundColor: '#fff', 
    borderRadius: 16, 
    overflow: 'hidden', 
    marginBottom: 20,
    elevation: 5,
    width: '95%', 
    alignSelf: 'center' 
  },

  itemsHeader: { padding: 16, flexDirection: 'row', alignItems: 'center', gap: 10 },
  itemsHeaderText: { color: '#fff', fontSize: 17, fontWeight: '700' },

  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f8fafc',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  tableHeaderText: { color: '#64748b', fontSize: 12, fontWeight: '600', textAlign: 'center' },

  tableRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    alignItems: 'center',
  },
  cell: { color: '#1e2937', fontSize: 14, textAlign: 'center' },
  shippedCell: { color: '#3b82f6', fontWeight: '600', textAlign: 'center' },
  receivedCell: { color: '#10b981', fontWeight: '600', textAlign: 'center' },

  partialPill: {
    backgroundColor: '#fee2e2',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  partialText: { color: '#ef4444', fontSize: 12, fontWeight: '600', textAlign: 'center' },

  totalFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#f8fafc',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  totalLabel: { fontSize: 15, color: '#64748b', fontWeight: '600' },
  totalAmount: { fontSize: 17, color: '#10b981', fontWeight: '700' },

  shipmentsContainer: {
    marginBottom: 30,
    backgroundColor: '#fff',
    borderRadius: 10,
    overflow: 'hidden',
    width: '95%',
    alignSelf: 'center',
    elevation: 5
  },
  sectionHeader: { color: '#fff', fontSize: 18, fontWeight: '700', marginBottom: 12, paddingLeft: 4 },

  shipmentCard: { backgroundColor: '#fff', marginBottom: 12, overflow: 'hidden' },
  shipmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 8,
  },
  shipmentInfo: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  shipmentIcon: { padding: 8, borderRadius: 10 },
  shipmentNumber: { fontSize: 16, fontWeight: '700', color: '#1e2937' },
  shipmenticonview: { flexDirection: 'row', gap: 5, alignItems: 'center' },
  shipmentDate: { color: 'gray', fontSize: 13 },

  completeBadge: {
    backgroundColor: '#d1fae5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: "center",
    gap: 5,
    alignItems: "center"
  },
  completeText: { color: '#10b981', fontWeight: '600', fontSize: 13 },

  previewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    gap: 5,
    backgroundColor: '#e0e7ff',
    borderRadius: 8,
  },
  previewBtnText: { color: '#4338ca', fontWeight: '600', fontSize: 13 },

  downloadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    gap: 5,
    backgroundColor: '#ffd8d8',
    borderRadius: 8,
  },
  downloadBtnText: { color: 'red', fontWeight: '600', fontSize: 13 },

  expandButton: {
    height: 40,
    width: 40,
    borderRadius: 10,
    backgroundColor: '#d3ffe0',
    justifyContent: 'center',
    alignItems: 'center',
  },

  shipmentDetails: {
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    paddingBottom: 12,
  },
  notes: { color: '#64748b', fontStyle: 'italic', paddingHorizontal: 16 },
});