// import React, { useCallback, useState } from 'react';
// import { ActivityIndicator, Dimensions, ScrollView, StyleSheet, Text, TouchableOpacity, TouchableWithoutFeedback,
//   View } from 'react-native';
// import { useSafeAreaInsets } from 'react-native-safe-area-context';
// import { useColorScheme } from 'react-native';
// import { lightTheme, darkTheme } from '../theme/theme';

// import Entypo from 'react-native-vector-icons/Entypo';
// import FontAwesome6 from 'react-native-vector-icons/FontAwesome6';
// import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
// import LinearGradient from 'react-native-linear-gradient';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import axios from 'axios';
// import { useFocusEffect } from '@react-navigation/native';
// import { PieChart } from 'react-native-chart-kit';
// import Svg, { Rect, Line, Circle, Defs, LinearGradient as SvgLinearGradient, Stop } from 'react-native-svg';

// const { width: SCREEN_WIDTH } = Dimensions.get('window');
 

// const CARD_H_PADDING = 16;
// const Y_LEFT_WIDTH = 28;
// const Y_RIGHT_WIDTH = 66;
// const CHART_HEIGHT = 200;
// const CHART_WIDTH = SCREEN_WIDTH - 32 - CARD_H_PADDING * 2 - Y_LEFT_WIDTH - Y_RIGHT_WIDTH;

// const COUNT_STEPS = [8, 7, 6, 5, 4, 3, 2, 1, 0];
// const DOT_HIT_RADIUS = 30;  

// const MonthlyOrdersCard = ({ monthlyOrders = [] }) => {
//   const [selectedDot, setSelectedDot] = useState(null);

//   const data =
//     monthlyOrders.length > 0
//       ? monthlyOrders
//       : [
//           { label: 'Feb 2026', total: 8, value: 741157 },
//           { label: 'Mar 2026', total: 3, value: 96760 },
//         ];

//   const maxValue = Math.max(...data.map(d => d.value), 1);
//   const valueAxisMax = Math.ceil(maxValue / 100000) * 100000;
//   const valueSteps = Array.from({ length: 9 }, (_, i) =>
//     Math.round((valueAxisMax / 8) * (8 - i))
//   );

//   const colCount = data.length;
//   const COL_WIDTH = CHART_WIDTH / colCount;
//   const BAR_WIDTH = Math.min(COL_WIDTH * 0.55, 72);

//   const getBarX    = index => index * COL_WIDTH + (COL_WIDTH - BAR_WIDTH) / 2;
//   const getBarHeight = count => (count / 8) * CHART_HEIGHT;
//   const getBarY    = count => CHART_HEIGHT - getBarHeight(count);
//   const getDotX    = index => getBarX(index) + BAR_WIDTH / 2;
//   const getDotY    = value => CHART_HEIGHT - (value / valueAxisMax) * CHART_HEIGHT;

   
//   const handleChartPress = (evt) => {
//     const { locationX, locationY } = evt.nativeEvent;
//     let nearest = null;
//     let nearestDist = Infinity;

//     data.forEach((item, i) => {
//       const dx = locationX - getDotX(i);
//       const dy = locationY - getDotY(item.value);
//       const dist = Math.sqrt(dx * dx + dy * dy);
//       if (dist < nearestDist) {
//         nearestDist = dist;
//         nearest = i;
//       }
//     });

//     if (nearest === null || nearestDist > DOT_HIT_RADIUS) {
//       setSelectedDot(null);
//       return;
//     }
 
//     if (selectedDot?.index === nearest) {
//       setSelectedDot(null);
//       return;
//     }

//     const item = data[nearest];
//     const dotX = getDotX(nearest);
//     const dotY = getDotY(item.value);
 
//     const TOOLTIP_W = 150;
//     const TOOLTIP_H = 64;
//     let tipLeft = dotX - TOOLTIP_W / 2;
//     if (tipLeft < 0) tipLeft = 0;
//     if (tipLeft + TOOLTIP_W > CHART_WIDTH) tipLeft = CHART_WIDTH - TOOLTIP_W;
//     const tipTop = dotY - TOOLTIP_H - 12;

//     setSelectedDot({
//       index: nearest,
//       label: item.label,
//       total: item.total,
//       value: item.value,
//       tipLeft,
//       tipTop: tipTop < 0 ? dotY + 14 : tipTop,  
//     });
//   };

//   return (
//     <View style={styles.card}>
       
//       <View style={styles.moHeader}>

//         <View style={{flexDirection:"row",justifyContent:"space-between"}}>
//           <Text style={styles.title}>Monthly Orders</Text>
//           <View style={styles.badge}>
//             <Text style={styles.badgeText}>↓ 100% vs last month</Text>
//           </View>
//         </View>
//         <Text style={styles.subtitle}>Last 6 months — orders count & value</Text>

//       </View>
 
//       <View style={styles.legendContainer}>
//         <View style={styles.legendItem}>
//           <View style={[styles.legendDot, { backgroundColor: '#4ade80' }]} />
//           <Text style={styles.legendText}>Orders Count</Text>
//         </View>
//         <View style={styles.legendItem}>
//           <View style={[styles.legendDot, { backgroundColor: '#0d9488' }]} />
//           <Text style={styles.legendText}>Order Value (PKR)</Text>
//         </View>
//       </View>
 

//       <View style={styles.moChartRow}>
        
//         <View style={[styles.moYAxis, { width: Y_LEFT_WIDTH, alignItems: 'flex-end' }]}>
//           {COUNT_STEPS.map((step, i) => (
//             <Text key={i} style={styles.moYLabel}>{step}</Text>
//           ))}
//         </View>
 
//         <TouchableWithoutFeedback onPress={handleChartPress}>
//           <View style={{ width: CHART_WIDTH, height: CHART_HEIGHT }}>
//             <Svg width={CHART_WIDTH} height={CHART_HEIGHT}>
//               <Defs>
//                 {data.map((_, i) => (
//                   <SvgLinearGradient key={i} id={`barGrad${i}`} x1="0" y1="0" x2="0" y2="1">
//                     <Stop offset="0" stopColor="#4ade80" stopOpacity="1" />
//                     <Stop offset="1" stopColor="#bbf7d0" stopOpacity="0.55" />
//                   </SvgLinearGradient>
//                 ))}
//               </Defs>

               
//               {COUNT_STEPS.map((_, i) => {
//                 const y = (i / (COUNT_STEPS.length - 1)) * CHART_HEIGHT;
//                 return (
//                   <Line key={i} x1={0} y1={y} x2={CHART_WIDTH} y2={y}
//                     stroke="#e5e7eb" strokeWidth="0.6" />
//                 );
//               })}

               
//               {data.map((item, i) => (
//                 <Rect
//                   key={i}
//                   x={getBarX(i)}
//                   y={getBarY(item.total)}
//                   width={BAR_WIDTH}
//                   height={getBarHeight(item.total)}
//                   fill={`url(#barGrad${i})`}
//                   rx={4}
//                 />
//               ))}

               
//               {data.map((item, i) => {
//                 if (i === data.length - 1) return null;
//                 return (
//                   <Line
//                     key={i}
//                     x1={getDotX(i)}   y1={getDotY(item.value)}
//                     x2={getDotX(i+1)} y2={getDotY(data[i+1].value)}
//                     stroke="#0d9488" strokeWidth={2.5}
//                   />
//                 );
//               })}

               
//               {data.map((item, i) => {
//                 const isSelected = selectedDot?.index === i;
//                 return (
//                   <React.Fragment key={i}>
//                     {isSelected && (
//                       <Circle
//                         cx={getDotX(i)} cy={getDotY(item.value)}
//                         r={11} fill="#0d948820"
//                       />
//                     )}
//                     <Circle
//                       cx={getDotX(i)} cy={getDotY(item.value)}
//                       r={isSelected ? 7 : 5}
//                       fill={isSelected ? '#fff' : '#0d9488'}
//                       stroke="#0d9488"
//                       strokeWidth={isSelected ? 2.5 : 0}
//                     />
//                   </React.Fragment>
//                 );
//               })}
//             </Svg>
 

//             {selectedDot && (
//               <View style={[styles.moTooltip, { top: selectedDot.tipTop, left: selectedDot.tipLeft }]}>
//                 <Text style={styles.moTooltipTitle}>{selectedDot.label}</Text>
//                 <View style={styles.moTooltipRow}>
//                   <View style={[styles.moTooltipDot, { backgroundColor: '#4ade80' }]} />
//                   <Text style={styles.moTooltipText}>Orders: <Text style={styles.moTooltipBold}>{selectedDot.total}</Text></Text>
//                 </View>
//                 <View style={styles.moTooltipRow}>
//                   <View style={[styles.moTooltipDot, { backgroundColor: '#0d9488' }]} />
//                   <Text style={styles.moTooltipText}>Value: <Text style={styles.moTooltipBold}>PKR {selectedDot.value.toLocaleString()}</Text></Text>
//                 </View>
//               </View>
//             )}
//           </View>
//         </TouchableWithoutFeedback>

       
//         <View style={[styles.moYAxis, { width: Y_RIGHT_WIDTH, alignItems: 'flex-start', paddingLeft: 6 }]}>
//           {valueSteps.map((step, i) => (
//             <Text key={i} style={styles.moYLabelRight}>
//               PKR {step === 0 ? '0k' : `${Math.round(step / 1000)}k`}
//             </Text>
//           ))}
//         </View>
//       </View>

//       {/* X-axis labels */}
//       <View style={styles.moXRow}>
//         <View style={{ width: Y_LEFT_WIDTH }} />
//         <View style={{ width: CHART_WIDTH, flexDirection: 'row' }}>
//           {data.map((item, i) => (
//             <Text key={i} style={[styles.moXLabel, { width: COL_WIDTH }]}>
//               {item.label}
//             </Text>
//           ))}
//         </View>
//         <View style={{ width: Y_RIGHT_WIDTH }} />
//       </View>
//     </View>
//   );
// };
 

