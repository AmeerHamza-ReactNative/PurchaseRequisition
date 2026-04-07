// import {ActivityIndicator,FlatList,ScrollView,StyleSheet,Text,TextInput,TouchableOpacity,View,} from 'react-native';
// import React, { useCallback, useState, useMemo } from 'react';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import axios from 'axios';
// import LinearGradient from 'react-native-linear-gradient';
// import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
// import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
// import AntDesign from 'react-native-vector-icons/AntDesign';
// import Feather from 'react-native-vector-icons/Feather';
// import Entypo from 'react-native-vector-icons/Entypo';
// import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
// import FontAwesome6 from 'react-native-vector-icons/FontAwesome6';
// import DropDownPicker from 'react-native-dropdown-picker';

// import { useSafeAreaInsets } from 'react-native-safe-area-context';
// import { useColorScheme } from 'react-native';
// import { lightTheme, darkTheme } from '../theme/theme';
// import { useFocusEffect } from '@react-navigation/native';

// const Home = ({ navigation }) => {
//   const insets = useSafeAreaInsets();
//   const colorScheme = useColorScheme();
//   const theme = colorScheme === 'light' ? lightTheme : darkTheme;

//   const [loading, setLoading] = useState(true);
//   const [apiData,setApiData] = useState([]);
//   const [mergedGroups, setMergedGroups] = useState([]);
//   const [expandedId, setExpandedId] = useState(null);
 
//   const [searchText, setSearchText] = useState('');

//   const [statusOpen, setStatusOpen] = useState(false);
//   const [statusFilter, setStatusFilter] = useState(null);
//   const [statusItems, setStatusItems] = useState([
//     { label: 'All Status', value: null },
//     { label: 'Pending', value: 'pending' },
//     { label: 'Submitted', value: 'submitted' },
//     { label: 'Accepted', value: 'accepted' },
//     { label: 'Closed', value: 'closed' },
//     { label: 'Rejected', value: 'rejected' },
//   ]);

//   useFocusEffect(
//     useCallback(() => {
//       getData();
//     }, [])
//   );

//   const getData = async () => {
//     setLoading(true);
//     const token = await AsyncStorage.getItem('authToken');

//     try {
//       const res = await axios.get(
//         'https://procurement.itwork.center/api/vendor/rfq-requests',
//         {
//           headers: {
//             Authorization: `Bearer ${token}`,
//           },
//         }
//       );

//       const raw = res.data?.data || [];
//       setApiData(res.data?.data || []);
//       // console.log('Main Home Data', raw);
 
//       const transformed = raw.map(group => {
//       const items = (group.items || []).map((item, index) => {

//       const itemDeadline = item?.rfq_request?.deadline_date;
//       const isDeadlineExpired = itemDeadline
//         ? new Date(itemDeadline) < new Date()
//         : false;

//       return {
//         number: index + 1,
//         id: item?.id,
//         itemName:
//           item?.rfq_request?.requisition_item?.item?.name ??
//           item?.rfq_request?.requisition_item?.description ??
//           'Unnamed Item',
//         rfqNumber: item?.rfq_request?.rfq_number ?? '-',
//         quantity:
//           item?.rfq_request?.requisition_item?.quantity ??
//           item?.rfq_request?.required_quantity ??
//           '0',
//         unit:
//           item?.rfq_request?.requisition_item?.unit ??
//           item?.rfq_request?.requisition_item?.unit_quantity?.unit?.code ??
//           '-',
//         status:
//           item?.quotation?.status === 'accepted'
//             ? 'Accepted'
//             : item?.quotation?.status === 'submitted'
//             ? 'Under Review'
//             : item?.status === 'pending'
//             ? 'Pending'
//             : 'Submitted',
//         canSubmitQuote: !item?.quotation && !isDeadlineExpired,
//         // canSubmitQuote: !item?.quotation,
//         deadline: itemDeadline,
//         organization: group.organization?.name,
//       };
//     });

//       return {
//         id: group.merged_req_number,
//         company: group.organization?.name,
//         deadline: group.deadline_date,
//         totalItems: group.total_items,
//         accepted: group.accepted_count,
//         submitted: group.submitted_count,
//         pending: group.pending_count,
//         saleOrderId: group.sale_order_id,
//         items,
//       };
//     });

