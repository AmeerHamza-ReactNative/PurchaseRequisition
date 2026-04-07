import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const OrderDetail = ({ navigation }) => {
  const insets = useSafeAreaInsets();

  const [loading, setLoading] = useState(true);
  const [order, setOrder] = useState(null);

  useEffect(() => {
    getOrderDetail();
  }, []);

  const getOrderDetail = async () => {
    const token = await AsyncStorage.getItem('authToken');
    try {
      const res = await axios.get(
        'https://procurement.itwork.center/api/vendor/orders/10',{
          headers:{
            Authorization:`Bearer ${token}`
          }
        });

      setOrder(res?.data?.data?.order);
    } catch (error) {
      console.log('ERROR:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return '';
    return new Date(date).toDateString();
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color="#fff" />
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>

      {/* BACK */}
      <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
        <MaterialIcons name="arrow-back" size={24} color="#fff" />
      </TouchableOpacity>

      {/* HEADER */}
      <LinearGradient
        colors={['#c2410c', '#f59e0b']}
        style={styles.header}
      >
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.headerCenter}>
            <View style={{ marginLeft: 10 }}>
              <Text style={styles.orderTitle}>
                {order?.sale_order_number}
              </Text>
              <Text style={styles.waitingText}>
                {order?.status}
              </Text>
              <Text style={styles.waitingText}>
                {formatDate(order?.ordered_at)}
              </Text>
            </View>
          </View>

          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.statusBtn}>
              <Text style={styles.statusText}>
                {order?.status} ▾
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.updateBtn}>
              <MaterialCommunityIcons name="pencil" size={18} color="#fff" />
              <Text style={styles.updateText}>Update</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </LinearGradient>

      {/* MAIN SCROLL */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{
          padding: 16,
          paddingBottom: 140, // ✅ prevents overlap
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* MAIN CARD */}
        <View style={styles.mainCard}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.twoColumn}>

              {/* LEFT */}
              <View style={styles.leftCol}>
                <View style={styles.row}>
                  <Text style={styles.label}># ORDER NO.</Text>
                  <Text style={styles.value}>{order?.sale_order_number}</Text>
                </View>

                <View style={styles.row}>
                  <Text style={styles.label}>ORDER DATE</Text>
                  <Text style={styles.value}>
                    {formatDate(order?.ordered_at)}
                  </Text>
                </View>

                <View style={styles.row}>
                  <Text style={styles.label}>STATUS</Text>
                  <View style={styles.pendingBadge}>
                    <Text style={styles.pendingText}>{order?.status}</Text>
                  </View>
                </View>

                <View style={styles.row}>
                  <Text style={styles.label}>ORGANIZATION</Text>
                  <Text style={styles.value}>
                    {order?.organization?.name}
                  </Text>
                </View>

                <View style={styles.row}>
                  <Text style={styles.label}>REQUISITION</Text>
                  <Text style={styles.valueBlue}>
                    {order?.merged_req_number}
                  </Text>
                </View>

                <View style={styles.row}>
                  <Text style={styles.label}>PAYMENT TERMS</Text>
                  <Text style={styles.valueBlue}>
                    {order?.payment_terms}
                  </Text>
                </View>

                <View style={styles.row}>
                  <Text style={styles.label}>DELIVERY DAYS</Text>
                  <Text style={styles.value}>
                    {order?.delivery_days} days
                  </Text>
                </View>

                <View style={styles.row}>
                  <Text style={styles.label}>TOTAL ORDER VALUE</Text>
                  <Text style={styles.totalValue}>
                    PKR {order?.total_amount?.toLocaleString()}
                  </Text>
                </View>
              </View>

              {/* RIGHT */}
              <View style={styles.rightCol}>
                <View style={styles.vendorHeader}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>U</Text>
                  </View>
                  <View>
                    <Text style={styles.vendorName}>
                      {order?.organization?.name}
                    </Text>
                  </View>
                </View>

                <Text style={styles.sectionTitle}>CONTACT</Text>
                <Text style={styles.contact}>{order?.organization?.email}</Text>
                <Text style={styles.contact}>{order?.organization?.phone}</Text>

                <Text style={styles.sectionTitle}>ADDRESS</Text>
                <Text style={styles.bank}>{order?.organization?.address}</Text>
              </View>

            </View>
          </ScrollView>
        </View>

        {/* ITEMS */}
        <View style={styles.itemsCard}>
          <LinearGradient
            colors={['#06513d', '#16a34a']}
            style={styles.itemsHeader}
          >
            <MaterialCommunityIcons name="package-variant" size={22} color="#fff" />
            <Text style={styles.itemsTitle}>
              Order Items ({order?.items?.length})
            </Text>
          </LinearGradient>

          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View>
              <View style={styles.tableHeader}>
                <Text style={[styles.col, { width: 40 }]}>#</Text>
                <Text style={[styles.col, { width: 80 }]}>ITEM</Text>
                <Text style={[styles.col, { width: 120 }]}>UNIT</Text>
                <Text style={[styles.col, { width: 100 }]}>ORDERED</Text>
                <Text style={[styles.col, { width: 100 }]}>PENDING</Text>
                <Text style={[styles.col, { width: 100 }]}>PRICE</Text>
                <Text style={[styles.col, { width: 100 }]}>TOTAL</Text>
                <Text style={[styles.col, { width: 80 }]}>STATUS</Text>
              </View>

              {order?.items?.map((item, index) => (
                <View key={item.id} style={styles.tableRow}>
                  <Text style={[styles.cell, { width: 40 }]}>{index + 1}</Text>
                  <Text style={[styles.cell, { width: 80 }]}>{item.item_name}</Text>
                  <Text style={[styles.cell, { width: 120 }]}>{item.unit}</Text>
                  <Text style={[styles.cell, { width: 100 }]}>{item.ordered_qty}</Text>
                  <Text style={[styles.cell, { width: 100 }]}>{item.remaining_qty}</Text>
                  <Text style={[styles.cell, { width: 100 }]}>{item.unit_price}</Text>
                  <Text style={[styles.cell, { width: 100 }]}>{item.total_price}</Text>

                  <View style={[styles.statusPill, { width: 80 }]}>
                    <Text style={styles.statusPillText}>
                      {item.ship_status}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </ScrollView>
        </View>
      </ScrollView>

      {/* TOTAL */}
      <View style={styles.totalBar}>
        <Text style={styles.totalLabel}>Total Order Value:</Text>
        <Text style={styles.totalAmount}>
          PKR {order?.total_amount?.toLocaleString()}
        </Text>
      </View>

      {/* BOTTOM */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom || 10 }]}>
        <TouchableOpacity style={styles.cancelBottom}>
          <Text style={styles.cancelText}>
            {order?.status} ▾
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.submitBottom}>
          <Text style={styles.submitText}>Update</Text>
        </TouchableOpacity>
      </View>

    </View>
  );
};