// const DashBoard = () => {
//   const insets = useSafeAreaInsets();
//   const colorScheme = useColorScheme();
//   const theme = colorScheme === 'light' ? lightTheme : darkTheme;

//   const [loading, setLoading] = useState(false);
//   const [dashBoard, setDashBoard] = useState({});
//   const [selectedSlice, setSelectedSlice] = useState(null);

//   useFocusEffect(
//     useCallback(() => {
//       getDashBoard();
//     }, [])
//   );

//   const getDashBoard = async () => {
//     try {
//       setLoading(true);
//       const token = await AsyncStorage.getItem('authToken');
//       const response = await axios.get('https://procurement.itwork.center/api/admin/dashboard', {
//         headers: { Authorization: `Bearer ${token}` },
//       });
//       setDashBoard(response.data.data);
//     } catch (error) {
//       console.log(error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const stats = dashBoard.stats || {};
//   const recentOrders = dashBoard.recent_orders || [];
//   const topVendors = dashBoard.top_vendors || [];
//   const recentShipments = dashBoard.recent_shipments || [];
//   const orderStatus = dashBoard.orders_by_status || {};
//   const monthlyOrders = dashBoard.monthly_orders || [];

//   const rawData = [
//     { name: 'Completed',         population: orderStatus.completed         || 0, color: '#2E7D32' },
//     { name: 'Partially shipped', population: orderStatus.partially_shipped  || 0, color: '#ea580c' },
//     { name: 'Pending',           population: orderStatus.pending            || 0, color: '#f59e0b' },
//     { name: 'Shipped',           population: orderStatus.shipped            || 0, color: '#27ddce' },
//   ];

//   const total = rawData.reduce((sum, item) => sum + item.population, 0);

//   const data = rawData.map(item => ({
//     ...item,
//     legendFontColor: '#848586',
//     legendFontSize: 14,
//   }));

//   const handleChartPress = (evt) => {
//     if (total === 0) return;
//     const { locationX, locationY } = evt.nativeEvent;
//     const centerX = 200;
//     const centerY = 200;

//     let angle = Math.atan2(locationY - centerY, locationX - centerX) * (180 / Math.PI);
//     if (angle < 0) angle += 360;
//     angle = (angle + 90) % 360;

//     let currentAngle = 0;
//     let selectedIndex = -1;

//     for (let i = 0; i < rawData.length; i++) {
//       const sliceAngle = (rawData[i].population / total) * 360;
//       if (angle >= currentAngle && angle < currentAngle + sliceAngle) {
//         selectedIndex = i;
//         break;
//       }
//       currentAngle += (rawData[i].population / total) * 360;
//     }

//     if (selectedIndex === -1) return;

//     const dataPoint = rawData[selectedIndex];
//     const percentage = ((dataPoint.population / total) * 100).toFixed(1);

//     let cumAngle = 0;
//     for (let i = 0; i < selectedIndex; i++) {
//       cumAngle += (rawData[i].population / total) * 360;
//     }
//     const midAngle = cumAngle + (dataPoint.population / total * 360) / 2;
//     const rad = ((midAngle - 90) * Math.PI) / 180;
//     const distance = 115;

//     setSelectedSlice({
//       name: dataPoint.name,
//       orders: dataPoint.population,
//       percentage,
//       color: dataPoint.color,
//       tooltipStyle: {
//         top: centerY + distance * Math.sin(rad) - 50,
//         left: centerX + distance * Math.cos(rad) - 80,
//       },
//     });
//   };

//   const getStatusStyle = (status) => {
//     if (status === 'completed')        return { backgroundColor: '#d1fae5', color: '#10b981', text: 'Completed' };
//     if (status === 'partially_shipped') return { backgroundColor: '#fed7aa', color: '#f59e0b', text: 'Partially shipped' };
//     if (status === 'pending')          return { backgroundColor: '#fef3c7', color: '#d97706', text: 'Pending' };
//     return { backgroundColor: '#e5e7eb', color: '#6b7280', text: status };
//   };

//   const formatDate = (dateString) => {
//     if (!dateString) return '—';
//     return new Date(dateString).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
//   };

//   const getShipmentTypeStyle = (type) => {
//     if (type?.toLowerCase() === 'complete') return { backgroundColor: '#d1fae5', color: '#10b981', text: 'Complete' };
//     if (type?.toLowerCase() === 'partial')  return { backgroundColor: '#fef3c7', color: '#d97706', text: 'Partial' };
//     return { backgroundColor: '#e5e7eb', color: '#6b7280', text: type || 'N/A' };
//   };

//   const getReceivingStatusStyle = (status) => {
//     if (status?.toLowerCase() === 'fully_received') return { backgroundColor: '#d1fae5', color: '#10b981', text: 'Fully received' };
//     if (status?.toLowerCase() === 'pending')        return { backgroundColor: '#e0f2fe', color: '#0369a1', text: 'Pending' };
//     return { backgroundColor: '#f3f4f6', color: '#6b7280', text: status || 'N/A' };
//   };

//   if (loading) {
//     return (
//       <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.background }}>
//         <ActivityIndicator size="large" color={theme.header} />
//       </View>
//     );
//   }

//   if (dashBoard.length === 0) {
//     return (
//       <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.background }}>
//         <TouchableOpacity style={{ justifyContent: 'center', backgroundColor: '#1e90ff', padding: 10 }} onPress={getDashBoard}>
//           <Text style={{ fontSize: 18, fontWeight: '500', textAlign: 'center' }}>Reload</Text>
//         </TouchableOpacity>
//       </View>
//     );
//   }

//   return (
//     <View style={{ flex: 1, paddingTop: insets.top, backgroundColor: theme.background }}>
//       <ScrollView style={{ flexGrow: 1 }}>
//         <View style={{ flex: 1, padding: 10 }}>
//           <Text style={{ fontSize: 20, fontWeight: '600', color: theme.header }}>DashBoard</Text>
 
//           <View style={styles.topRow}>
//             <View style={styles.topbBox}>
//               <View style={styles.topBoxInner}>
//                 <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
//                   <LinearGradient colors={['#145d30', '#159946']} start={{ x: 0, y: 1 }} end={{ x: 1, y: 0 }} style={styles.iconBox}>
//                     <Entypo name="shop" color="#fff" size={25} />
//                   </LinearGradient>
//                   <View style={{ flex: 1 }}>
//                     <Text style={styles.text}>TOTAL VENDORS</Text>
//                     <Text style={styles.topboxdata}>{stats?.total_vendors || 'N/A'}</Text>
//                   </View>
//                 </View>
//               </View>
//               <View style={styles.badgeRow}>
//                 <View style={[styles.bagde, { backgroundColor: '#dbfbe6' }]}>
//                   <Text style={{ color: '#20924c', fontSize: 12 }}>{stats?.active_vendors || 'N/A'} Active</Text>
//                 </View>
//                 <View style={[styles.bagde, { backgroundColor: '#f1f5f9' }]}>
//                   <Text style={{ color: '#64778a', fontSize: 12 }}>{stats?.inactive_vendors || 'N/A'} Inactive</Text>
//                 </View>
//               </View>
//             </View>

//             <View style={styles.topbBox}>
//               <View style={styles.topBoxInner}>
//                 <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
//                   <LinearGradient colors={['#214296', '#3777e5']} start={{ x: 0, y: 1 }} end={{ x: 1, y: 0 }} style={styles.iconBox}>
//                     <Entypo name="shop" color="#fff" size={25} />
//                   </LinearGradient>
//                   <View style={{ flex: 1 }}>
//                     <Text style={styles.text}>TOTAL ORDERS</Text>
//                     <Text style={styles.topboxdata}>{stats?.total_orders || 'N/A'}</Text>
//                   </View>
//                 </View>
//               </View>
//               <View style={styles.badgeRow}>
//                 <View style={[styles.bagde, { backgroundColor: '#fef9c3' }]}>
//                   <Text style={{ color: '#867f2e', fontSize: 12 }}>{stats?.pending_orders || 'N/A'} Pending</Text>
//                 </View>
//                 <View style={[styles.bagde, { backgroundColor: '#dbfbe6' }]}>
//                   <Text style={{ color: '#20924c', fontSize: 12 }}>{stats?.completed_orders || 'N/A'} Done</Text>
//                 </View>
//               </View>
//             </View>
//           </View>

//           <View style={styles.topRow}>
//             <View style={styles.topbBox}>
//               <View style={styles.topBoxInner}>
//                 <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
//                   <LinearGradient colors={['#125651', '#0e8c81']} start={{ x: 0, y: 1 }} end={{ x: 1, y: 0 }} style={styles.iconBox}>
//                     <Entypo name="shop" color="#fff" size={25} />
//                   </LinearGradient>
//                   <View style={{ flex: 1 }}>
//                     <Text style={styles.text}>TOTAL SHIPMENTS</Text>
//                     <Text style={styles.topboxdata}>{stats?.total_shipments || 'N/A'}</Text>
//                   </View>
//                 </View>
//               </View>
//               <View style={styles.badgeRow}>
//                 <View style={[styles.bagde, { backgroundColor: '#ccfbf1' }]}>
//                   <Text style={{ color: '#2d766e', fontSize: 12 }}>{stats?.received_shipments || 'N/A'} Rcvd</Text>
//                 </View>
//                 <View style={[styles.bagde, { backgroundColor: '#fef9c3' }]}>
//                   <Text style={{ color: '#867f2e', fontSize: 12 }}>{stats?.pending_shipments || 'N/A'} Pending</Text>
//                 </View>
//               </View>
//             </View>