// setMergedGroups(transformed);
//     } catch (err) {
//       console.log(err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const toggleExpand = id => {
//     setExpandedId(expandedId === id ? null : id);
//   };

//   const formatDate = dateStr =>
//     dateStr
//       ? new Date(dateStr).toLocaleDateString('en-GB', {
//           day: '2-digit',
//           month: 'short',
//           year: 'numeric',
//         })
//       : '—';
 
//   const filteredGroups = useMemo(() => {
//     const search = searchText.toLowerCase().trim();

//     return mergedGroups.filter(group => { 
//       const matchesSearch =
//         search === '' ||
//         group.id?.toLowerCase().includes(search) ||
//         group.items.some(
//           item =>
//             item.rfqNumber?.toLowerCase().includes(search) ||
//             item.itemName?.toLowerCase().includes(search)
//         );
 
//       let matchesStatus = true;
//       if (statusFilter !== null) {
//         const filter = statusFilter.toLowerCase();
//         if (filter === 'pending') matchesStatus = group.pending > 0;
//         else if (filter === 'submitted') matchesStatus = group.submitted > 0;
//         else if (filter === 'accepted') matchesStatus = group.accepted > 0;
//         else if (filter === 'closed' || filter === 'rejected') {
//           matchesStatus = false;
//         }
//       }

//       return matchesSearch && matchesStatus;
//     });
//   }, [mergedGroups, searchText, statusFilter]); 

//   if (loading) {
//     return (
//       <View style={[styles.loader, { backgroundColor: theme.background }]}>
//         <ActivityIndicator size="large" color={theme.text} />
//         <Text style={{color:theme.header,textAlign:"center"}}>Loading...</Text>
//       </View>
//     );
//   }

//   if (!apiData || apiData === null || Object.keys(apiData).length === 0) {
//     return (
//       <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.background }}>
//         <TouchableOpacity
//           style={{ justifyContent: 'center', backgroundColor:theme.tabbackgroung, padding: 10,borderRadius:10 }}
//           onPress={getData}>
//           <Text style={{ fontSize: 18, fontWeight: '500', textAlign: 'center',color:"#fff" }}>Reload</Text>
//         </TouchableOpacity>
//         <Text style={{ color:theme.header }}>Data not Fetched Correctly! Check your connection.</Text>
//       </View>
//     );
//   }

//   return (
//     <View
//       style={{
//         flex: 1,
//         backgroundColor: theme.background,
//         paddingTop: insets.top,
//       }}
//     > 

//       <View
//         style={{
//           flexDirection: 'row',
//           alignItems: 'center',
//           gap: 8,
//           marginLeft: 10,
//           padding: 5,
//         }}
//       >
//         <FontAwesome5 name="file-invoice" color="#20b698" size={30} />
//         <Text style={[styles.header, { color: theme.text, textAlign: 'center' }]}>
//           My RFQ Requests
//         </Text>
//       </View>

//       <View style={{ paddingHorizontal:10,paddingVertical:5, zIndex: 3000 ,flexDirection:'row',justifyContent:"space-between"}}>
//         <TextInput
//           placeholder="RFQ / Requisition #"
//           placeholderTextColor="#999"
//           value={searchText}
//           onChangeText={setSearchText}
//           style={{
//             backgroundColor: '#fff',
//             padding: 10,
//             borderRadius: 8,
//             marginBottom: 10,
//             width:'49%',
//             height:50,
//             borderWidth:1,
//             borderColor: '#999',
//             backgroundColor:theme.background,
//             color: theme.text,
//           }}
//         />
//         <View style={{width:'49%',height:50}}>
//           <DropDownPicker
//             open={statusOpen}
//             value={statusFilter}
//             items={statusItems}
//             setOpen={setStatusOpen}
//             setValue={setStatusFilter}
//             setItems={setStatusItems}
//             placeholder="All Status"
//             style={{
//               borderColor: '#999',
//               borderRadius: 8,
//               backgroundColor:theme.background
//             }}
//             textStyle={{ color: '#999' }}
//             dropDownContainerStyle={{
//               borderColor: '#999',
//               backgroundColor:theme.background
//             }}
//             arrowIconStyle={{ tintColor:'#999' }}
//             zIndex={3000}
//             zIndexInverse={1000}
//             tickIconStyle={{ tintColor: '#999' }}
//           />
//         </View>
//       </View>