export default OrderDetail;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backBtn: { marginRight: 12,padding:15 },
  headerCenter: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  orderTitle: { color: '#fff', fontSize: 20, fontWeight: '700' },
  waitingText: { color: '#fed7aa', fontSize: 13 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 8 ,marginLeft:10},
  statusBtn: { backgroundColor: '#f59e0b', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  statusText: { color: '#fff', fontWeight: '700' },
  updateBtn: { backgroundColor: '#16a34a', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, gap: 4 },
  updateText: { color: '#fff', fontWeight: '600' },
  backActionBtn: { backgroundColor: '#334155', padding: 8, borderRadius: 8 },

  scroll: { flex: 1 },
  mainCard: { backgroundColor: '#1e293b', borderRadius: 12, marginBottom: 16 },
  twoColumn: { flexDirection: 'row', justifyContent: 'space-between',gap:30,},
  leftCol: { flex: 1,padding:16 },
  rightCol: {backgroundColor:'#39414e',padding:16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 ,gap:20},
  label: { color: '#94a3b8', fontSize: 13 },
  value: { color: '#e2e8f0', fontSize: 14, fontWeight: '600' },
  valueBlue: { color: '#93c5fd', fontSize: 14, fontWeight: '600' },
  totalValue: { color: '#fbbf24', fontSize: 17, fontWeight: '700' },

  pendingBadge: { backgroundColor: '#fef08c', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12 },
  pendingText: { color: '#854d0e', fontWeight: '700', fontSize: 13 },

  vendorHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  avatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#22d3ee', justifyContent: 'center', alignItems: 'center' },
  avatarText: { fontSize: 22, fontWeight: 'bold', color: '#0f172a' },
  vendorName: { fontSize: 16, fontWeight: '700', color: '#f1f5f9' },
  vendorId: { fontSize: 12, color: '#94a3b8' },
  active: { color: '#86efac', fontWeight: '700' },

  sectionTitle: { color: '#67e8f9', fontSize: 13, marginTop: 12, marginBottom: 4 },
  contact: { color: '#e2e8f0', fontSize: 13, marginBottom: 4 },
  bank: { color: '#e2e8f0', fontSize: 13 },

  itemsCard: { backgroundColor: '#1e293b', borderRadius: 12, overflow: 'hidden' },
  itemsHeader: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 8 },
  itemsTitle: { color: '#fff', fontSize: 16, fontWeight: '700' },

  tableHeader: { flexDirection: 'row', backgroundColor: '#0f172a', padding: 10 },
  col: { color: '#94a3b8', fontSize: 12, fontWeight: '600' },

  tableRow: { flexDirection: 'row', padding: 12, borderBottomWidth: 1, borderBottomColor: '#334155', alignItems: 'center' },
  cell: { color: '#f1f5f9', fontSize: 13 },

  statusPill: { backgroundColor: '#fef08c30', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12, borderWidth: 1, borderColor: '#eab308' },
  statusPillText: { color: '#eab308', fontWeight: '600', fontSize: 12 },

  totalBar: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#0f172a', padding: 16 },
  totalLabel: { color: '#e2e8f0', fontSize: 15, fontWeight: '700' },
  totalAmount: { color: '#fbbf24', fontSize: 17, fontWeight: '700' },

  bottomBar: { flexDirection: 'row', padding: 12, gap: 12, backgroundColor: '#1e293b' },
  cancelBottom: { flex: 1, backgroundColor: '#eab308', padding: 14, borderRadius: 8, alignItems: 'center' },
  cancelText: { color: '#e2e8f0', fontWeight: '700' },
  submitBottom: { flex: 1, backgroundColor: '#16a34a', padding: 14, borderRadius: 8, alignItems: 'center' },
  submitText: { color: '#fff', fontWeight: '700' },
});