//             <View style={styles.topbBox}>
//               <View style={styles.topBoxInner}>
//                 <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
//                   <LinearGradient colors={['#a04d0e', '#e8920b']} start={{ x: 0, y: 1 }} end={{ x: 1, y: 0 }} style={styles.iconBox}>
//                     <Entypo name="shop" color="#fff" size={25} />
//                   </LinearGradient>
//                   <View style={{ flex: 1 }}>
//                     <Text style={styles.text}>AWAITING RECEIVING</Text>
//                     <Text style={styles.topboxdata}>{stats?.awaiting_receiving || 'N/A'}</Text>
//                   </View>
//                 </View>
//               </View>
//               <View style={styles.badgeRow}>
//                 <View style={[styles.bagde, { backgroundColor: '#fff7ed' }]}>
//                   <Text style={{ color: '#c2410c' }}>Need Action</Text>
//                 </View>
//               </View>
//             </View>
//           </View>

//           <View style={styles.topRow}>
//             <View style={styles.topbBox}>
//               <View style={styles.topBoxInner}>
//                 <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
//                   <LinearGradient colors={['#145d30', '#159946']} start={{ x: 0, y: 1 }} end={{ x: 1, y: 0 }} style={styles.iconBox}>
//                     <Entypo name="credit-card" color="#fff" size={28} />
//                   </LinearGradient>
//                   <View style={{ flex: 1 }}>
//                     <Text style={styles.text}>TOTAL ORDER VALUE <Text style={{ fontSize: 10, color: 'black' }}>PKR</Text></Text>
//                     <Text style={styles.topboxdata}>{stats?.total_order_value || 'N/A'}</Text>
//                   </View>
//                 </View>
//               </View>
//               <Text style={styles.orderSubtitle}>All orders combined</Text>
//             </View>

//             <View style={styles.topbBox}>
//               <View style={styles.topBoxInner}>
//                 <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
//                   <LinearGradient colors={['#125651', '#0e8c81']} start={{ x: 0, y: 1 }} end={{ x: 1, y: 0 }} style={styles.iconBox}>
//                     <FontAwesome5 name="check-double" color="#fff" size={28} />
//                   </LinearGradient>
//                   <View style={{ flex: 1 }}>
//                     <Text style={styles.text}>COMPLETED VALUE <Text style={{ fontSize: 10, color: 'black' }}>PKR</Text></Text>
//                     <Text style={styles.topboxdata}>{stats?.completed_order_value || 'N/A'}</Text>
//                   </View>
//                 </View>
//               </View>
//               <Text style={styles.orderSubtitle}>{stats?.completed_orders || 'N/A'} completed orders</Text>
//             </View>
//           </View>

//           <View style={styles.topRow}>
//             <View style={styles.topbBox}>
//               <View style={styles.topBoxInner}>
//                 <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
//                   <LinearGradient colors={['#a04d0e', '#e8920b']} start={{ x: 0, y: 1 }} end={{ x: 1, y: 0 }} style={styles.iconBox}>
//                     <Entypo name="hour-glass" color="#fff" size={28} />
//                   </LinearGradient>
//                   <View style={{ flex: 1 }}>
//                     <Text style={styles.text}>IN-PROGRESS VALUE <Text style={{ fontSize: 10, color: 'black' }}>PKR</Text></Text>
//                     <Text style={styles.topboxdata}>{stats?.pending_order_value || 'N/A'}</Text>
//                   </View>
//                 </View>
//               </View>
//               <Text style={styles.orderSubtitle}>{stats?.pending_shipments || 'N/A'} active orders</Text>
//             </View>
//           </View>
 
//           <View style={styles.card}>
//             <Text style={styles.title}>Order Status</Text>
//             <Text style={styles.subtitle}>Breakdown by current status</Text>

//             <View style={styles.chartContainer}>
//               <TouchableWithoutFeedback onPress={handleChartPress}>
//                 <View style={{ alignSelf: 'center', alignItems: 'center', justifyContent: 'center' }}>
//                   <PieChart
//                     data={data}
//                     width={400}
//                     height={400}
//                     chartConfig={{
//                       backgroundColor: '#FFFFFF',
//                       backgroundGradientFrom: '#FFFFFF',
//                       backgroundGradientTo: '#FFFFFF',
//                       color: (opacity = 1) => `rgba(0,0,0,${opacity})`,
//                     }}
//                     accessor="population"
//                     backgroundColor="transparent"
//                     paddingLeft="100"
//                     hasLegend={false}
//                     style={{ borderRadius: 16 }}
//                   />
//                 </View>
//               </TouchableWithoutFeedback>

//               {selectedSlice && (
//                 <View style={[styles.tooltip, selectedSlice.tooltipStyle]}>
//                   <Text style={styles.tooltipTitle}>{selectedSlice.name}</Text>
//                   <View style={styles.tooltipRow}>
//                     <View style={[styles.tooltipDot, { backgroundColor: selectedSlice.color }]} />
//                     <Text style={styles.tooltipText}>{selectedSlice.orders} orders ({selectedSlice.percentage}%)</Text>
//                   </View>
//                 </View>
//               )}
//             </View>

//             <View style={styles.legend}>
//               {data.map((item, index) => (
//                 <View key={index} style={styles.legendItem}>
//                   <View style={[styles.legendDot, { backgroundColor: item.color }]} />
//                   <Text style={styles.legendText}>{item.name} <Text style={styles.bold}>{item.population}</Text></Text>
//                 </View>
//               ))}
//             </View>
//           </View>

         
//           <MonthlyOrdersCard monthlyOrders={monthlyOrders} />

           
//           <View style={styles.recentOrdersContainer}>
//             <View style={{ backgroundColor: '#f0fdf4', borderTopLeftRadius: 16, borderTopRightRadius: 16 }}>
//               <View style={styles.recentHeader}>
//                 <View style={{ flexDirection: 'row', alignItems: 'center' }}>
//                   <FontAwesome6 name="clipboard-list" size={20} color="#166534" />
//                   <Text style={styles.recentTitle}>Recent Orders</Text>
//                 </View>
//                 <TouchableOpacity>
//                   <Text style={styles.viewAll}>View All →</Text>
//                 </TouchableOpacity>
//               </View>
//               <Text style={styles.recentSubtitle}>Latest 8 purchase orders</Text>
//             </View>

//             <ScrollView horizontal>
//               <View>
//                 <View style={styles.tableHeader}>
//                   {['#', 'ORDER NO.', 'VENDOR', 'ORGANIZATION', 'STATUS', 'AMOUNT (PKR)', 'DATE'].map((h, i) => (
//                     <View key={i} style={[styles.headerCell, { width: [45, 120, 140, 160, 130, 120, 120][i] }]}>
//                       <Text style={styles.headerText}>{h}</Text>
//                     </View>
//                   ))}
//                 </View>

//                 {recentOrders.map((order, index) => {
//                   const statusInfo = getStatusStyle(order.status);
//                   return (
//                     <View key={index} style={styles.tableRow}>
//                       <View style={[styles.cell, { width: 45 }]}>
//                         <Text style={[styles.cellText, { fontWeight: '600' }]}>{index + 1}</Text>
//                       </View>
//                       <View style={[styles.cell, { width: 120 }]}>
//                         <Text style={[styles.cellText, { fontWeight: '600' }]} numberOfLines={2}>{order.sale_order_number}</Text>
//                       </View>
//                       <View style={[styles.cell, { width: 140 }]}>
//                         <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
//                           <View style={styles.vendorCircle}>
//                             <Text style={styles.vendorInitial}>{order.vendor?.charAt(0).toUpperCase() || 'U'}</Text>
//                           </View>
//                           <Text numberOfLines={2} ellipsizeMode="tail" style={[styles.cellText, { textAlign: 'left', flexShrink: 1, marginLeft: 6 }]}>{order.vendor}</Text>
//                         </View>
//                       </View>
//                       <View style={[styles.cell, { width: 160 }]}>
//                         <Text numberOfLines={3} ellipsizeMode="tail" style={[styles.cellText, { textAlign: 'left' }]}>{order.organization}</Text>
//                       </View>
//                       <View style={[styles.cell, { width: 130 }]}>
//                         <View style={[styles.statusBadge, { backgroundColor: statusInfo.backgroundColor }]}>
//                           <Text style={[styles.statusText, { color: statusInfo.color }]} numberOfLines={1}>{statusInfo.text}</Text>
//                         </View>
//                       </View>
//                       <View style={[styles.cell, { width: 120 }]}>
//                         <Text style={[styles.cellText, { fontWeight: '600', textAlign: 'right' }]}>{order.total_amount?.toLocaleString() || '0'}</Text>
//                       </View>
//                       <View style={[styles.cell, { width: 120 }]}>
//                         <Text style={[styles.cellText, { textAlign: 'center' }]}>{formatDate(order.ordered_at)}</Text>
//                       </View>
//                     </View>
//                   );
//                 })}
//               </View>
//             </ScrollView>
//           </View>

           
//           <View style={styles.topVendorsContainer}>
//             <View style={{ backgroundColor: '#f0fdf4', borderTopLeftRadius: 16, borderTopRightRadius: 16 }}>
//               <View style={styles.topVendorsHeader}>
//                 <View style={{ flexDirection: 'row', alignItems: 'center' }}>
//                   <Entypo name="trophy" size={20} color="#10b981" />
//                   <Text style={styles.topVendorsTitle}>Top Vendors</Text>
//                 </View>
//                 <TouchableOpacity>
//                   <Text style={styles.viewAll}>View All →</Text>
//                 </TouchableOpacity>
//               </View>
//               <Text style={styles.topVendorsSubtitle}>By order count</Text>
//             </View>

//             {topVendors.slice(0, 5).map((vendor, index) => (
//               <View key={index} style={styles.vendorRow}>
//                 <View style={styles.rankContainer}>
//                   <Text style={styles.rankText}>{index + 1}</Text>
//                 </View>
//                 <View style={styles.vendorInfo}>
//                   <View style={styles.vendorCircle}>
//                     <Text style={styles.vendorInitial}>{vendor.name ? vendor.name.charAt(0).toUpperCase() : 'U'}</Text>
//                   </View>
//                   <View style={{ flex: 1 }}>
//                     <Text style={styles.vendorName}>{vendor.name || 'Unknown'}</Text>
//                     <Text style={styles.vendorCode}>{vendor.vendor_code || 'N/A'}</Text>
//                   </View>
//                 </View>
//                 <View style={styles.orderCountContainer}>
//                   <Text style={styles.orderCount}>{vendor.total_orders || 0}</Text>
//                   <Text style={styles.orderLabel}>orders</Text>
//                 </View>
//               </View>
//             ))}
//           </View>
 