//       <FlatList
//         data={filteredGroups}
//         keyExtractor={item => item.id}
//         renderItem={({ item: group }) => {
//           const isExpanded = expandedId === group.id;
//           const today = new Date();
//           today.setHours(0, 0, 0, 0);

//           const deadlineDate = group.deadline ? new Date(group.deadline) : null;
//           const isExpired = deadlineDate ? deadlineDate < today : false;

//           return (
//             <ScrollView horizontal showsHorizontalScrollIndicator={false}>
//               <View style={styles.groupCard}>
//                 <TouchableOpacity onPress={() => toggleExpand(group.id)}>
//                   <LinearGradient
//                     colors={['#15552e', '#169f49']}
//                     style={styles.groupHeader}
//                     start={{ x: 0, y: 0 }}
//                     end={{ x: 1, y: 0 }}
//                   >
//                     <View style={styles.headerLeft}>
//                       <FontAwesome5 name="file-invoice" color="#fff" size={25} />

//                       <View>
//                         <Text style={styles.groupId}>{group.id}</Text>

//                         <View style={{ flexDirection: 'row', alignItems: 'center' }}>
//                           <FontAwesome6 name="building" color={'#fff'} size={15} />
//                           <Text style={styles.companyName}> {group.company} </Text>
//                           <Text style={{ color: '#fff' }}>| </Text>
//                           <AntDesign name="calendar" color={'#fff'} size={15} />
//                           <Text style={styles.deadline}>
//                             {' '}
//                             Deadline:{' '}
//                             <Text style={{ color: '#fde68a', fontWeight: 'bold' }}>
//                               {formatDate(group.deadline)}{' '}
//                             </Text>
//                           </Text>
//                         </View>
//                       </View>
//                     </View>

//                     {isExpired && (
//                       <View style={[styles.tag, { backgroundColor: '#ff4444' }]}>
//                         <Text style={styles.tagText}>Expired</Text>
//                       </View>
//                     )}

//                     <View style={styles.statsRow}>
//                       {group.totalItems > 0 && (
//                         <View style={[styles.statChip, { flexDirection: 'row', alignItems: 'center', gap: 5 }]}>
//                           <FontAwesome6 name="boxes-stacked" size={13} color={'#fff'} />
//                           <Text style={styles.statText}>{group.totalItems} Items</Text>
//                         </View>
//                       )}

//                       {group.accepted > 0 && (
//                         <View style={[styles.statChip, { backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', gap: 5 }]}>
//                           <Entypo name="trophy" size={20} color={'#169f49'} />
//                           <Text style={{ color: '#169f49' }}>{group.accepted} Accepted</Text>
//                         </View>
//                       )}

//                       {group.submitted > 0 && (
//                         <View style={[styles.statChip, { flexDirection: 'row', alignItems: 'center', gap: 5 }]}>
//                           <MaterialCommunityIcons name="timer-sand" size={20} color={'#fff'} />
//                           <Text style={styles.statText}>{group.submitted} Submitted</Text>
//                         </View>
//                       )}

//                       {group.pending > 0 && (
//                         <View style={styles.statChip}>
//                           <Text style={styles.statText}>{group.pending} Pending</Text>
//                         </View>
//                       )}

//                       <TouchableOpacity
//                         style={styles.statChip}
//                         onPress={() => navigation.navigate('OrderDetail', { id: group.saleOrderId })}
//                       >
//                         <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
//                           <MaterialCommunityIcons name="file-document" size={20} color="#fff" />
//                           <Text style={styles.statText}>View Order</Text>
//                         </View>
//                       </TouchableOpacity>
//                     </View>

//                     <Icon name={isExpanded ? 'chevron-up' : 'chevron-down'} size={30} color="#fff" />
//                   </LinearGradient>
//                 </TouchableOpacity>

//                 {isExpanded && (
//                   <View>
//                     <View style={styles.tableHeader}>
//                       <View style={{ width: 40 }}>
//                         <Text style={styles.headerCell}>#</Text>
//                       </View>

//                       <View style={{ width: 100 }}>
//                         <Text style={styles.headerCell}>ITEM</Text>
//                       </View>

//                       <View style={{ width: 150 }}>
//                         <Text style={styles.headerCell}>RFQ</Text>
//                       </View>  