// import React, { useEffect, useState } from 'react';
// import {
//   ScrollView,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   View,
//   ActivityIndicator,
// } from 'react-native';
// import { useSafeAreaInsets } from 'react-native-safe-area-context';
// import LinearGradient from 'react-native-linear-gradient';
// import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
// import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
// import axios from 'axios';

// const OrderDetail = ({ navigation }) => {
//   const insets = useSafeAreaInsets();

//   const [loading, setLoading] = useState(true);
//   const [order, setOrder] = useState(null);

//   useEffect(() => {
//     getOrderDetail();
//   }, []);

//   const getOrderDetail = async () => {
//     try {
//       const res = await axios.get(
//         'https://procurement.itwork.center/api/vendor/orders/10'
//       );
//       setOrder(res?.data?.data?.order);
//     } catch (error) {
//       console.log('ERROR:', error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const formatDate = (date) => {
//     if (!date) return '';
//     return new Date(date).toDateString();
//   };

//   if (loading) {
//     return (
//       <View style={[styles.container, { justifyContent: 'center' }]}>
//         <ActivityIndicator size="large" color="#fff" />
//       </View>
//     );
//   }

//   return (
//     <View style={[styles.container, { paddingTop: insets.top }]}>

//       {/* BACK */}
//       <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
//         <MaterialIcons name="arrow-back" size={24} color="#fff" />
//       </TouchableOpacity>

//       {/* HEADER */}
//       <LinearGradient
//         colors={['#c2410c', '#f59e0b']}
//         style={styles.header}
//       >
//         <ScrollView horizontal showsHorizontalScrollIndicator={false}>
//           <View style={styles.headerCenter}>
//             <View style={{ marginLeft: 10 }}>
//               <Text style={styles.orderTitle}>
//                 {order?.sale_order_number}
//               </Text>
//               <Text style={styles.waitingText}>
//                 {order?.status}
//               </Text>
//               <Text style={styles.waitingText}>
//                 {formatDate(order?.ordered_at)}
//               </Text>
//             </View>
//           </View>

//           <View style={styles.headerActions}>
//             <TouchableOpacity style={styles.statusBtn}>
//               <Text style={styles.statusText}>
//                 {order?.status} ▾
//               </Text>
//             </TouchableOpacity>

//             <TouchableOpacity style={styles.updateBtn}>
//               <MaterialCommunityIcons name="pencil" size={18} color="#fff" />
//               <Text style={styles.updateText}>Update</Text>
//             </TouchableOpacity>
//           </View>
//         </ScrollView>
//       </LinearGradient>

//       {/* MAIN SCROLL */}
//       <ScrollView
//         style={styles.scroll}
//         contentContainerStyle={{
//           padding: 16,
//           paddingBottom: 140, // ✅ prevents overlap
//         }}
//         showsVerticalScrollIndicator={false}
//       >
//         {/* MAIN CARD */}
//         <View style={styles.mainCard}>
//           <ScrollView horizontal showsHorizontalScrollIndicator={false}>
//             <View style={styles.twoColumn}>

//               {/* LEFT */}
//               <View style={styles.leftCol}>
//                 <View style={styles.row}>
//                   <Text style={styles.label}># ORDER NO.</Text>
//                   <Text style={styles.value}>{order?.sale_order_number}</Text>
//                 </View>

//                 <View style={styles.row}>
//                   <Text style={styles.label}>ORDER DATE</Text>
//                   <Text style={styles.value}>
//                     {formatDate(order?.ordered_at)}
//                   </Text>
//                 </View>

//                 <View style={styles.row}>
//                   <Text style={styles.label}>STATUS</Text>
//                   <View style={styles.pendingBadge}>
//                     <Text style={styles.pendingText}>{order?.status}</Text>
//                   </View>
//                 </View>

//                 <View style={styles.row}>
//                   <Text style={styles.label}>ORGANIZATION</Text>
//                   <Text style={styles.value}>
//                     {order?.organization?.name}
//                   </Text>
//                 </View>