//           <View style={styles.recentShipmentsContainer}>
//             <View style={{ backgroundColor: '#f0fdf4', borderTopLeftRadius: 16, borderTopRightRadius: 16 }}>
//               <View style={styles.recentShipmentsHeader}>
//                 <View style={{ flexDirection: 'row', alignItems: 'center' }}>
//                   <FontAwesome6 name="truck-fast" size={20} color="#166534" />
//                   <Text style={styles.recentShipmentsTitle}>Recent Shipments</Text>
//                 </View>
//                 <TouchableOpacity>
//                   <Text style={styles.viewAll}>View All →</Text>
//                 </TouchableOpacity>
//               </View>
//               <Text style={styles.recentShipmentsSubtitle}>Latest receiving activity</Text>
//             </View>

//             <ScrollView horizontal>
//               <View>
//                 <View style={styles.shipmentTableHeader}>
//                   {['#', 'SHIPMENT NO.', 'ORDER NO.', 'VENDOR', 'TYPE', 'RECV. STATUS', 'SHIPMENT DATE', 'RECEIVED AT'].map((h, i) => (
//                     <View key={i} style={[styles.shipmentHeaderCell, { width: [45, 110, 110, 130, 90, 110, 110, 110][i] }]}>
//                       <Text style={styles.headerText}>{h}</Text>
//                     </View>
//                   ))}
//                 </View>

//                 {recentShipments.map((shipment, index) => {
//                   const typeStyle = getShipmentTypeStyle(shipment.shipment_type);
//                   const recvStyle = getReceivingStatusStyle(shipment.receiving_status);
//                   return (
//                     <View key={index} style={styles.shipmentRow}>
//                       <View style={[styles.shipmentCell, { width: 45 }]}>
//                         <Text style={[styles.cellText, { color: '#b3bac2' }]}>{index + 1}</Text>
//                       </View>
//                       <View style={[styles.shipmentCell, { width: 110 }]}>
//                         <Text style={[styles.cellText, { color: '#b3bac2', fontWeight: 'bold' }]}>{shipment.shipment_number}</Text>
//                       </View>
//                       <View style={[styles.shipmentCell, { width: 110 }]}>
//                         <Text style={[styles.cellText, { color: '#166534', fontWeight: 'bold' }]}>{shipment.sale_order_number}</Text>
//                       </View>
//                       <View style={[styles.shipmentCell, { width: 130 }]}>
//                         <Text style={[styles.cellText, { color: '#3a3a3a' }]}>{shipment.vendor}</Text>
//                       </View>
//                       <View style={[styles.shipmentCell, { width: 90 }]}>
//                         <View style={[styles.statusBadge, { backgroundColor: typeStyle.backgroundColor }]}>
//                           <Text style={[styles.statusText, { color: typeStyle.color }]}>{typeStyle.text}</Text>
//                         </View>
//                       </View>
//                       <View style={[styles.shipmentCell, { width: 110 }]}>
//                         <View style={[styles.statusBadge, { backgroundColor: recvStyle.backgroundColor }]}>
//                           <Text style={[styles.statusText, { color: recvStyle.color }]}>{recvStyle.text}</Text>
//                         </View>
//                       </View>
//                       <View style={[styles.shipmentCell, { width: 110 }]}>
//                         <Text style={styles.cellText}>{formatDate(shipment.shipment_date)}</Text>
//                       </View>
//                       <View style={[styles.shipmentCell, { width: 110 }]}>
//                         <Text style={styles.cellText}>{shipment.received_at ? formatDate(shipment.received_at) : '—'}</Text>
//                       </View>
//                     </View>
//                   );
//                 })}
//               </View>
//             </ScrollView>
//           </View>

//         </View>
//       </ScrollView>
//     </View>
//   );
// };

// export default DashBoard;

// const styles = StyleSheet.create({
 
//   topRow: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: 10 },
//   topbBox: { padding: 12, backgroundColor: '#fff', elevation: 5, borderRadius: 12, height: 118, width: '49%', justifyContent: 'space-between' },
//   topBoxInner: { flex: 1, justifyContent: 'center' },
//   iconBox: { padding: 10, width: 50, borderRadius: 50, justifyContent: 'center', alignItems: 'center' },
//   text: { fontSize: 12, fontWeight: '600', color: '#b4b4b4' },
//   topboxdata: { fontSize: 19, fontWeight: 'bold', color: 'black' },
//   badgeRow: { flexDirection: 'row', justifyContent: 'space-between' },
//   bagde: { paddingVertical: 4, paddingHorizontal: 10, justifyContent: 'center', alignItems: 'center', borderRadius: 12 },
//   orderSubtitle: { fontSize: 12, color: '#9ca3af', marginTop: 4 },

 
//   card: {
//     backgroundColor: '#FFFFFF',
//     borderRadius: 20,
//     padding: CARD_H_PADDING,
//     width: '100%',
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 4 },
//     shadowOpacity: 0.1,
//     shadowRadius: 10,
//     elevation: 5,
//     marginTop: 20,
//   },
//   title: { fontSize: 18, fontWeight: '600', color: '#1F2937', marginBottom: 2 },
//   subtitle: { fontSize: 13, color: '#6B7280' },

 
//   moHeader: {justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 ,},
//   badge: { backgroundColor: '#fee2e2', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 ,marginLeft:'10%'},
//   badgeText: { color: '#ef4444', fontSize: 12, fontWeight: '600' },
//   legendContainer: { flexDirection: 'row', justifyContent: 'center', gap: 20, marginBottom: 10 },
//   legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
//   legendDot: { width: 11, height: 11, borderRadius: 6 },
//   legendText: { fontSize: 12, color: '#475569' },
//   moChartRow: { flexDirection: 'row', alignItems: 'flex-start' },
//   moYAxis: { height: CHART_HEIGHT, justifyContent: 'space-between', paddingRight: 4 },
//   moYLabel: { fontSize: 10, color: '#9ca3af' },
//   moYLabelRight: { fontSize: 9, color: '#9ca3af' },
//   moXRow: { flexDirection: 'row', marginTop: 4 },
//   moXLabel: { fontSize: 11, color: '#6b7280', textAlign: 'center' },

 
//   moTooltip: { position: 'absolute', width: 160, backgroundColor: '#1F2937', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, borderLeftWidth: 4, borderLeftColor: '#0d9488', shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.3, shadowRadius: 6, elevation: 10, zIndex: 20 },
//   moTooltipTitle: { color: '#fff', fontSize: 12, fontWeight: '700', marginBottom: 4 },
//   moTooltipRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
//   moTooltipDot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
//   moTooltipText: { color: '#d1d5db', fontSize: 11 },
//   moTooltipBold: { color: '#fff', fontWeight: '700' },

  
//   chartContainer: { alignItems: 'center', justifyContent: 'center', marginVertical: 20, position: 'relative', width: '100%' },
//   tooltip: { position: 'absolute', backgroundColor: '#1F2937', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 8, borderLeftWidth: 5, shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.3, shadowRadius: 6, elevation: 8, zIndex: 10 },
//   tooltipTitle: { color: '#FFFFFF', fontSize: 15, fontWeight: '600', marginBottom: 4 },
//   tooltipRow: { flexDirection: 'row', alignItems: 'center' },
//   tooltipDot: { width: 12, height: 12, borderRadius: 6, marginRight: 8 },
//   tooltipText: { color: '#E5E7EB', fontSize: 14 },
//   legend: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12 },
//   bold: { fontWeight: '600' },
 
//   recentOrdersContainer: { marginTop: 25, backgroundColor: '#f8fafc', borderRadius: 16, elevation: 3, paddingBottom: 12 },
//   recentHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4, paddingHorizontal: 12, paddingTop: 8 },
//   recentTitle: { fontSize: 18, fontWeight: '700', color: '#166534', marginLeft: 8 },
//   recentSubtitle: { fontSize: 13, color: '#166534', paddingHorizontal: 12, paddingVertical: 5 },
//   tableHeader: { flexDirection: 'row', backgroundColor: '#f1f5f9', paddingVertical: 12, paddingHorizontal: 12, borderTopLeftRadius: 8, borderTopRightRadius: 8, gap: 6 },
//   headerCell: { justifyContent: 'center', alignItems: 'center' },
//   headerText: { fontSize: 12, fontWeight: '700', color: '#475569', textTransform: 'uppercase', textAlign: 'center' },
//   tableRow: { flexDirection: 'row', paddingVertical: 8, paddingHorizontal: 12, borderBottomWidth: 1, borderBottomColor: '#e2e8f0', alignItems: 'center', gap: 6 },
//   cell: { justifyContent: 'center', alignItems: 'center' },
//   cellText: { fontSize: 13.5 },
//   statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, alignItems: 'center', justifyContent: 'center', minWidth: 100 },
//   statusText: { fontSize: 12, fontWeight: '600', textAlign: 'center' },
//   vendorCircle: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#10b981', justifyContent: 'center', alignItems: 'center', marginRight: 10 },
//   vendorInitial: { color: '#fff', fontSize: 15, fontWeight: '700' },
//   viewAll: { color: '#10b981', fontWeight: '600', fontSize: 14 },