//                       <View style={{ width: 100 }}>
//                         <Text style={styles.headerCell}>QTY</Text>
//                       </View>

//                       <View style={{ width: 80 }}>
//                         <Text style={styles.headerCell}>UNIT</Text>
//                       </View>

//                       <View style={{ width: 120 }}>
//                         <Text style={styles.headerCell}>STATUS</Text>
//                       </View>

//                       <View style={{ width: 200 }}>
//                         <Text style={styles.headerCell}>ACTIONS</Text>
//                       </View>
//                     </View>
 

//                     {group.items.map(sub => (
//                       <View key={sub.number} style={[styles.tableRow,{backgroundColor:'#fff'}]}>
//                         <View style={{ width: 40, alignItems: 'center' }}>
//                           <Text style={{ color:'#000000' }}>{sub.number}</Text>
//                         </View>
//                         <View style={{ width: 100, alignItems: 'center' }}>
//                           <Text style={{ color: '#000000' }}>{sub.itemName}</Text>
//                         </View>
//                         <View style={{ width: 150, alignItems: 'center' }}>
//                           <Text style={{ color: '#000000' }}>{sub.rfqNumber}</Text>
//                         </View>
//                         <View style={{ width: 100, alignItems: 'center' }}>
//                           <Text style={{ color: '#000000' }}>{sub.quantity}</Text>
//                         </View>
//                         <View style={{ width: 80, alignItems: 'center' }}>
//                           <Text style={{ color: '#000000' }}>{sub.unit}</Text>
//                         </View>
//                         <View style={{ width: 120, alignItems: 'center' }}>
//                           <View
//                             style={[
//                               styles.statusBadge,
//                               {
//                                 backgroundColor:
//                                   sub.status === 'Accepted'
//                                     ? '#28a745'
//                                     : sub.status === 'Pending'
//                                     ? '#ffaa00'
//                                     : sub.status === 'Under Review'
//                                     ? 'blue'
//                                     : '#6c757d',
//                               },
//                             ]}
//                           >
//                             <Text style={{ color: '#fff', alignSelf: 'center' }}>{sub.status}</Text>
//                           </View>
//                         </View>

//                         <View style={styles.actions}>
//                           <TouchableOpacity
//                             style={styles.viewBtn}
//                             onPress={() => navigation.navigate('RFQItemDetail', { id: sub.id })}
//                           >
//                             <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 5 }}>
//                               <AntDesign name="eye" size={16} color="#fff" />
//                               <Text style={{ color: '#fff' }}>View</Text>
//                             </View>
//                           </TouchableOpacity>

//                           {sub.canSubmitQuote && (
//                             <TouchableOpacity
//                               style={styles.submitBtn}
//                               onPress={() => navigation.navigate('SubmitQuotation', { 
//                                 id: sub.id,
//                                 rfqNumber: sub.rfqNumber,
//                                 itemName: sub.itemName,
//                                 requiredQuantity: sub.quantity,
//                                 unit: sub.unit,
//                                 deadline: group.deadline,
//                                 organization: group.company, 
//                                 // orderdetail:group.detail,
//                                 // orderquantity:group.quantity,
//                               }
//                               )}
//                             >
//                               <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 5 }}>
//                                 <Feather name="send" size={16} color="#fff" />
//                                 <Text style={{ color: '#fff' }}>Submit Quote</Text>
//                               </View>
//                             </TouchableOpacity>
//                           )}
//                         </View>
//                       </View>
//                     ))}
//                   </View>
//                 )}
//               </View>
//             </ScrollView>
//           );
//         }}
//       />
//     </View>
//   );
// };

// export default Home;