//                 <View style={styles.row}>
//                   <Text style={styles.label}>REQUISITION</Text>
//                   <Text style={styles.valueBlue}>
//                     {order?.merged_req_number}
//                   </Text>
//                 </View>

//                 <View style={styles.row}>
//                   <Text style={styles.label}>PAYMENT TERMS</Text>
//                   <Text style={styles.valueBlue}>
//                     {order?.payment_terms}
//                   </Text>
//                 </View>

//                 <View style={styles.row}>
//                   <Text style={styles.label}>DELIVERY DAYS</Text>
//                   <Text style={styles.value}>
//                     {order?.delivery_days} days
//                   </Text>
//                 </View>

//                 <View style={styles.row}>
//                   <Text style={styles.label}>TOTAL ORDER VALUE</Text>
//                   <Text style={styles.totalValue}>
//                     PKR {order?.total_amount?.toLocaleString()}
//                   </Text>
//                 </View>
//               </View>

//               {/* RIGHT */}
//               <View style={styles.rightCol}>
//                 <View style={styles.vendorHeader}>
//                   <View style={styles.avatar}>
//                     <Text style={styles.avatarText}>U</Text>
//                   </View>
//                   <View>
//                     <Text style={styles.vendorName}>
//                       {order?.organization?.name}
//                     </Text>
//                   </View>
//                 </View>

//                 <Text style={styles.sectionTitle}>CONTACT</Text>
//                 <Text style={styles.contact}>{order?.organization?.email}</Text>
//                 <Text style={styles.contact}>{order?.organization?.phone}</Text>

//                 <Text style={styles.sectionTitle}>ADDRESS</Text>
//                 <Text style={styles.bank}>{order?.organization?.address}</Text>
//               </View>

//             </View>
//           </ScrollView>
//         </View>

//         {/* ITEMS */}
//         <View style={styles.itemsCard}>
//           <LinearGradient
//             colors={['#06513d', '#16a34a']}
//             style={styles.itemsHeader}
//           >
//             <MaterialCommunityIcons name="package-variant" size={22} color="#fff" />
//             <Text style={styles.itemsTitle}>
//               Order Items ({order?.items?.length})
//             </Text>
//           </LinearGradient>

//           <ScrollView horizontal showsHorizontalScrollIndicator={false}>
//             <View>
//               <View style={styles.tableHeader}>
//                 <Text style={[styles.col, { width: 40 }]}>#</Text>
//                 <Text style={[styles.col, { width: 80 }]}>ITEM</Text>
//                 <Text style={[styles.col, { width: 120 }]}>UNIT</Text>
//                 <Text style={[styles.col, { width: 100 }]}>ORDERED</Text>
//                 <Text style={[styles.col, { width: 100 }]}>PENDING</Text>
//                 <Text style={[styles.col, { width: 100 }]}>PRICE</Text>
//                 <Text style={[styles.col, { width: 100 }]}>TOTAL</Text>
//                 <Text style={[styles.col, { width: 80 }]}>STATUS</Text>
//               </View>

//               {order?.items?.map((item, index) => (
//                 <View key={item.id} style={styles.tableRow}>
//                   <Text style={[styles.cell, { width: 40 }]}>{index + 1}</Text>
//                   <Text style={[styles.cell, { width: 80 }]}>{item.item_name}</Text>
//                   <Text style={[styles.cell, { width: 120 }]}>{item.unit}</Text>
//                   <Text style={[styles.cell, { width: 100 }]}>{item.ordered_qty}</Text>
//                   <Text style={[styles.cell, { width: 100 }]}>{item.remaining_qty}</Text>
//                   <Text style={[styles.cell, { width: 100 }]}>{item.unit_price}</Text>
//                   <Text style={[styles.cell, { width: 100 }]}>{item.total_price}</Text>

//                   <View style={[styles.statusPill, { width: 80 }]}>
//                     <Text style={styles.statusPillText}>
//                       {item.ship_status}
//                     </Text>
//                   </View>
//                 </View>
//               ))}
//             </View>
//           </ScrollView>
//         </View>
//       </ScrollView>

//       {/* TOTAL */}
//       <View style={styles.totalBar}>
//         <Text style={styles.totalLabel}>Total Order Value:</Text>
//         <Text style={styles.totalAmount}>
//           PKR {order?.total_amount?.toLocaleString()}
//         </Text>
//       </View>

//       {/* BOTTOM */}
//       <View style={[styles.bottomBar, { paddingBottom: insets.bottom || 10 }]}>
//         <TouchableOpacity style={styles.cancelBottom}>
//           <Text style={styles.cancelText}>
//             {order?.status} ▾
//           </Text>
//         </TouchableOpacity>

//         <TouchableOpacity style={styles.submitBottom}>
//           <Text style={styles.submitText}>Update</Text>
//         </TouchableOpacity>
//       </View>