//   // Top Vendors
//   topVendorsContainer: { marginTop: 15, backgroundColor: '#f8fafc', borderRadius: 16, elevation: 3, paddingBottom: 8 },
//   topVendorsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 14, paddingTop: 8 },
//   topVendorsTitle: { fontSize: 17, fontWeight: '700', color: '#166534', marginLeft: 8 },
//   topVendorsSubtitle: { fontSize: 14, color: '#166534', paddingHorizontal: 14, paddingVertical: 5 },
//   vendorRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 14, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
//   rankContainer: { width: 24, alignItems: 'center' },
//   rankText: { fontSize: 15, fontWeight: '600', color: '#64748b' },
//   vendorInfo: { flexDirection: 'row', alignItems: 'center', flex: 1, marginLeft: 8 },
//   vendorName: { fontSize: 14, fontWeight: '600', color: '#1f2937' },
//   vendorCode: { fontSize: 12, color: '#6b7280' },
//   orderCountContainer: { alignItems: 'flex-end' },
//   orderCount: { fontSize: 16, fontWeight: '700', color: '#166534' },
//   orderLabel: { fontSize: 11, color: '#94a3b8' },

//   // Recent Shipments
//   recentShipmentsContainer: { marginTop: 25, backgroundColor: '#f8fafc', borderRadius: 16, elevation: 3, paddingBottom: 12 },
//   recentShipmentsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 14, paddingTop: 8 },
//   recentShipmentsTitle: { fontSize: 17, fontWeight: '700', color: '#166534', marginLeft: 8 },
//   recentShipmentsSubtitle: { fontSize: 13, color: '#166534', paddingHorizontal: 14, paddingVertical: 5 },
//   shipmentTableHeader: { flexDirection: 'row', backgroundColor: '#f1f5f9', paddingVertical: 12, paddingHorizontal: 12, borderTopLeftRadius: 8, borderTopRightRadius: 8, gap: 6 },
//   shipmentHeaderCell: { justifyContent: 'center', alignItems: 'center' },
//   shipmentRow: { flexDirection: 'row', paddingVertical: 12, paddingHorizontal: 12, borderBottomWidth: 1, borderBottomColor: '#e2e8f0', alignItems: 'center', gap: 6 },
//   shipmentCell: { justifyContent: 'center', alignItems: 'center' },
// });import React, { useCallback, useState } from 'react';





import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, TouchableWithoutFeedback, View,useWindowDimensions, } from 'react-native';
 import React, { useCallback, useEffect, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColorScheme } from 'react-native';
import { lightTheme, darkTheme } from '../theme/theme';
import Entypo from 'react-native-vector-icons/Entypo';
import FontAwesome6 from 'react-native-vector-icons/FontAwesome6';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import LinearGradient from 'react-native-linear-gradient';
import AntDesign from 'react-native-vector-icons/AntDesign';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { useFocusEffect } from '@react-navigation/native';
import { PieChart } from 'react-native-chart-kit';
import Svg, {
  Rect,
  Line,
  Circle,
  Defs,
  LinearGradient as SvgLinearGradient,
  Stop,
} from 'react-native-svg';

import NetInfo from '@react-native-community/netinfo';
import LottieView from 'lottie-react-native';
 
const CARD_H_PADDING = 16;
const Y_LEFT_WIDTH = 28;
const Y_RIGHT_WIDTH = 66;
const DOT_HIT_RADIUS = 30;
const COUNT_STEPS = [8, 7, 6, 5, 4, 3, 2, 1, 0];
 
const MonthlyOrdersCard = ({ monthlyOrders = [] }) => {
  const [selectedDot, setSelectedDot] = useState(null);
  const { width: SCREEN_WIDTH } = useWindowDimensions();

  const CHART_WIDTH = SCREEN_WIDTH - 32 - CARD_H_PADDING * 2 - Y_LEFT_WIDTH - Y_RIGHT_WIDTH;
  const CHART_HEIGHT = 240;

  const data = monthlyOrders.length > 0
    ? monthlyOrders
    : [
        { label: 'Feb 2026', total: 8, value: 741157 },
        { label: 'Mar 2026', total: 3, value: 96760 },
      ];

  const maxValue = Math.max(...data.map(d => d.value), 1);
  const valueAxisMax = Math.ceil(maxValue / 100000) * 100000;
  const valueSteps = Array.from({ length: 9 }, (_, i) =>
    Math.round((valueAxisMax / 8) * (8 - i))
  );

  const colCount = data.length;
  const COL_WIDTH = CHART_WIDTH / colCount;
  const BAR_WIDTH = Math.min(COL_WIDTH * 0.55, 72);

  const getBarX = index => index * COL_WIDTH + (COL_WIDTH - BAR_WIDTH) / 2;
  const getBarHeight = count => (count / 8) * CHART_HEIGHT;
  const getBarY = count => CHART_HEIGHT - getBarHeight(count);
  const getDotX = index => getBarX(index) + BAR_WIDTH / 2;
  const getDotY = value => CHART_HEIGHT - (value / valueAxisMax) * CHART_HEIGHT;

  const handleChartPress = (evt) => {
    const { locationX, locationY } = evt.nativeEvent;
    let nearest = null;
    let nearestDist = Infinity;

    data.forEach((item, i) => {
      const dx = locationX - getDotX(i);
      const dy = locationY - getDotY(item.value);
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < nearestDist) {
        nearestDist = dist;
        nearest = i;
      }
    });

    if (nearest === null || nearestDist > DOT_HIT_RADIUS) {
      setSelectedDot(null);
      return;
    }

    if (selectedDot?.index === nearest) {
      setSelectedDot(null);
      return;
    }

    const item = data[nearest];
    const dotX = getDotX(nearest);
    const dotY = getDotY(item.value);

    const TOOLTIP_W = 160;
    const TOOLTIP_H = 64;
    let tipLeft = dotX - TOOLTIP_W / 2;
    if (tipLeft < 0) tipLeft = 0;
    if (tipLeft + TOOLTIP_W > CHART_WIDTH) tipLeft = CHART_WIDTH - TOOLTIP_W;
    const tipTop = dotY - TOOLTIP_H - 12;

    setSelectedDot({
      index: nearest,
      label: item.label,
      total: item.total,
      value: item.value,
      tipLeft,
      tipTop: tipTop < 0 ? dotY + 14 : tipTop,
    });
  };

  return (
    <View style={styles.card}>
      <View style={styles.moHeader}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={styles.title}>Monthly Orders</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>↓ 100% vs last month</Text>
          </View>
        </View>
        <Text style={styles.subtitle}>Last 6 months — orders count & value</Text>
      </View>

      <View style={styles.legendContainer}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#4ade80' }]} />
          <Text style={styles.legendText}>Orders Count</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#0d9488' }]} />
          <Text style={styles.legendText}>Order Value (PKR)</Text>
        </View>
      </View>

      <View style={styles.moChartRow}>
        <View style={[styles.moYAxis, { width: Y_LEFT_WIDTH, alignItems: 'flex-end' }]}>
          {COUNT_STEPS.map((step, i) => (
            <Text key={i} style={styles.moYLabel}>{step}</Text>
          ))}
        </View>

        <TouchableWithoutFeedback onPress={handleChartPress}>
          <View style={{ width: CHART_WIDTH, height: CHART_HEIGHT }}>
            <Svg width={CHART_WIDTH} height={CHART_HEIGHT}>
              <Defs>
                {data.map((_, i) => (
                  <SvgLinearGradient key={i} id={`barGrad${i}`} x1="0" y1="0" x2="0" y2="1">
                    <Stop offset="0" stopColor="#4ade80" stopOpacity="1" />
                    <Stop offset="1" stopColor="#bbf7d0" stopOpacity="0.55" />
                  </SvgLinearGradient>
                ))}
              </Defs>

              {COUNT_STEPS.map((_, i) => {
                const y = (i / (COUNT_STEPS.length - 1)) * CHART_HEIGHT;
                return (
                  <Line key={i} x1={0} y1={y} x2={CHART_WIDTH} y2={y} stroke="#e5e7eb" strokeWidth="0.6" />
                );
              })}

              {data.map((item, i) => (
                <Rect
                  key={i}
                  x={getBarX(i)}
                  y={getBarY(item.total)}
                  width={BAR_WIDTH}
                  height={getBarHeight(item.total)}
                  fill={`url(#barGrad${i})`}
                  rx={4}
                />
              ))}

              {data.map((item, i) => {
                if (i === data.length - 1) return null;
                return (
                  <Line
                    key={i}
                    x1={getDotX(i)}
                    y1={getDotY(item.value)}
                    x2={getDotX(i + 1)}
                    y2={getDotY(data[i + 1].value)}
                    stroke="#0d9488"
                    strokeWidth={2.5}
                  />
                );
              })}

              {data.map((item, i) => {
                const isSelected = selectedDot?.index === i;
                return (
                  <React.Fragment key={i}>
                    {isSelected && (
                      <Circle cx={getDotX(i)} cy={getDotY(item.value)} r={11} fill="#0d948820" />
                    )}
                    <Circle
                      cx={getDotX(i)}
                      cy={getDotY(item.value)}
                      r={isSelected ? 7 : 5}
                      fill={isSelected ? '#fff' : '#0d9488'}
                      stroke="#0d9488"
                      strokeWidth={isSelected ? 2.5 : 0}
                    />
                  </React.Fragment>
                );
              })}
            </Svg>

            {selectedDot && (
              <View style={[styles.moTooltip, { top: selectedDot.tipTop, left: selectedDot.tipLeft }]}>
                <Text style={styles.moTooltipTitle}>{selectedDot.label}</Text>
                <View style={styles.moTooltipRow}>
                  <View style={[styles.moTooltipDot, { backgroundColor: '#4ade80' }]} />
                  <Text style={styles.moTooltipText}>
                    Orders: <Text style={styles.moTooltipBold}>{selectedDot.total}</Text>
                  </Text>
                </View>
                <View style={styles.moTooltipRow}>
                  <View style={[styles.moTooltipDot, { backgroundColor: '#0d9488' }]} />
                  <Text style={styles.moTooltipText}>
                    Value: <Text style={styles.moTooltipBold}>PKR {selectedDot.value.toLocaleString()}</Text>
                  </Text>
                </View>
              </View>
            )}
          </View>
        </TouchableWithoutFeedback>

        <View style={[styles.moYAxis, { width: Y_RIGHT_WIDTH, alignItems: 'flex-start', paddingLeft: 6 }]}>
          {valueSteps.map((step, i) => (
            <Text key={i} style={styles.moYLabelRight}>
              PKR {step === 0 ? '0k' : `${Math.round(step / 1000)}k`}
            </Text>
          ))}
        </View>
      </View>

      <View style={styles.moXRow}>
        <View style={{ width: Y_LEFT_WIDTH }} />
        <View style={{ width: CHART_WIDTH, flexDirection: 'row' }}>
          {data.map((item, i) => (
            <Text key={i} style={[styles.moXLabel, { width: COL_WIDTH }]}>
              {item.label}
            </Text>
          ))}
        </View>
        <View style={{ width: Y_RIGHT_WIDTH }} />
      </View>
    </View>
  );
};
 