// const styles = StyleSheet.create({
//   loader: {
//     flex: 1,
//     justifyContent: 'center',
//   },
//   header: {
//     fontSize: 20,
//     fontWeight: '600',
//     marginTop: 10,
//     alignSelf: 'center',
//   },
//   groupCard: {
//     margin: 8,
//     borderRadius: 12,
//     backgroundColor: '#fff',
//     overflow: 'hidden',
//     borderWidth: 1.5,
//     borderColor: '#15552e',
//     flex: 1,
//     minWidth: 825,
//   },
//   groupHeader: {
//     padding: 15,
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//   },
//   headerLeft: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 10,
//   },
//   groupId: {
//     color: '#fff',
//     fontSize: 18,
//     fontWeight: 'bold',
//   },
//   companyName: {
//     color: '#fff',
//     fontSize: 13,
//   },
//   deadline: {
//     color: '#fff',
//     fontSize: 12,
//   },
//   tag: {
//     paddingHorizontal: 10,
//     paddingVertical: 4,
//     borderRadius: 12,
//     marginRight: 10,
//   },
//   tagText: {
//     color: '#fff',
//     fontSize: 12,
//     fontWeight: '600',
//   },
//   statsRow: {
//     flexDirection: 'row',
//     gap: 6,
//   },
//   statChip: {
//     backgroundColor: '#50a54a',
//     paddingHorizontal: 8,
//     paddingVertical: 4,
//     borderRadius: 20,
//   },
//   statText: {
//     color: '#fff',
//     fontSize: 12,
//   },
//   tableHeader: {
//     flexDirection: 'row',
//     backgroundColor: '#169f49',
//     padding: 10,
//   },
//   headerCell: {
//     color: '#fff',
//     fontSize: 12,
//     fontWeight: '600',
//     alignSelf: 'center',
//   },
//   tableRow: {
//     flexDirection: 'row',
//     padding: 10,
//     alignItems: 'center',
//   },
//   statusBadge: {
//     width: 120,
//     padding: 4,
//     borderRadius: 10,
//     justifyContent: 'center',
//     alignSelf: 'center',
//   },
//   actions: {
//     width: 200,
//     flexDirection: 'row',
//     gap: 10,
//     marginLeft: 10,
//   },
//   viewBtn: {
//     backgroundColor: '#5297ff',
//     padding: 6,
//     borderRadius: 6,
//   },
//   submitBtn: {
//     backgroundColor: '#28a745',
//     padding: 6,
//     borderRadius: 6,
//   },
// });


import {ActivityIndicator,FlatList,ScrollView,StyleSheet,Text,TextInput,TouchableOpacity,View,} from 'react-native';
import React, { useCallback, useState, useMemo, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Feather from 'react-native-vector-icons/Feather';
import Entypo from 'react-native-vector-icons/Entypo';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import FontAwesome6 from 'react-native-vector-icons/FontAwesome6';
import DropDownPicker from 'react-native-dropdown-picker';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColorScheme } from 'react-native';
import { lightTheme, darkTheme } from '../theme/theme';
import { useFocusEffect } from '@react-navigation/native';

import NetInfo from '@react-native-community/netinfo';
import LottieView from 'lottie-react-native';