//     </View>
//   );
// };

// export default OrderDetail;

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: '#0f172a' },
//   header: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//   },
//   backBtn: { marginRight: 12,padding:15 },
//   headerCenter: { flex: 1, flexDirection: 'row', alignItems: 'center' },
//   orderTitle: { color: '#fff', fontSize: 20, fontWeight: '700' },
//   waitingText: { color: '#fed7aa', fontSize: 13 },
//   headerActions: { flexDirection: 'row', alignItems: 'center', gap: 8 ,marginLeft:10},
//   statusBtn: { backgroundColor: '#f59e0b', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
//   statusText: { color: '#fff', fontWeight: '700' },
//   updateBtn: { backgroundColor: '#16a34a', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, gap: 4 },
//   updateText: { color: '#fff', fontWeight: '600' },
//   backActionBtn: { backgroundColor: '#334155', padding: 8, borderRadius: 8 },

//   scroll: { flex: 1 },
//   mainCard: { backgroundColor: '#1e293b', borderRadius: 12, padding: 16, marginBottom: 16 },
//   twoColumn: { flexDirection: 'row', justifyContent: 'space-between',gap:30 },
//   leftCol: { flex: 1 },
//   rightCol: { width: 160 },
//   row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
//   label: { color: '#94a3b8', fontSize: 13 },
//   value: { color: '#e2e8f0', fontSize: 14, fontWeight: '600' },
//   valueBlue: { color: '#93c5fd', fontSize: 14, fontWeight: '600' },
//   totalValue: { color: '#fbbf24', fontSize: 17, fontWeight: '700' },

//   pendingBadge: { backgroundColor: '#fef08c', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12 },
//   pendingText: { color: '#854d0e', fontWeight: '700', fontSize: 13 },

//   vendorHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
//   avatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#22d3ee', justifyContent: 'center', alignItems: 'center' },
//   avatarText: { fontSize: 22, fontWeight: 'bold', color: '#0f172a' },
//   vendorName: { fontSize: 16, fontWeight: '700', color: '#f1f5f9' },
//   vendorId: { fontSize: 12, color: '#94a3b8' },
//   active: { color: '#86efac', fontWeight: '700' },

//   sectionTitle: { color: '#67e8f9', fontSize: 13, marginTop: 12, marginBottom: 4 },
//   contact: { color: '#e2e8f0', fontSize: 13, marginBottom: 4 },
//   bank: { color: '#e2e8f0', fontSize: 13 },

//   itemsCard: { backgroundColor: '#1e293b', borderRadius: 12, overflow: 'hidden' },
//   itemsHeader: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 8 },
//   itemsTitle: { color: '#fff', fontSize: 16, fontWeight: '700' },

//   tableHeader: { flexDirection: 'row', backgroundColor: '#0f172a', padding: 10 },
//   col: { color: '#94a3b8', fontSize: 12, fontWeight: '600' },

//   tableRow: { flexDirection: 'row', padding: 12, borderBottomWidth: 1, borderBottomColor: '#334155', alignItems: 'center' },
//   cell: { color: '#f1f5f9', fontSize: 13 },

//   statusPill: { backgroundColor: '#fef08c30', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12, borderWidth: 1, borderColor: '#eab308' },
//   statusPillText: { color: '#eab308', fontWeight: '600', fontSize: 12 },

//   totalBar: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#0f172a', padding: 16 },
//   totalLabel: { color: '#e2e8f0', fontSize: 15, fontWeight: '700' },
//   totalAmount: { color: '#fbbf24', fontSize: 17, fontWeight: '700' },

//   bottomBar: { flexDirection: 'row', padding: 12, gap: 12, backgroundColor: '#1e293b' },
//   cancelBottom: { flex: 1, backgroundColor: '#eab308', padding: 14, borderRadius: 8, alignItems: 'center' },
//   cancelText: { color: '#e2e8f0', fontWeight: '700' },
//   submitBottom: { flex: 1, backgroundColor: '#16a34a', padding: 14, borderRadius: 8, alignItems: 'center' },
//   submitText: { color: '#fff', fontWeight: '700' },
// });


// import React, { useEffect, useState } from 'react';
// import {
//   ScrollView,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   View,
//   ActivityIndicator,
// } from 'react-native';
// import { useSafeAreaInsets } from 'react-native-safe-area-context';
// import LinearGradient from 'react-native-linear-gradient';
// import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
// import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
// import axios from 'axios';
// import AsyncStorage from '@react-native-async-storage/async-storage';

// const OrderDetail = ({ navigation }) => {
//   const insets = useSafeAreaInsets();

//   const [loading, setLoading] = useState(true);
//   const [order, setOrder] = useState(null);

//   useEffect(() => {
//     getOrderDetail();
//   }, []);