const DashBoard = (navigation) => {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'light' ? lightTheme : darkTheme;
  const { width: SCREEN_WIDTH } = useWindowDimensions();

  const [loading, setLoading] = useState(false);
  const [dashBoard, setDashBoard] = useState({});
  const [selectedSlice, setSelectedSlice] = useState(null);

  const [isConnected, setIsConnected] = useState(true);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsConnected(state.isConnected);
    });
    return () => unsubscribe();
  }, []);

  useFocusEffect(
    useCallback(() => {
      if(isConnected){getDashBoard();}
    }, [])
  );

  const getDashBoard = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('authToken');
      const response = await axios.get(
        'https://procurement.itwork.center/api/admin/dashboard',
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setDashBoard(response.data.data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const stats = dashBoard.stats || {};
  const recentOrders = dashBoard.recent_orders || [];
  const topVendors = dashBoard.top_vendors || [];
  const recentShipments = dashBoard.recent_shipments || [];
  const orderStatus = dashBoard.orders_by_status || {};
  const monthlyOrders = dashBoard.monthly_orders || [];
 
  const rawData = [
    { name: 'Completed',         population: orderStatus.completed || 0,        color: '#2E7D32' },
    { name: 'Partially shipped', population: orderStatus.partially_shipped || 0, color: '#ea580c' },
    { name: 'Pending',           population: orderStatus.pending || 0,          color: '#f59e0b' },
    { name: 'Shipped',           population: orderStatus.shipped || 0,          color: '#27ddce' },
  ];

  const total = rawData.reduce((sum, item) => sum + item.population, 0);
  const pieData = rawData.map(item => ({
    ...item,
    legendFontColor: '#848586',
    legendFontSize: 14,
  }));

  const PIE_SIZE = Math.min(SCREEN_WIDTH * 0.9, 340);

  const handleChartPress = (evt) => {
    if (total === 0) return;
    const { locationX, locationY } = evt.nativeEvent;
    const centerX = PIE_SIZE / 2;
    const centerY = PIE_SIZE / 2;

    let angle = Math.atan2(locationY - centerY, locationX - centerX) * (180 / Math.PI);
    if (angle < 0) angle += 360;
    angle = (angle + 90) % 360;

    let currentAngle = 0;
    let selectedIndex = -1;
    for (let i = 0; i < rawData.length; i++) {
      const sliceAngle = (rawData[i].population / total) * 360;
      if (angle >= currentAngle && angle < currentAngle + sliceAngle) {
        selectedIndex = i;
        break;
      }
      currentAngle += sliceAngle;
    }
    if (selectedIndex === -1) return;

    const dataPoint = rawData[selectedIndex];
    const percentage = ((dataPoint.population / total) * 100).toFixed(1);

    let cumAngle = 0;
    for (let i = 0; i < selectedIndex; i++) {
      cumAngle += (rawData[i].population / total) * 360;
    }
    const midAngle = cumAngle + (dataPoint.population / total * 360) / 2;
    const rad = ((midAngle - 90) * Math.PI) / 180;
    const distance = PIE_SIZE * 0.28;

    setSelectedSlice({
      name: dataPoint.name,
      orders: dataPoint.population,
      percentage,
      color: dataPoint.color,
      tooltipStyle: {
        top: centerY + distance * Math.sin(rad) - 40,
        left: centerX + distance * Math.cos(rad) - 75,
      },
    });
  };

  const getStatusStyle = (status) => {
    if (status === 'completed')         return { backgroundColor: '#d1fae5', color: '#10b981', text: 'Completed' };
    if (status === 'partially_shipped') return { backgroundColor: '#fed7aa', color: '#f59e0b', text: 'Partially shipped' };
    if (status === 'pending')           return { backgroundColor: '#fef3c7', color: '#d97706', text: 'Pending' };
    return { backgroundColor: '#e5e7eb', color: '#6b7280', text: status };
  };

  const formatDate = (dateString) => {
    if (!dateString) return '—';
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const getShipmentTypeStyle = (type) => {
    if (type?.toLowerCase() === 'complete') return { backgroundColor: '#d1fae5', color: '#15803d', text: 'Complete' };
    if (type?.toLowerCase() === 'partial')  return { backgroundColor: '#fef3c7', color: '#d97706', text: 'Partial' };
    return { backgroundColor: '#e5e7eb', color: '#6b7280', text: type || 'N/A' };
  };

  const getReceivingStatusStyle = (status) => {
    if (status?.toLowerCase() === 'fully_received') return { backgroundColor: '#d1fae5', color: '#15803d', text: 'Fully received' };
    if (status?.toLowerCase() === 'pending')        return { backgroundColor: '#e0f2fe', color: '#0369a1', text: 'Pending' };
    return { backgroundColor: '#f3f4f6', color: '#6b7280', text: status || 'N/A' };
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.background }}>
        <ActivityIndicator size="large" color={theme.header} />
        <Text style={{ color: theme.header, marginTop: 8 }}>Loading...</Text>
      </View>
    );
  }

  if (!dashBoard || Object.keys(dashBoard).length === 0) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.background }}>
        <TouchableOpacity
          style={{ backgroundColor: theme.tabbackgroung || '#1e90ff', padding: 12, borderRadius: 10 }}
          onPress={getDashBoard}
        >
          <Text style={{ fontSize: 18, fontWeight: '500', color: '#fff' }}>Reload</Text>
        </TouchableOpacity>
        <Text style={{ marginTop: 12, color: theme.header }}>Data not fetched correctly! Check your connection.</Text>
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
    <View style={{ flex: 1, paddingTop: insets.top, backgroundColor: theme.background }}>
      <ScrollView style={{ flexGrow: 1,paddingBottom:70 }}>
        <View style={{ flex: 1, padding: 10 }}>

          <Text style={{ fontSize: 20, fontWeight: '600', color: theme.header }}>DashBoard</Text>
 

          <View style={styles.topRow}>
            <View style={styles.topbBox}>
              <View style={styles.topBoxInner}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <LinearGradient colors={['#145d30', '#159946']} start={{ x: 0, y: 1 }} end={{ x: 1, y: 0 }} style={styles.iconBox}>
                    <Entypo name="shop" color="#fff" size={25} />
                  </LinearGradient>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.text}>TOTAL VENDORS</Text>
                    <Text style={styles.topboxdata}>{stats?.total_vendors || 'N/A'}</Text>
                  </View>
                </View>
              </View>
              <View style={styles.badgeRow}>
                <View style={[styles.bagde, { backgroundColor: '#dbfbe6' }]}>
                  <Text style={{ color: '#20924c', fontSize: 12 }}>{stats?.active_vendors || 'N/A'} Active</Text>
                </View>
                <View style={[styles.bagde, { backgroundColor: '#f1f5f9' }]}>
                  <Text style={{ color: '#64778a', fontSize: 12 }}>{stats?.inactive_vendors || 'N/A'} Inactive</Text>
                </View>
              </View>
            </View>

            <View style={styles.topbBox}>
              <View style={styles.topBoxInner}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <LinearGradient colors={['#214296', '#3777e5']} start={{ x: 0, y: 1 }} end={{ x: 1, y: 0 }} style={styles.iconBox}>
                    <Entypo name="shop" color="#fff" size={25} />
                  </LinearGradient>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.text}>TOTAL ORDERS</Text>
                    <Text style={styles.topboxdata}>{stats?.total_orders || 'N/A'}</Text>
                  </View>
                </View>
              </View>
              <View style={styles.badgeRow}>
                <View style={[styles.bagde, { backgroundColor: '#fef9c3' }]}>
                  <Text style={{ color: '#867f2e', fontSize: 12 }}>{stats?.pending_orders || 'N/A'} Pending</Text>
                </View>
                <View style={[styles.bagde, { backgroundColor: '#dbfbe6' }]}>
                  <Text style={{ color: '#20924c', fontSize: 12 }}>{stats?.completed_orders || 'N/A'} Done</Text>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.topRow}>
            <View style={styles.topbBox}>
              <View style={styles.topBoxInner}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <LinearGradient colors={['#125651', '#0e8c81']} start={{ x: 0, y: 1 }} end={{ x: 1, y: 0 }} style={styles.iconBox}>
                    <Entypo name="shop" color="#fff" size={25} />
                  </LinearGradient>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.text}>TOTAL SHIPMENTS</Text>
                    <Text style={styles.topboxdata}>{stats?.total_shipments || 'N/A'}</Text>
                  </View>
                </View>
              </View>
              <View style={styles.badgeRow}>
                <View style={[styles.bagde, { backgroundColor: '#ccfbf1' }]}>
                  <Text style={{ color: '#2d766e', fontSize: 12 }}>{stats?.received_shipments || 'N/A'} Rcvd</Text>
                </View>
                <View style={[styles.bagde, { backgroundColor: '#fef9c3' }]}>
                  <Text style={{ color: '#867f2e', fontSize: 12 }}>{stats?.pending_shipments || 'N/A'} Pending</Text>
                </View>
              </View>
            </View>

            <View style={styles.topbBox}>
              <View style={styles.topBoxInner}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <LinearGradient colors={['#a04d0e', '#e8920b']} start={{ x: 0, y: 1 }} end={{ x: 1, y: 0 }} style={styles.iconBox}>
                    <Entypo name="shop" color="#fff" size={25} />
                  </LinearGradient>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.text}>AWAITING RECEIVING</Text>
                    <Text style={styles.topboxdata}>{stats?.awaiting_receiving || 'N/A'}</Text>
                  </View>
                </View>
              </View>
              <View style={styles.badgeRow}>
                <View style={[styles.bagde, { backgroundColor: '#fff7ed' }]}>
                  <Text style={{ color: '#c2410c' }}>Need Action</Text>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.topRow}>
            <View style={styles.topbBox}>
              <View style={styles.topBoxInner}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <LinearGradient colors={['#145d30', '#159946']} start={{ x: 0, y: 1 }} end={{ x: 1, y: 0 }} style={styles.iconBox}>
                    <Entypo name="credit-card" color="#fff" size={25} />
                  </LinearGradient>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.text}>TOTAL ORDER VALUE <Text style={{fontWeight:'600',color:"black"}}>(PKR)</Text></Text>
                    <Text style={styles.topboxdata}>{stats?.total_order_value || 'N/A'}</Text>
                  </View>
                </View>
              </View>
              <Text style={styles.orderSubtitle}>All orders combined</Text>
            </View>

            <View style={styles.topbBox}>
              <View style={styles.topBoxInner}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <LinearGradient colors={['#125651', '#0e8c81']} start={{ x: 0, y: 1 }} end={{ x: 1, y: 0 }} style={styles.iconBox}>
                    <FontAwesome5 name="check-double" color="#fff" size={22} />
                  </LinearGradient>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.text}>COMPLETED VALUE <Text style={{fontWeight:'600',color:"black"}}>(PKR)</Text></Text>
                    <Text style={styles.topboxdata}>{stats?.completed_order_value || 'N/A'}</Text>
                  </View>
                </View>
              </View>
              <Text style={styles.orderSubtitle}>{stats?.completed_orders || 'N/A'} completed orders</Text>
            </View>
          </View>

          <View style={styles.topRow}>
            <View style={styles.topbBox}>
              <View style={styles.topBoxInner}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <LinearGradient colors={['#a04d0e', '#e8920b']} start={{ x: 0, y: 1 }} end={{ x: 1, y: 0 }} style={styles.iconBox}>
                    <Entypo name="hour-glass" color="#fff" size={25} />
                  </LinearGradient>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.text}>IN-PROGRESS VALUE <Text style={{fontWeight:'600',color:"black"}}>(PKR)</Text></Text>
                    <Text style={styles.topboxdata}>{stats?.pending_order_value || 'N/A'}</Text>
                  </View>
                </View>
              </View>
              <Text style={styles.orderSubtitle}>{stats?.pending_shipments || 'N/A'} active orders</Text>
            </View>
          </View>
 
          <View style={styles.card}>
            <Text style={styles.title}>Order Status</Text>
            <Text style={styles.subtitle}>Breakdown by current status</Text>

            <View style={styles.chartContainer}>
              <TouchableWithoutFeedback onPress={handleChartPress}>
                <View style={{ alignItems: 'center', justifyContent: 'center' }}>
                  <PieChart
                    data={pieData}
                    width={PIE_SIZE - 20}
                    height={PIE_SIZE - 40}
                    chartConfig={{
                      backgroundColor: '#FFFFFF',
                      backgroundGradientFrom: '#FFFFFF',
                      backgroundGradientTo: '#FFFFFF',
                      color: (opacity = 1) => `rgba(0,0,0,${opacity})`,
                    }}
                    accessor="population"
                    backgroundColor="transparent"
                    paddingLeft={`${Math.round(PIE_SIZE * 0.25)}`}
                    hasLegend={false}
                    style={{ borderRadius: 16 }}
                  />
                </View>
              </TouchableWithoutFeedback>

              {selectedSlice && (
                <View style={[styles.tooltip, selectedSlice.tooltipStyle]}>
                  <Text style={styles.tooltipTitle}>{selectedSlice.name}</Text>
                  <View style={styles.tooltipRow}>
                    <View style={[styles.tooltipDot, { backgroundColor: selectedSlice.color }]} />
                    <Text style={styles.tooltipText}>
                      {selectedSlice.orders} orders ({selectedSlice.percentage}%)
                    </Text>
                  </View>
                </View>
              )}
            </View>

            <View style={styles.legend}>
              {pieData.map((item, index) => (
                <View key={index} style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: item.color }]} />
                  <Text style={styles.legendText}>
                    {item.name} <Text style={styles.bold}>{item.population}</Text>
                  </Text>
                </View>
              ))}
            </View>
          </View>
 
          <MonthlyOrdersCard monthlyOrders={monthlyOrders} />
 
          <View style={styles.recentOrdersContainer}>
            <View style={{ backgroundColor: '#f0fdf4', borderTopLeftRadius: 16, borderTopRightRadius: 16 }}>
              <View style={styles.recentHeader}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <FontAwesome6 name="clipboard-list" size={20} color="#166534" />
                  <Text style={styles.recentTitle}>Recent Orders</Text>
                </View>
                <TouchableOpacity onPress={()=> console.log(navigation)}>
                  <Text style={styles.viewAll}>View All →</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.recentSubtitle}>Latest 8 purchase orders</Text>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View>
                <View style={styles.tableHeader}>
                  {['#', 'ORDER NO.', 'VENDOR', 'ORGANIZATION', 'STATUS', 'AMOUNT (PKR)', 'DATE'].map((h, i) => (
                    <View key={i} style={[styles.headerCell, { width: [45, 120, 140, 160, 130, 120, 120][i] }]}>
                      <Text style={styles.headerText}>{h}</Text>
                    </View>
                  ))}
                </View>

                {recentOrders.map((order, index) => {
                  const statusInfo = getStatusStyle(order.status);
                  return (
                    <View key={index} style={styles.tableRow}>
                      <View style={[styles.cell, { width: 45 }]}>
                        <Text style={[styles.cellText, { fontWeight: '600' }]}>{index + 1}</Text>
                      </View>
                      <View style={[styles.cell, { width: 120 }]}>
                        <Text style={[styles.cellText, { fontWeight: '600' }]} numberOfLines={2}>{order.sale_order_number}</Text>
                      </View>
                      <View style={[styles.cell, { width: 140 }]}>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                          <LinearGradient colors={['#146132', '#169545']} start={{ x: 0, y: 1 }} end={{ x: 1, y: 1 }} style={styles.vendorCircle}>
                          {/* <View style={styles.vendorCircle}> */}
                            <Text style={styles.vendorInitial}>{order.vendor?.charAt(0).toUpperCase() || 'U'}</Text>
                          {/* </View> */}</LinearGradient>
                          <Text numberOfLines={2} ellipsizeMode="tail" style={[styles.cellText, { textAlign: 'left', flexShrink: 1, marginLeft: 6 }]}>
                            {order.vendor}
                          </Text>
                        </View>
                      </View>
                      <View style={[styles.cell, { width: 160 }]}>
                        <Text numberOfLines={3} ellipsizeMode="tail" style={[styles.cellText, { textAlign: 'left' }]}>{order.organization}</Text>
                      </View>
                      <View style={[styles.cell, { width: 130 }]}>
                        <View style={[styles.statusBadge, { backgroundColor: statusInfo.backgroundColor }]}>
                          <Text style={[styles.statusText, { color: statusInfo.color }]} numberOfLines={1}>{statusInfo.text}</Text>
                        </View>
                      </View>
                      <View style={[styles.cell, { width: 120 }]}>
                        <Text style={[styles.cellText, { fontWeight: '600', textAlign: 'right' }]}>{order.total_amount?.toLocaleString() || '0'}</Text>
                      </View>
                      <View style={[styles.cell, { width: 120 }]}>
                        <Text style={[styles.cellText, { textAlign: 'center' }]}>{formatDate(order.ordered_at)}</Text>
                      </View>
                    </View>
                  );
                })}
              </View>
            </ScrollView>
          </View>
 
          <View style={styles.topVendorsContainer}>
            <View style={{ backgroundColor: '#f0fdf4', borderTopLeftRadius: 16, borderTopRightRadius: 16 }}>
              <View style={styles.topVendorsHeader}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Entypo name="shop" size={20} color="#166534" />
                  <Text style={styles.topVendorsTitle}>Top Vendors</Text>
                </View>
                <TouchableOpacity>
                  <Text style={styles.viewAll}>View All →</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.topVendorsSubtitle}>By order count</Text>
            </View>

            {topVendors.slice(0, 5).map((vendor, index) => (
              <View key={index} style={styles.vendorRow}>
                <View style={styles.rankContainer}>
                  <Text style={styles.rankText}>{index + 1}</Text>
                </View>
                <View style={styles.vendorInfo}>
                  <LinearGradient colors={['#146132', '#169545']} start={{ x: 0, y: 1 }} end={{ x: 1, y: 1 }} style={styles.vendorCircle}>
                  {/* <View style={styles.vendorCircle}> */}
                    <Text style={styles.vendorInitial}>{vendor.name ? vendor.name.charAt(0).toUpperCase() : 'U'}</Text>
                  {/* </View> */}
                  </LinearGradient>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.vendorName}>{vendor.name || 'Unknown'}</Text>
                    <Text style={styles.vendorCode}>{vendor.vendor_code || 'N/A'}</Text>
                  </View>
                </View>
                <View style={styles.orderCountContainer}>
                  <Text style={styles.orderCount}>{vendor.total_orders || 0}</Text>
                  <Text style={styles.orderLabel}>orders</Text>
                </View>
              </View>
            ))}
          </View>
 
          <View style={styles.recentShipmentsContainer}>
            <View style={{ backgroundColor: '#f0fdf4', borderTopLeftRadius: 16, borderTopRightRadius: 16 }}>
              <View style={styles.recentShipmentsHeader}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <FontAwesome6 name="truck-fast" size={20} color="#166534" />
                  <Text style={styles.recentShipmentsTitle}>Recent Shipments</Text>
                </View>
                <TouchableOpacity>
                  <Text style={styles.viewAll}>View All →</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.recentShipmentsSubtitle}>Latest receiving activity</Text>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View>
                <View style={styles.shipmentTableHeader}>
                  {['#', 'SHIPMENT NO.', 'ORDER NO.', 'VENDOR', 'TYPE', 'RECV. STATUS', 'SHIPMENT DATE', 'RECEIVED AT'].map((h, i) => (
                    <View key={i} style={[styles.shipmentHeaderCell, { width: [45, 110, 110, 130, 90, 110, 110, 110][i] }]}>
                      <Text style={styles.headerText}>{h}</Text>
                    </View>
                  ))}
                </View>

                {recentShipments.map((shipment, index) => {
                  const typeStyle = getShipmentTypeStyle(shipment.shipment_type);
                  const recvStyle = getReceivingStatusStyle(shipment.receiving_status);
                  return (
                    <View key={index} style={styles.shipmentRow}>
                      <View style={[styles.shipmentCell, { width: 45 }]}>
                        <Text style={[styles.cellText, { color: '#b3bac2' }]}>{index + 1}</Text>
                      </View>
                      <View style={[styles.shipmentCell, { width: 110 }]}>
                        <Text style={[styles.cellText, { color: '#b3bac2', fontWeight: 'bold' }]}>{shipment.shipment_number}</Text>
                      </View>
                      <View style={[styles.shipmentCell, { width: 110 }]}>
                        <Text style={[styles.cellText, { color: '#158f44', fontWeight: 'bold' }]}>{shipment.sale_order_number}</Text>
                      </View>
                      <View style={[styles.shipmentCell, { width: 130 }]}>
                        <Text style={[styles.cellText, { color: '#3a3a3a' }]}>{shipment.vendor}</Text>
                      </View>
                      <View style={[styles.shipmentCell, { width: 90 }]}>
                        <View style={[styles.statusBadge, { backgroundColor: typeStyle.backgroundColor }]}>
                          <Text style={[styles.statusText, { color: typeStyle.color }]}>{typeStyle.text}</Text>
                        </View>
                      </View>
                      <View style={[styles.shipmentCell, { width: 110 }]}>
                        <View style={[styles.statusBadge, { backgroundColor: recvStyle.backgroundColor }]}>
                          <Text style={[styles.statusText, { color: recvStyle.color }]}>{recvStyle.text}</Text>
                        </View>
                      </View>
                      <View style={[styles.shipmentCell, { width: 110 }]}>
                        <Text style={styles.cellText}>{formatDate(shipment.shipment_date)}</Text>
                      </View>
                      <View style={[styles.shipmentCell, { width: 110 }]}>
                        <Text style={[styles.cellText,{color:'#158f44',fontWeight:"500"}]}>{shipment.received_at ? formatDate(shipment.received_at) : '—'}</Text>
                      </View>
                    </View>
                  );
                })}
              </View>
            </ScrollView>
          </View>

        </View>
      </ScrollView>
    </View>
  );
};