const Home = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'light' ? lightTheme : darkTheme;

  const [loading, setLoading] = useState(true);
  const [apiData,setApiData] = useState([]);
  const [mergedGroups, setMergedGroups] = useState([]);
  const [expandedId, setExpandedId] = useState(null);
 
  const [searchText, setSearchText] = useState('');

  const [statusOpen, setStatusOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState(null);
  const [statusItems, setStatusItems] = useState([
    { label: 'All Status', value: null },
    { label: 'Pending', value: 'pending' },
    { label: 'Submitted', value: 'submitted' },
    { label: 'Accepted', value: 'accepted' },
    { label: 'Closed', value: 'closed' },
    { label: 'Rejected', value: 'rejected' },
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
      if(isConnected){ getData() }
    }, [])
  );

  const getData = async () => {
    setLoading(true);
    const token = await AsyncStorage.getItem('authToken');

    try {
      const res = await axios.get(
        'https://procurement.itwork.center/api/vendor/rfq-requests',
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const raw = res.data?.data || [];
      setApiData(res.data?.data || []);
 
      const transformed = raw.map(group => {
      const items = (group.items || []).map((item, index) => {

      const itemDeadline = item?.rfq_request?.deadline_date;
      const isDeadlineExpired = itemDeadline
        ? new Date(itemDeadline) < new Date()
        : false;

      return {
        number: index + 1,
        id: item?.id,
        itemName:
          item?.rfq_request?.requisition_item?.item?.name ??
          item?.rfq_request?.requisition_item?.description ??
          'Unnamed Item',
        rfqNumber: item?.rfq_request?.rfq_number ?? '-',
         
        requisitionNumber: item?.rfq_request?.requisition_number ?? '-',

        quantity:
          item?.rfq_request?.requisition_item?.quantity ??
          item?.rfq_request?.required_quantity ??
          '0',
        unit:
          item?.rfq_request?.requisition_item?.unit ??
          item?.rfq_request?.requisition_item?.unit_quantity?.unit?.code ??
          '-',
        status:
          item?.quotation?.status === 'accepted'
            ? 'Accepted'
            : item?.quotation?.status === 'submitted'
            ? 'Under Review'
            : item?.status === 'pending'
            ? 'Pending'
            : 'Submitted',
        canSubmitQuote: !item?.quotation && !isDeadlineExpired,
        deadline: itemDeadline,
        organization: group.organization?.name,
      };
    });

      return {
        id: group.merged_req_number,
        company: group.organization?.name,
        deadline: group.deadline_date,
        totalItems: group.total_items,
        accepted: group.accepted_count,
        submitted: group.submitted_count,
        pending: group.pending_count,
        saleOrderId: group.sale_order_id,
        items,
      };
    });

setMergedGroups(transformed);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const toggleExpand = id => {
    setExpandedId(expandedId === id ? null : id);
  };

  const formatDate = dateStr =>
    dateStr
      ? new Date(dateStr).toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })
      : '—';
 
  const filteredGroups = useMemo(() => {
    const search = searchText.toLowerCase().trim();

    return mergedGroups.filter(group => { 
      const matchesSearch =
        search === '' ||
        group.id?.toLowerCase().includes(search) ||                  
        group.items.some(
          item =>
            item.rfqNumber?.toLowerCase().includes(search) ||           
            item.requisitionNumber?.toLowerCase().includes(search) ||  
            item.itemName?.toLowerCase().includes(search)               
        );
 
      let matchesStatus = true;
      if (statusFilter !== null) {
        const filter = statusFilter.toLowerCase();
        if (filter === 'pending') matchesStatus = group.pending > 0;
        else if (filter === 'submitted') matchesStatus = group.submitted > 0;
        else if (filter === 'accepted') matchesStatus = group.accepted > 0;
        else if (filter === 'closed' || filter === 'rejected') {
          matchesStatus = false;
        }
      }

      return matchesSearch && matchesStatus;
    });
  }, [mergedGroups, searchText, statusFilter]); 

  if (loading) {
    return (
      <View style={[styles.loader, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.text} />
        <Text style={{color:theme.header,textAlign:"center"}}>Loading...</Text>
      </View>
    );
  }

  if (!apiData || apiData === null || Object.keys(apiData).length === 0) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.background }}>
        <TouchableOpacity
          style={{ justifyContent: 'center', backgroundColor:theme.tabbackgroung, padding: 10,borderRadius:10 }}
          onPress={getData}>
          <Text style={{ fontSize: 18, fontWeight: '500', textAlign: 'center',color:"#fff" }}>Reload</Text>
        </TouchableOpacity>
        <Text style={{ color:theme.header }}>Data not Fetched Correctly! Check your connection.</Text>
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
    <View
      style={{
        flex: 1,
        backgroundColor: theme.background,
        paddingTop: insets.top,
      }}
    > 

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
          marginLeft: 10,
          padding: 5,
        }}
      >
        <FontAwesome5 name="file-invoice" color="#20b698" size={30} />
        <Text style={[styles.header, { color: theme.text, textAlign: 'center' }]}>
          My RFQ Requests
        </Text>
      </View>

      <View style={{ paddingHorizontal:10,paddingVertical:5, zIndex: 3000 ,flexDirection:'row',justifyContent:"space-between"}}>
        <TextInput
          placeholder="RFQ / Requisition #"
          placeholderTextColor="#999"
          value={searchText}
          onChangeText={setSearchText}
          clearButtonMode="while-editing"
          style={{
            padding: 10,
            borderRadius: 8,
            marginBottom: 10,
            width:'49%',
            height:50,
            borderWidth:1,
            borderColor: '#999',
            backgroundColor:theme.background,
            color: theme.text,
          }}
        />
        <View style={{width:'49%',height:50}}>
          <DropDownPicker
            open={statusOpen}
            value={statusFilter}
            items={statusItems}
            setOpen={setStatusOpen}
            setValue={setStatusFilter}
            setItems={setStatusItems}
            placeholder="All Status"
            style={{
              borderColor: '#999',
              borderRadius: 8,
              backgroundColor:theme.background
            }}
            textStyle={{ color: '#999' }}
            dropDownContainerStyle={{
              borderColor: '#999',
              backgroundColor:theme.background
            }}
            arrowIconStyle={{ tintColor:'#999' }}
            zIndex={3000}
            zIndexInverse={1000}
            tickIconStyle={{ tintColor: '#999' }}
          />
        </View>
      </View>

      <FlatList
        data={filteredGroups}
        keyExtractor={item => item.id}
        renderItem={({ item: group }) => {
          const isExpanded = expandedId === group.id;
          const today = new Date();
          today.setHours(0, 0, 0, 0);

          const deadlineDate = group.deadline ? new Date(group.deadline) : null;
          const isExpired = deadlineDate ? deadlineDate < today : false;

          return (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.groupCard}>
                <TouchableOpacity onPress={() => toggleExpand(group.id)}>
                  <LinearGradient
                    colors={['#15552e', '#169f49']}
                    style={styles.groupHeader}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                  >
                    <View style={styles.headerLeft}>
                      <FontAwesome5 name="file-invoice" color="#fff" size={25} />

                      <View>
                        <Text style={styles.groupId}>{group.id}</Text>

                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                          <FontAwesome6 name="building" color={'#fff'} size={15} />
                          <Text style={styles.companyName}> {group.company} </Text>
                          <Text style={{ color: '#fff' }}>| </Text>
                          <AntDesign name="calendar" color={'#fff'} size={15} />
                          <Text style={styles.deadline}>
                            {' '}
                            Deadline:{' '}
                            <Text style={{ color: '#fde68a', fontWeight: 'bold' }}>
                              {formatDate(group.deadline)}{' '}
                            </Text>
                          </Text>
                        </View>
                      </View>
                    </View>

                    {isExpired && (
                      <View style={[styles.tag, { backgroundColor: '#ff4444' }]}>
                        <Text style={styles.tagText}>Expired</Text>
                      </View>
                    )}

                    <View style={styles.statsRow}>
                      {group.totalItems > 0 && (
                        <View style={[styles.statChip, { flexDirection: 'row', alignItems: 'center', gap: 5 }]}>
                          <FontAwesome6 name="boxes-stacked" size={13} color={'#fff'} />
                          <Text style={styles.statText}>{group.totalItems} Items</Text>
                        </View>
                      )}

                      {group.accepted > 0 && (
                        <View style={[styles.statChip, { backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', gap: 5 }]}>
                          <Entypo name="trophy" size={20} color={'#169f49'} />
                          <Text style={{ color: '#169f49' }}>{group.accepted} Accepted</Text>
                        </View>
                      )}

                      {group.submitted > 0 && (
                        <View style={[styles.statChip, { flexDirection: 'row', alignItems: 'center', gap: 5 }]}>
                          <MaterialCommunityIcons name="timer-sand" size={20} color={'#fff'} />
                          <Text style={styles.statText}>{group.submitted} Submitted</Text>
                        </View>
                      )}

                      {group.pending > 0 && (
                        <View style={styles.statChip}>
                          <Text style={styles.statText}>{group.pending} Pending</Text>
                        </View>
                      )}

                      <TouchableOpacity
                        style={styles.statChip}
                        onPress={() => navigation.navigate('OrderDetail', { id: group.saleOrderId })}
                      >
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                          <MaterialCommunityIcons name="file-document" size={20} color="#fff" />
                          <Text style={styles.statText}>View Order</Text>
                        </View>
                      </TouchableOpacity>
                    </View>

                    <Icon name={isExpanded ? 'chevron-up' : 'chevron-down'} size={30} color="#fff" />
                  </LinearGradient>
                </TouchableOpacity>

                {isExpanded && (
                  <View>
                    <View style={styles.tableHeader}>
                      <View style={{ width: 40 }}>
                        <Text style={styles.headerCell}>#</Text>
                      </View>

                      <View style={{ width: 100 }}>
                        <Text style={styles.headerCell}>ITEM</Text>
                      </View>

                      <View style={{ width: 150 }}>
                        <Text style={styles.headerCell}>RFQ</Text>
                      </View>  

                      <View style={{ width: 100 }}>
                        <Text style={styles.headerCell}>QTY</Text>
                      </View>

                      <View style={{ width: 80 }}>
                        <Text style={styles.headerCell}>UNIT</Text>
                      </View>

                      <View style={{ width: 120 }}>
                        <Text style={styles.headerCell}>STATUS</Text>
                      </View>

                      <View style={{ width: 200 }}>
                        <Text style={styles.headerCell}>ACTIONS</Text>
                      </View>
                    </View>
 

                    {group.items.map(sub => (
                      <View key={sub.number} style={[styles.tableRow,{backgroundColor:'#fff'}]}>
                        <View style={{ width: 40, alignItems: 'center' }}>
                          <Text style={{ color:'#000000' }}>{sub.number}</Text>
                        </View>
                        <View style={{ width: 100, alignItems: 'center' }}>
                          <Text style={{ color: '#000000' }}>{sub.itemName}</Text>
                        </View>
                        <View style={{ width: 150, alignItems: 'center' }}>
                          <Text style={{ color: '#000000' }}>{sub.rfqNumber}</Text>
                        </View>
                        <View style={{ width: 100, alignItems: 'center' }}>
                          <Text style={{ color: '#000000' }}>{sub.quantity}</Text>
                        </View>
                        <View style={{ width: 80, alignItems: 'center' }}>
                          <Text style={{ color: '#000000' }}>{sub.unit}</Text>
                        </View>
                        <View style={{ width: 120, alignItems: 'center' }}>
                          <View
                            style={[
                              styles.statusBadge,
                              {
                                backgroundColor:
                                  sub.status === 'Accepted'
                                    ? '#28a745'
                                    : sub.status === 'Pending'
                                    ? '#ffaa00'
                                    : sub.status === 'Under Review'
                                    ? 'blue'
                                    : '#6c757d',
                              },
                            ]}
                          >
                            <Text style={{ color: '#fff', alignSelf: 'center' }}>{sub.status}</Text>
                          </View>
                        </View>

                        <View style={styles.actions}>
                          <TouchableOpacity
                            style={styles.viewBtn}
                            onPress={() => navigation.navigate('RFQItemDetail', { id: sub.id })}
                          >
                            <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 5 }}>
                              <AntDesign name="eye" size={16} color="#fff" />
                              <Text style={{ color: '#fff' }}>View</Text>
                            </View>
                          </TouchableOpacity>

                          {sub.canSubmitQuote && (
                            <TouchableOpacity
                              style={styles.submitBtn}
                              onPress={() => navigation.navigate('SubmitQuotation', { 
                                id: sub.id,
                                rfqNumber: sub.rfqNumber,
                                itemName: sub.itemName,
                                requiredQuantity: sub.quantity,
                                unit: sub.unit,
                                deadline: group.deadline,
                                organization: group.company, 
                              }
                              )}
                            >
                              <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 5 }}>
                                <Feather name="send" size={16} color="#fff" />
                                <Text style={{ color: '#fff' }}>Submit Quote</Text>
                              </View>
                            </TouchableOpacity>
                          )}
                        </View>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            </ScrollView>
          );
        }}
      />
    </View>
  );
};

export default Home;

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    justifyContent: 'center',
  },
  header: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: 10,
    alignSelf: 'center',
  },
  groupCard: {
    margin: 8,
    borderRadius: 12,
    backgroundColor: '#fff',
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: '#15552e',
    flex: 1,
    minWidth: 825,
  },
  groupHeader: {
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  groupId: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  companyName: {
    color: '#fff',
    fontSize: 13,
  },
  deadline: {
    color: '#fff',
    fontSize: 12,
  },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 10,
  },
  tagText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  statChip: {
    backgroundColor: '#50a54a',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
  },
  statText: {
    color: '#fff',
    fontSize: 12,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#169f49',
    padding: 10,
  },
  headerCell: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    alignSelf: 'center',
  },
  tableRow: {
    flexDirection: 'row',
    padding: 10,
    alignItems: 'center',
  },
  statusBadge: {
    width: 120,
    padding: 4,
    borderRadius: 10,
    justifyContent: 'center',
    alignSelf: 'center',
  },
  actions: {
    width: 200,
    flexDirection: 'row',
    gap: 10,
    marginLeft: 10,
  },
  viewBtn: {
    backgroundColor: '#5297ff',
    padding: 6,
    borderRadius: 6,
  },
  submitBtn: {
    backgroundColor: '#28a745',
    padding: 6,
    borderRadius: 6,
  },
});