//   const getOrderDetail = async () => {
//     const token = await AsyncStorage.getItem('authToken');
//     try {
//       const res = await axios.get(
//         'https://procurement.itwork.center/api/vendor/orders/10',
//         {
//           headers: {
//             Authorization: `Bearer ${token}`,
//           },
//         }
//       );
//       setOrder(res?.data?.data?.order);
//     } catch (error) {
//       console.log('ERROR:', error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const formatDate = (iso) => {
//     if (!iso) return '—';
//     const d = new Date(iso);
//     return d.toLocaleDateString('en-GB', {
//       day: '2-digit',
//       month: 'short',
//       year: 'numeric',
//     });
//   };

//   if (loading) {
//     return (
//       <View style={styles.center}>
//         <ActivityIndicator size="large" color="#22c55e" />
//       </View>
//     );
//   }

//   if (!order) {
//     return (
//       <View style={styles.center}>
//         <Text style={{ color: 'white', fontSize: 18 }}>No order data</Text>
//       </View>
//     );
//   }

//   return (
//     <View style={[styles.container, { paddingTop: insets.top }]}>

//       {/* HEADER - orange gradient */}
//       <LinearGradient
//         colors={['#c2410c', '#f59e0b']}
//         style={styles.headerGradient}
//       >
//         <View style={styles.headerRow}>
//           <TouchableOpacity onPress={() => navigation.goBack()}>
//             <MaterialIcons name="arrow-back" size={26} color="white" />
//           </TouchableOpacity>

//           <View style={{ flex: 1, marginLeft: 16 }}>
//             <Text style={styles.saleTitle}>{order.sale_order_number}</Text>
//             <Text style={styles.waitingMessage}>
//               Waiting for vendor to accept • {formatDate(order.ordered_at)}, 08:35 AM
//             </Text>
//           </View>

//           <View style={styles.headerRightActions}>
//             <TouchableOpacity style={styles.statusDropdown}>
//               <Text style={styles.statusText}>Pending ▾</Text>
//             </TouchableOpacity>

//             <TouchableOpacity style={styles.updateButton}>
//               <Text style={styles.updateText}>Update</Text>
//             </TouchableOpacity>

//             <TouchableOpacity onPress={() => navigation.goBack()}>
//               <MaterialIcons name="close" size={24} color="white" />
//             </TouchableOpacity>
//           </View>
//         </View>
//       </LinearGradient>

//       <ScrollView style={styles.scrollView} contentContainerStyle={{ padding: 16 }}>

//         {/* Main content - two columns */}
//         <View style={styles.mainContentCard}>
//           <View style={styles.twoColumns}>

//             {/* LEFT COLUMN */}
//             <View style={styles.leftColumn}>
//               <View style={styles.fieldRow}>
//                 <Text style={styles.fieldLabel}># ORDER NO.</Text>
//                 <Text style={styles.fieldValue}>{order.sale_order_number}</Text>
//               </View>

//               <View style={styles.fieldRow}>
//                 <Text style={styles.fieldLabel}>ORDER DATE</Text>
//                 <Text style={styles.fieldValue}>{formatDate(order.ordered_at)}</Text>
//               </View>

//               <View style={styles.fieldRow}>
//                 <Text style={styles.fieldLabel}>STATUS</Text>
//                 <View style={styles.pendingBadge}>
//                   <Text style={styles.pendingBadgeText}>Pending</Text>
//                 </View>
//               </View>

//               <View style={styles.fieldRow}>
//                 <Text style={styles.fieldLabel}>ORGANIZATION</Text>
//                 <Text style={styles.fieldValue}>{order.organization?.name}</Text>
//               </View>

//               <View style={styles.fieldRow}>
//                 <Text style={styles.fieldLabel}>REQUISITION</Text>
//                 <Text style={styles.linkText}>{order.merged_req_number}</Text>
//               </View>

//               <View style={styles.fieldRow}>
//                 <Text style={styles.fieldLabel}>PAYMENT TERMS</Text>
//                 <Text style={styles.linkText}>{order.payment_terms}</Text>
//               </View>

//               <View style={styles.fieldRow}>
//                 <Text style={styles.fieldLabel}>DELIVERY DAYS</Text>
//                 <Text style={styles.fieldValue}>{order.delivery_days} days</Text>
//               </View>

//               <View style={styles.fieldRow}>
//                 <Text style={styles.fieldLabel}>TOTAL ORDER VALUE</Text>
//                 <Text style={styles.totalBig}>PKR {Number(order.total_amount).toLocaleString()}</Text>
//               </View>
//             </View>

//             {/* RIGHT COLUMN - vendor + contact + bank */}
//             <View style={styles.rightColumn}>
//               <View style={styles.vendorBlock}>
//                 <View style={styles.avatarCircle}>
//                   <Text style={styles.avatarLetter}>U</Text>
//                 </View>
//                 <View style={{ marginLeft: 12 }}>
//                   <Text style={styles.vendorName}>user 1</Text>
//                   <Text style={styles.vendorCode}>
//                     VEND-00002 <Text style={styles.activeTag}>Active</Text>
//                   </Text>
//                 </View>
//               </View>