export default DashBoard;
 
const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 10,
    gap: 8,
  },
  topbBox: {
    width: '49%',
    padding: 12,
    backgroundColor: '#fff',
    elevation: 5,
    borderRadius: 12,
    minHeight: 110,
    justifyContent: 'space-between',
  },
  topBoxInner: { flex: 1, justifyContent: 'center' },
  iconBox: {
    padding: 10,
    width: 46,
    height: 46,
    borderRadius: 23,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: { fontSize: 11, fontWeight: '600', color: '#b4b4b4' },
  topboxdata: { fontSize: 17, fontWeight: 'bold', color: 'black' },
  badgeRow: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: 4 },
  bagde: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
  },
  orderSubtitle: { fontSize: 11, color: '#9ca3af', marginTop: 4 },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    marginTop: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  title: { fontSize: 18, fontWeight: '600', color: '#1F2937', marginBottom: 4 },
  subtitle: { fontSize: 13, color: '#6B7280' },
 
  moHeader: { justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 },
  badge: { backgroundColor: '#fee2e2', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  badgeText: { color: '#ef4444', fontSize: 11, fontWeight: '600' },
  legendContainer: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10, paddingHorizontal: 4 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 11, height: 11, borderRadius: 6 },
  legendText: { fontSize: 12, color: '#475569' },
  moChartRow: { flexDirection: 'row' },
  moYAxis: { justifyContent: 'space-between', paddingRight: 4 },
  moYLabel: { fontSize: 10, color: '#9ca3af' },
  moYLabelRight: { fontSize: 9, color: '#9ca3af' },
  moXRow: { flexDirection: 'row', marginTop: 6 },
  moXLabel: { fontSize: 11, color: '#6b7280', textAlign: 'center' },

  moTooltip: {
    position: 'absolute',
    width: 160,
    backgroundColor: '#1F2937',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#0d9488',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 10,
    zIndex: 20,
  },
  moTooltipTitle: { color: '#fff', fontSize: 12, fontWeight: '700', marginBottom: 4 },
  moTooltipRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  moTooltipDot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
  moTooltipText: { color: '#d1d5db', fontSize: 11 },
  moTooltipBold: { color: '#fff', fontWeight: '700' },
 
  chartContainer: { alignItems: 'center', justifyContent: 'center', marginVertical: 20, position: 'relative', width: '100%' },
  tooltip: {
    position: 'absolute',
    backgroundColor: '#1F2937',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    borderLeftWidth: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
    zIndex: 10,
  },
  tooltipTitle: { color: '#FFFFFF', fontSize: 15, fontWeight: '600', marginBottom: 4 },
  tooltipRow: { flexDirection: 'row', alignItems: 'center' },
  tooltipDot: { width: 12, height: 12, borderRadius: 6, marginRight: 8 },
  tooltipText: { color: '#E5E7EB', fontSize: 14 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12 },
  bold: { fontWeight: '600' },
 
  recentOrdersContainer: { marginTop: 25, backgroundColor: '#f8fafc', borderRadius: 16, elevation: 3, paddingBottom: 12 },
  recentHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4, paddingHorizontal: 12, paddingTop: 8 },
  recentTitle: { fontSize: 18, fontWeight: '700', color: '#166534', marginLeft: 8 },
  recentSubtitle: { fontSize: 13, color: '#166534', paddingHorizontal: 12, paddingVertical: 5 },
  tableHeader: { flexDirection: 'row', backgroundColor: '#f1f5f9', paddingVertical: 12, paddingHorizontal: 12, borderTopLeftRadius: 8, borderTopRightRadius: 8, gap: 6 },
  headerCell: { justifyContent: 'center', alignItems: 'center' },
  headerText: { fontSize: 12, fontWeight: '700', color: '#475569', textTransform: 'uppercase', textAlign: 'center' },
  tableRow: { flexDirection: 'row', paddingVertical: 8, paddingHorizontal: 12, borderBottomWidth: 1, borderBottomColor: '#e2e8f0', alignItems: 'center', gap: 6 },
  cell: { justifyContent: 'center', alignItems: 'center' },
  cellText: { fontSize: 13.5 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20, alignItems: 'center', justifyContent: 'center', minWidth: 90 },
  statusText: { fontSize: 12, fontWeight: '600', textAlign: 'center' },
  vendorCircle: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#10b981', justifyContent: 'center', alignItems: 'center', marginRight: 6 },
  vendorInitial: { color: '#fff', fontSize: 14, fontWeight: '700' },
  viewAll: { color: '#10b981', fontWeight: '600', fontSize: 14 },
 
  topVendorsContainer: { marginTop: 15, backgroundColor: '#f8fafc', borderRadius: 16, elevation: 3, paddingBottom: 8 },
  topVendorsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 14, paddingTop: 8 },
  topVendorsTitle: { fontSize: 17, fontWeight: '700', color: '#166534', marginLeft: 8 },
  topVendorsSubtitle: { fontSize: 14, color: '#166534', paddingHorizontal: 14, paddingVertical: 5 },
  vendorRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 14, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  rankContainer: { width: 24, alignItems: 'center',height:24,borderRadius:7,backgroundColor:'#e2ffea' },
  rankText: { fontSize: 15, fontWeight: '600', color: '#166534' },
  vendorInfo: { flexDirection: 'row', alignItems: 'center', flex: 1, marginLeft: 8 },
  vendorName: { fontSize: 14, fontWeight: '600', color: '#1f2937' },
  vendorCode: { fontSize: 12, color: '#6b7280' },
  orderCountContainer: { alignItems: 'flex-end' },
  orderCount: { fontSize: 16, fontWeight: '700', color: '#166534' },
  orderLabel: { fontSize: 11, color: '#94a3b8' },
 
  recentShipmentsContainer: { marginTop: 25, backgroundColor: '#f8fafc', borderRadius: 16, elevation: 3, paddingBottom: 12 },
  recentShipmentsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 14, paddingTop: 8 },
  recentShipmentsTitle: { fontSize: 17, fontWeight: '700', color: '#166534', marginLeft: 8 },
  recentShipmentsSubtitle: { fontSize: 13, color: '#166534', paddingHorizontal: 14, paddingVertical: 5 },
  shipmentTableHeader: { flexDirection: 'row', backgroundColor: '#f1f5f9', paddingVertical: 12, paddingHorizontal: 12, borderTopLeftRadius: 8, borderTopRightRadius: 8, gap: 6 },
  shipmentHeaderCell: { justifyContent: 'center', alignItems: 'center' },
  shipmentRow: { flexDirection: 'row', paddingVertical: 12, paddingHorizontal: 12, borderBottomWidth: 1, borderBottomColor: '#e2e8f0', alignItems: 'center', gap: 6 },
  shipmentCell: { justifyContent: 'center', alignItems: 'center' },
});