//               <Text style={styles.sectionHeader}>CONTACT</Text>
//               <Text style={styles.contactLine}>user1@gmail.com</Text>
//               <Text style={styles.contactLine}>+1 (666) 588-8947</Text>
//               <Text style={styles.contactLine}>+1 (656) 705-9268</Text>
//               <Text style={styles.contactLine}>4321412423243</Text>
//               <Text style={styles.contactLine}>
//                 Excepteur ipsum enim, Vel proident quas s, Molestiae ut nobis q
//               </Text>

//               <Text style={styles.sectionHeader}>BANK DETAILS</Text>
//               <Text style={styles.bankLine}>Sandra Guthrie</Text>
//               <Text style={styles.bankLine}>Corporis id tempora</Text>
//               <Text style={styles.bankLine}>817</Text>
//               <Text style={styles.bankLine}>Adipisicing voluptate</Text>
//             </View>
//           </View>
//         </View>

//         {/* Order Items Table */}
//         <View style={styles.itemsContainer}>
//           <LinearGradient
//             colors={['#06513d', '#16a34a']}
//             style={styles.itemsHeaderGradient}
//           >
//             <MaterialCommunityIcons name="package-variant-closed" size={22} color="white" />
//             <Text style={styles.itemsTitle}>Order Items ({order.items?.length || 0})</Text>
//           </LinearGradient>

//           <ScrollView horizontal showsHorizontalScrollIndicator={false}>
//             <View>
//               {/* Table Header */}
//               <View style={styles.tableHeader}>
//                 <Text style={[styles.th, { width: 40 }]}>#</Text>
//                 <Text style={[styles.th, { width: 140 }]}>ITEM</Text>
//                 <Text style={[styles.th, { width: 100 }]}>UNIT</Text>
//                 <Text style={[styles.th, { width: 90 }]}>ORDERED</Text>
//                 <Text style={[styles.th, { width: 90 }]}>SHIPPED</Text>
//                 <Text style={[styles.th, { width: 90 }]}>RECEIVED</Text>
//                 <Text style={[styles.th, { width: 90 }]}>PENDING</Text>
//                 <Text style={[styles.th, { width: 100 }]}>PRICE (PKR)</Text>
//                 <Text style={[styles.th, { width: 110 }]}>TOTAL (PKR)</Text>
//                 <Text style={[styles.th, { width: 90 }]}>STATUS</Text>
//               </View>

//               {/* Rows */}
//               {order.items?.map((item, index) => (
//                 <View key={item.id} style={styles.tableRow}>
//                   <Text style={[styles.td, { width: 40 }]}>{index + 1}</Text>
//                   <Text style={[styles.td, { width: 140 }]}>{item.item_name}</Text>
//                   <Text style={[styles.td, { width: 100 }]}>{item.unit}</Text>
//                   <Text style={[styles.td, { width: 90 }]}>{item.ordered_qty?.toFixed(2)}</Text>
//                   <Text style={[styles.td, { width: 90 }]}>—</Text>
//                   <Text style={[styles.td, { width: 90 }]}>—</Text>
//                   <Text style={[styles.td, { width: 90 }]}>{item.remaining_qty?.toFixed(2)}</Text>
//                   <Text style={[styles.td, { width: 100 }]}>{item.unit_price}</Text>
//                   <Text style={[styles.tdBold, { width: 110 }]}>
//                     {Number(item.total_price).toLocaleString()}
//                   </Text>
//                   <View style={styles.statusCell}>
//                     <View style={styles.pendingPill}>
//                       <Text style={styles.pendingPillText}>Pending</Text>
//                     </View>
//                   </View>
//                 </View>
//               ))}
//             </View>
//           </ScrollView>

//           <View style={styles.tableFooter}>
//             <Text style={styles.footerLabel}>Total Order Value:</Text>
//             <Text style={styles.footerTotal}>
//               PKR {Number(order.total_amount).toLocaleString()}.00
//             </Text>
//           </View>
//         </View>
//       </ScrollView>
//     </View>
//   );
// };

// export default OrderDetail;

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: '#0f172a' },
//   center: { flex: 1, justifyContent: 'center', alignItems: 'center' },

//   headerGradient: {
//     paddingHorizontal: 16,
//     paddingVertical: 14,
//   },
//   headerRow: {
//     flexDirection: 'row',
//     alignItems: 'center',
//   },
//   saleTitle: {
//     color: 'white',
//     fontSize: 22,
//     fontWeight: '700',
//   },
//   waitingMessage: {
//     color: '#fed7aa',
//     fontSize: 13,
//     marginTop: 3,
//   },
//   headerRightActions: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 10,
//   },
//   statusDropdown: {
//     backgroundColor: '#f59e0b',
//     paddingHorizontal: 14,
//     paddingVertical: 6,
//     borderRadius: 20,
//   },
//   statusText: {
//     color: 'white',
//     fontWeight: '700',
//     fontSize: 14,
//   },
//   updateButton: {
//     backgroundColor: '#16a34a',
//     paddingHorizontal: 16,
//     paddingVertical: 8,
//     borderRadius: 8,
//   },
//   updateText: {
//     color: 'white',
//     fontWeight: '600',
//   },

//   scrollView: { flex: 1 },
//   mainContentCard: {
//     backgroundColor: '#1e293b',
//     borderRadius: 12,
//     padding: 16,
//     marginBottom: 16,
//   },
//   twoColumns: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//   },
//   leftColumn: { flex: 1 },
//   rightColumn: { width: 220 },

//   fieldRow: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     marginBottom: 12,
//     alignItems: 'center',
//   },
//   fieldLabel: {
//     color: '#94a3b8',
//     fontSize: 13,
//   },
//   fieldValue: {
//     color: '#f1f5f9',
//     fontSize: 14,
//     fontWeight: '600',
//   },
//   linkText: {
//     color: '#93c5fd',
//     fontSize: 14,
//     fontWeight: '600',
//   },
//   totalBig: {
//     color: '#fbbf24',
//     fontSize: 17,
//     fontWeight: '700',
//   },
//   pendingBadge: {
//     backgroundColor: '#fef08a',
//     paddingHorizontal: 10,
//     paddingVertical: 4,
//     borderRadius: 12,
//   },
//   pendingBadgeText: {
//     color: '#854d0e',
//     fontWeight: '700',
//     fontSize: 13,
//   },

//   vendorBlock: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     marginBottom: 16,
//   },
//   avatarCircle: {
//     width: 50,
//     height: 50,
//     borderRadius: 25,
//     backgroundColor: '#22d3ee',
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   avatarLetter: {
//     fontSize: 24,
//     fontWeight: 'bold',
//     color: '#0f172a',
//   },
//   vendorName: {
//     fontSize: 16,
//     fontWeight: '700',
//     color: '#f1f5f9',
//   },
//   vendorCode: {
//     fontSize: 13,
//     color: '#94a3b8',
//   },
//   activeTag: {
//     color: '#86efac',
//     fontWeight: '700',
//   },

//   sectionHeader: {
//     color: '#67e8f9',
//     fontSize: 14,
//     fontWeight: '600',
//     marginTop: 12,
//     marginBottom: 6,
//   },
//   contactLine: {
//     color: '#e2e8f0',
//     fontSize: 13,
//     marginBottom: 4,
//   },
//   bankLine: {
//     color: '#e2e8f0',
//     fontSize: 13,
//     marginBottom: 4,
//   },

//   itemsContainer: {
//     backgroundColor: '#1e293b',
//     borderRadius: 12,
//     overflow: 'hidden',
//   },
//   itemsHeaderGradient: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     padding: 14,
//     gap: 10,
//   },
//   itemsTitle: {
//     color: 'white',
//     fontSize: 16,
//     fontWeight: '700',
//   },

//   tableHeader: {
//     flexDirection: 'row',
//     backgroundColor: '#0f172a',
//     paddingVertical: 10,
//     paddingHorizontal: 8,
//   },
//   th: {
//     color: '#94a3b8',
//     fontSize: 12,
//     fontWeight: '600',
//     textAlign: 'center',
//   },

//   tableRow: {
//     flexDirection: 'row',
//     paddingVertical: 12,
//     paddingHorizontal: 8,
//     borderBottomWidth: 1,
//     borderBottomColor: '#334155',
//     alignItems: 'center',
//   },
//   td: {
//     color: '#e2e8f0',
//     fontSize: 13,
//     textAlign: 'center',
//   },
//   tdBold: {
//     color: '#fbbf24',
//     fontSize: 13,
//     fontWeight: '700',
//     textAlign: 'center',
//   },

//   statusCell: {
//     width: 90,
//     alignItems: 'center',
//   },
//   pendingPill: {
//     backgroundColor: '#fef08a30',
//     paddingHorizontal: 10,
//     paddingVertical: 4,
//     borderRadius: 12,
//     borderWidth: 1,
//     borderColor: '#eab308',
//   },
//   pendingPillText: {
//     color: '#eab308',
//     fontSize: 12,
//     fontWeight: '600',
//   },

//   tableFooter: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     padding: 16,
//     backgroundColor: '#0f172a',
//   },
//   footerLabel: {
//     color: '#e2e8f0',
//     fontSize: 15,
//     fontWeight: '700',
//   },
//   footerTotal: {
//     color: '#fbbf24',
//     fontSize: 17,
//     fontWeight: '700',
//   },
// });