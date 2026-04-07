// // import React from 'react';
// // import { StyleSheet, Text, View, Dimensions } from 'react-native';
// // import { PieChart } from 'react-native-chart-kit';

// // const screenWidth = Dimensions.get('window').width;

// // const GraphScreen = () => {
// //   // Data for the PieChart (values must be positive numbers)
// //   const data = [
// //     {
// //       name: 'Completed',
// //       population: 6,
// //       color: '#2E7D32',
// //       legendFontColor: '#374151',
// //       legendFontSize: 14,
// //     },
// //     {
// //       name: 'Partially shipped',
// //       population: 1,
// //       color: '#FF9800',
// //       legendFontColor: '#374151',
// //       legendFontSize: 14,
// //     },
// //     {
// //       name: 'Pending',
// //       population: 3,
// //       color: '#F57C00',
// //       legendFontColor: '#374151',
// //       legendFontSize: 14,
// //     },
// //     {
// //       name: 'Shipped',
// //       population: 1,
// //       color: '#00ACC1',
// //       legendFontColor: '#374151',
// //       legendFontSize: 14,
// //     },
// //   ];

// //   const chartConfig = {
// //     backgroundColor: '#FFFFFF',
// //     backgroundGradientFrom: '#FFFFFF',
// //     backgroundGradientTo: '#FFFFFF',
// //     color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
// //     labelColor: (opacity = 1) => `rgba(55, 65, 81, ${opacity})`,
// //   };

// //   return (
// //     <View style={styles.container}>
// //       <View style={styles.card}>
      
// //         <Text style={styles.title}>Order Status</Text>
// //         <Text style={styles.subtitle}>Breakdown by current status</Text>

// //         {/* Donut / Pie Chart */}
// //         <View style={styles.chartContainer}>
// //           <PieChart
// //             data={data}
// //             width={screenWidth - 80}        // Responsive width
// //             height={220}
// //             chartConfig={chartConfig}
// //             accessor="population"
// //             backgroundColor="transparent"
// //             paddingLeft="15"
// //             center={[10, 10]}               // Slight offset for better look
// //             absolute                        // Shows percentage inside (optional)
// //             hasLegend={false}               // We create our own clean legend below
// //             style={{
// //               borderRadius: 16,
// //             }}
// //           />
// //         </View>

// //         {/* Custom Legend (cleaner than built-in) */}
// //         <View style={styles.legend}>
// //           {data.map((item, index) => (
// //             <View key={index} style={styles.legendItem}>
// //               <View style={[styles.legendDot, { backgroundColor: item.color }]} />
// //               <Text style={styles.legendText}>
// //                 {item.name} <Text style={styles.bold}>{item.population}</Text>
// //               </Text>
// //             </View>
// //           ))}
// //         </View>
// //       </View>
// //     </View>
// //   );
// // };

// // export default GraphScreen;

// // const styles = StyleSheet.create({
// //   container: {
// //     flex: 1,
// //     backgroundColor: '#F5F5F5',
// //     justifyContent: 'center',
// //     alignItems: 'center',
// //     padding: 20,
// //   },
// //   card: {
// //     backgroundColor: '#FFFFFF',
// //     borderRadius: 20,
// //     padding: 24,
// //     width: '100%',
// //     maxWidth: 360,
// //     shadowColor: '#000',
// //     shadowOffset: { width: 0, height: 4 },
// //     shadowOpacity: 0.1,
// //     shadowRadius: 10,
// //     elevation: 5,
// //   },
// //   title: {
// //     fontSize: 22,
// //     fontWeight: '700',
// //     color: '#1F2937',
// //     marginBottom: 4,
// //   },
// //   subtitle: {
// //     fontSize: 14,
// //     color: '#6B7280',
// //     marginBottom: 30,
// //   },
// //   chartContainer: {
// //     alignItems: 'center',
// //     marginBottom: 30,
// //   },
// //   legend: {
// //     flexDirection: 'row',
// //     flexWrap: 'wrap',
// //     justifyContent: 'space-between',
// //     gap: 12,
// //   },
// //   legendItem: {
// //     flexDirection: 'row',
// //     alignItems: 'center',
// //     width: '48%',           // Two columns for better layout
// //     marginBottom: 10,
// //   },
// //   legendDot: {
// //     width: 14,
// //     height: 14,
// //     borderRadius: 7,
// //     marginRight: 10,
// //   },
// //   legendText: {
// //     fontSize: 14,
// //     color: '#8d8d8d',
// //   },
// //   bold: {
// //     fontWeight: '600',
// //   },
// // });






// // import AsyncStorage from '@react-native-async-storage/async-storage';
// // import axios from 'axios';
// // import React, { useCallback, useEffect, useState } from 'react';
// // import { StyleSheet, Text, View, Dimensions } from 'react-native';
// // import { PieChart } from 'react-native-chart-kit';

// // const screenWidth = Dimensions.get('window').width;

// // const GraphScreen = () => {

// //   const [dashBoard, setDashBoard] = useState({});

// //   useEffect(()=> {
// //     getDashBoard();
// //   },[])

// //   const getDashBoard = async () => {
// //     try {
// //       const token = await AsyncStorage.getItem('authToken');
// //       const response = await axios.get('https://procurement.itwork.center/api/admin/dashboard', {
// //         headers: {
// //           Authorization: `Bearer ${token}`
// //         }
// //       });
// //       console.log(response.data.data);
// //       setDashBoard(response.data.data);
// //     } catch (error) {
// //       console.log(error);
// //     }
// //   };
  
// //   const orderStatus = dashBoard.orders_by_status || {};
  
// //   const data = [
// //     {
// //       name: 'Completed',
// //       population: orderStatus.completed || 0,
// //       color: '#2E7D32',
// //       legendFontColor: '#848586',
// //       legendFontSize: 14,
// //     },
// //     {
// //       name: 'Partially shipped',
// //       population: orderStatus.partially_shipped || 0,
// //       color: '#ea580c',
// //       legendFontColor: '#848586',
// //       legendFontSize: 14,
// //     },
// //     {
// //       name: 'Pending',
// //       population: orderStatus.pending || 0,
// //       color: '#f59e0b',
// //       legendFontColor: '#848586',
// //       legendFontSize: 14,
// //     },
// //     {
// //       name: 'Shipped',
// //       population: orderStatus.shipped || 0,
// //       color: '#0d9488',
// //       legendFontColor: '#848586',
// //       legendFontSize: 14,
// //     },
// //   ];

// //   return (
// //     <View style={styles.container}>
// //       <View style={styles.card}>
// //         <Text style={styles.title}>Order Status</Text>
// //         <Text style={styles.subtitle}>Breakdown by current status</Text>

// //         <View style={styles.chartContainer}>
// //           <PieChart
// //             data={data}
// //             width={screenWidth - 60}
// //             height={260}
// //             chartConfig={{
// //               backgroundColor: '#FFFFFF',
// //               backgroundGradientFrom: '#FFFFFF',
// //               backgroundGradientTo: '#FFFFFF',
// //               color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
// //             }}
// //             accessor="population"
// //             backgroundColor="transparent"
// //             paddingLeft="20"
// //             center={[10, 10]}
// //             absolute
// //             hasLegend={false}
// //             style={{
// //               borderRadius: 16,
// //             }}
// //           />
// //         </View>

// //         <View style={styles.legend}>
// //           {data.map((item, index) => (
// //             <View key={index} style={styles.legendItem}>
// //               <View style={[styles.legendDot, { backgroundColor: item.color }]} />
// //               <Text style={styles.legendText}>
// //                 {item.name} <Text style={styles.bold}>{item.population}</Text>
// //               </Text>
// //             </View>
// //           ))}
// //         </View>
// //       </View>
// //     </View>
// //   );
// // };

// // export default GraphScreen;

// // const styles = StyleSheet.create({
// //   container: {
// //     flex: 1,
// //     backgroundColor: '#F5F5F5',
// //     justifyContent: 'center',
// //     alignItems: 'center',
// //     padding: 20,
// //   },
// //   card: {
// //     backgroundColor: '#FFFFFF',
// //     borderRadius: 20,
// //     padding: 20,
// //     width: '100%',
// //     shadowColor: '#000',
// //     shadowOffset: { width: 0, height: 4 },
// //     shadowOpacity: 0.1,
// //     shadowRadius: 10,
// //     elevation: 5,
// //   },
// //   title: {
// //     fontSize: 22,
// //     fontWeight: '500',
// //     color: '#1F2937',
// //     marginBottom: 4,
// //   },
// //   subtitle: {
// //     fontSize: 14,
// //     color: '#6B7280',
// //     marginBottom: 10,
// //   },
// //   chartContainer: {
// //     alignItems: 'center',
// //   },
// //   legend: {
// //     flexDirection: 'row',
// //     flexWrap: 'wrap',
// //     justifyContent: 'space-between',
// //     gap: 12,
// //   },
// //   legendItem: {
// //     flexDirection: 'row',
// //     alignItems: 'center',
// //     width: '48%',
// //   },
// //   legendDot: {
// //     width: 14,
// //     height: 14,
// //     borderRadius: 7,
// //     marginRight: 10,
// //   },
// //   legendText: {
// //     fontSize: 14,
// //     color: '#374151',
// //   },
// //   bold: {
// //     fontWeight: '600',
// //   },
// // });


// import AsyncStorage from '@react-native-async-storage/async-storage';
// import axios from 'axios';
// import React, { useEffect, useState } from 'react';
// import { StyleSheet, Text, View, Dimensions, TouchableWithoutFeedback } from 'react-native';
// import { PieChart } from 'react-native-chart-kit';

// const screenWidth = Dimensions.get('window').width;

// const GraphScreen = () => {

//   const [dashBoard, setDashBoard] = useState({});
//   const [selectedSlice, setSelectedSlice] = useState(null);

//   useEffect(() => {
//     getDashBoard();
//   }, []);

//   const getDashBoard = async () => {
//     try {
//       const token = await AsyncStorage.getItem('authToken');
//       const response = await axios.get('https://procurement.itwork.center/api/admin/dashboard', {
//         headers: {
//           Authorization: `Bearer ${token}`
//         }
//       });
//       console.log(response.data.data);
//       setDashBoard(response.data.data);
//       setSelectedSlice(null);
//     } catch (error) {
//       console.log(error);
//     }
//   };

//   const orderStatus = dashBoard.orders_by_status || {};

//   const rawData = [
//     {
//       name: 'Completed',
//       population: orderStatus.completed || 0,
//       color: '#2E7D32',
//     },
//     {
//       name: 'Partially shipped',
//       population: orderStatus.partially_shipped || 0,
//       color: '#ea580c',
//     },
//     {
//       name: 'Pending',
//       population: orderStatus.pending || 0,
//       color: '#f59e0b',
//     },
//     {
//       name: 'Shipped',
//       population: orderStatus.shipped || 0,
//       color: '#0d9488',
//     },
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

//     // Center of the chart (width/height = 400)
//     const centerX = 200;
//     const centerY = 200;

//     // Calculate angle from tap position
//     let angle = Math.atan2(locationY - centerY, locationX - centerX) * (180 / Math.PI);
//     if (angle < 0) angle += 360;
//     angle = (angle + 90) % 360;   // adjust because PieChart starts from top

//     // Find which slice this angle belongs to
//     let currentAngle = 0;
//     let selectedIndex = -1;

//     for (let i = 0; i < rawData.length; i++) {
//       const slicePercent = rawData[i].population / total;
//       const sliceAngle = slicePercent * 360;

//       if (angle >= currentAngle && angle < currentAngle + sliceAngle) {
//         selectedIndex = i;
//         break;
//       }
//       currentAngle += sliceAngle;
//     }

//     if (selectedIndex === -1) return;

//     const dataPoint = rawData[selectedIndex];
//     const percentage = ((dataPoint.population / total) * 100).toFixed(1);

//     // Dynamic tooltip position near the tapped slice
//     const midAngle = currentAngle + (dataPoint.population / total * 360) / 2;
//     const rad = ((midAngle - 90) * Math.PI) / 180;
//     const distance = 115;

//     const tooltipX = centerX + distance * Math.cos(rad);
//     const tooltipY = centerY + distance * Math.sin(rad);

//     setSelectedSlice({
//       name: dataPoint.name,
//       orders: dataPoint.population,
//       percentage: percentage,
//       color: dataPoint.color,
//       tooltipStyle: {
//         top: tooltipY - 50,
//         left: tooltipX - 80,
//       }
//     });
//   };

//   return (
//     <View style={styles.container}>
//       <View style={styles.card}>
//         <Text style={styles.title}>Order Status</Text>
//         <Text style={styles.subtitle}>Breakdown by current status</Text>

//         <View style={styles.chartContainer}>
//           <TouchableWithoutFeedback onPress={handleChartPress}>
//             <View>
//               <PieChart
//                 data={data}
//                 width={400}
//                 height={400}
//                 chartConfig={{
//                   backgroundColor: '#FFFFFF',
//                   backgroundGradientFrom: '#FFFFFF',
//                   backgroundGradientTo: '#FFFFFF',
//                   color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
//                 }}
//                 accessor="population"
//                 backgroundColor="transparent"
//                 center={[72, 0]}
//                 absolute
//                 hasLegend={false}
//                 style={{ borderRadius: 16 }}
//               />
//             </View>
//           </TouchableWithoutFeedback>

//           {selectedSlice && (
//             <View style={[styles.tooltip, selectedSlice.tooltipStyle]}>
//               <Text style={styles.tooltipTitle}>{selectedSlice.name}</Text>
//               <View style={styles.tooltipRow}>
//                 <View style={[styles.tooltipDot, { backgroundColor: selectedSlice.color }]} />
//                 <Text style={styles.tooltipText}>
//                   {selectedSlice.orders} orders ({selectedSlice.percentage}%)
//                 </Text>
//               </View>
//             </View>
//           )}
//         </View>

//         <View style={styles.legend}>
//           {data.map((item, index) => (
//             <View key={index} style={styles.legendItem}>
//               <View style={[styles.legendDot, { backgroundColor: item.color }]} />
//               <Text style={styles.legendText}>
//                 {item.name} <Text style={styles.bold}>{item.population}</Text>
//               </Text>
//             </View>
//           ))}
//         </View>
//       </View>
//     </View>
//   );
// };

// export default GraphScreen;

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#F5F5F5',
//     justifyContent: 'center',
//     alignItems: 'center',
//     padding: 20,
//   },
//   card: {
//     backgroundColor: '#FFFFFF',
//     borderRadius: 20,
//     padding: 10,
//     width: '100%',
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 4 },
//     shadowOpacity: 0.1,
//     shadowRadius: 10,
//     elevation: 5,
//   },
//   title: {
//     fontSize: 22,
//     fontWeight: '500',
//     color: '#1F2937',
//     marginBottom: 4,
//   },
//   subtitle: {
//     fontSize: 14,
//     color: '#6B7280',
//     marginBottom: 10,
//   },
//   chartContainer: {
//     marginVertical: 10,
//     position: 'relative',
//     width: '100%',
//     alignItems: 'center',
//   },
//   tooltip: {
//     position: 'absolute',
//     backgroundColor: '#1F2937',
//     paddingHorizontal: 14,
//     paddingVertical: 10,
//     borderRadius: 8,
//     borderLeftWidth: 5,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 3 },
//     shadowOpacity: 0.3,
//     shadowRadius: 6,
//     elevation: 8,
//     zIndex: 10,
//   },
//   tooltipTitle: {
//     color: '#FFFFFF',
//     fontSize: 15,
//     fontWeight: '600',
//     marginBottom: 4,
//   },
//   tooltipRow: {
//     flexDirection: 'row',
//     alignItems: 'center',
//   },
//   tooltipDot: {
//     width: 12,
//     height: 12,
//     borderRadius: 6,
//     marginRight: 8,
//   },
//   tooltipText: {
//     color: '#E5E7EB',
//     fontSize: 14,
//   },
//   legend: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//     justifyContent: 'space-between',
//     gap: 12,
//   },
//   legendItem: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     width: '48%',
//   },
//   legendDot: {
//     width: 14,
//     height: 14,
//     borderRadius: 7,
//     marginRight: 10,
//   },
//   legendText: {
//     fontSize: 14,
//     color: '#374151',
//   },
//   bold: {
//     fontWeight: '600',
//   },
// });






// import { StyleSheet, Text, View, Dimensions } from 'react-native';
// import React from 'react';

// const { width } = Dimensions.get('window');

// const GraphScreen = () => {
//   return (
//     <View style={styles.container}>
//       {/* Header */}
//       <View style={styles.header}>
//         <View>
//           <Text style={styles.title}>Monthly Orders</Text>
//           <Text style={styles.subtitle}>Last 6 months — orders count & value</Text>
//         </View>

//         {/* 100% Drop Badge */}
//         <View style={styles.badge}>
//           <Text style={styles.badgeText}>↓ 100% vs last month</Text>
//         </View>
//       </View>

//       {/* Legend */}
//       <View style={styles.legend}>
//         <View style={styles.legendItem}>
//           <View style={[styles.legendDot, { backgroundColor: '#4ADE80' }]} />
//           <Text style={styles.legendText}>Orders Count</Text>
//         </View>
//         <View style={styles.legendItem}>
//           <View style={[styles.legendDot, { backgroundColor: '#22D3EE' }]} />
//           <Text style={styles.legendText}>Order Value (PKR)</Text>
//         </View>
//       </View>

//       {/* Chart Area */}
//       <View style={styles.chartContainer}>
//         {/* Y-axis (Orders Count) - Left */}
//         <View style={styles.leftYAxis}>
//           {[8, 7, 6, 5, 4, 3, 2, 1, 0].map((num) => (
//             <Text key={num} style={styles.yAxisText}>{num}</Text>
//           ))}
//         </View>

//         {/* Main Chart */}
//         <View style={styles.chart}>
//           {/* February 2026 */}
//           <View style={styles.barContainer}>
//             <View style={styles.barFeb}>
//               {/* Teal Line Point for Feb */}
//               <View style={styles.lineDotFeb} />
//             </View>
//             <Text style={styles.monthLabel}>Feb 2026</Text>
//           </View>

//           {/* March 2026 */}
//           <View style={styles.barContainer}>
//             <View style={styles.barMar}>
//               {/* Teal Line Point for Mar */}
//               <View style={styles.lineDotMar} />
//             </View>
//             <Text style={styles.monthLabel}>Mar 2026</Text>
//           </View>

//           {/* Teal Line connecting the two points */}
//           <View style={styles.lineContainer}>
//             <View style={styles.tealLine} />
//           </View>
//         </View>

//         {/* Y-axis (PKR) - Right */}
//         <View style={styles.rightYAxis}>
//           {['800k', '700k', '600k', '500k', '400k', '300k', '200k', '100k', '0k'].map((label) => (
//             <Text key={label} style={styles.yAxisTextRight}>{`PKR ${label}`}</Text>
//           ))}
//         </View>
//       </View>
//     </View>
//   );
// };

// export default GraphScreen;

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#fff',
//     padding: 16,
//     paddingTop: 20,
//   },
//   header: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'flex-start',
//     marginBottom: 16,
//   },
//   title: {
//     fontSize: 22,
//     fontWeight: '700',
//     color: '#1F2937',
//   },
//   subtitle: {
//     fontSize: 14,
//     color: '#6B7280',
//     marginTop: 2,
//   },
//   badge: {
//     backgroundColor: '#FEE2E2',
//     paddingHorizontal: 12,
//     paddingVertical: 6,
//     borderRadius: 999,
//   },
//   badgeText: {
//     color: '#EF4444',
//     fontSize: 13,
//     fontWeight: '600',
//   },
//   legend: {
//     flexDirection: 'row',
//     gap: 16,
//     marginBottom: 20,
//   },
//   legendItem: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 6,
//   },
//   legendDot: {
//     width: 10,
//     height: 10,
//     borderRadius: 5,
//   },
//   legendText: {
//     fontSize: 13,
//     color: '#374151',
//   },
//   chartContainer: {
//     flexDirection: 'row',
//     height: 380,
//     alignItems: 'flex-end',
//   },
//   leftYAxis: {
//     width: 30,
//     height: 320,
//     justifyContent: 'space-between',
//     alignItems: 'flex-end',
//     paddingRight: 8,
//   },
//   yAxisText: {
//     fontSize: 12,
//     color: '#6B7280',
//     textAlign: 'right',
//   },
//   chart: {
//     flex: 1,
//     height: 320,
//     flexDirection: 'row',
//     justifyContent: 'space-around',
//     alignItems: 'flex-end',
//     position: 'relative',
//   },
//   barContainer: {
//     alignItems: 'center',
//     width: 120,
//   },
//   barFeb: {
//     width: 100,
//     height: 255,           // ~8 units
//     backgroundColor: '#4ADE80',
//     borderRadius: 8,
//     position: 'relative',
//     justifyContent: 'flex-end',
//     alignItems: 'center',
//   },
//   barMar: {
//     width: 100,
//     height: 95,            // ~3 units
//     backgroundColor: '#4ADE80',
//     borderRadius: 8,
//     position: 'relative',
//   },
//   monthLabel: {
//     marginTop: 12,
//     fontSize: 13,
//     color: '#374151',
//     fontWeight: '500',
//   },
//   lineContainer: {
//     position: 'absolute',
//     top: 0,
//     left: 0,
//     right: 0,
//     height: 320,
//     zIndex: -1,
//   },
//   tealLine: {
//     position: 'absolute',
//     backgroundColor: '#22D3EE',
//     height: 3,
//     top: 65,                // Adjusted position for Feb point
//     left: '23%',
//     right: '23%',
//     transform: [{ rotate: '-28deg' }], // Approximate slope
//   },
//   lineDotFeb: {
//     position: 'absolute',
//     width: 12,
//     height: 12,
//     borderRadius: 6,
//     backgroundColor: '#22D3EE',
//     borderWidth: 3,
//     borderColor: '#fff',
//     top: -8,
//     right: 8,
//   },
//   lineDotMar: {
//     position: 'absolute',
//     width: 12,
//     height: 12,
//     borderRadius: 6,
//     backgroundColor: '#22D3EE',
//     borderWidth: 3,
//     borderColor: '#fff',
//     bottom: 12,
//     left: 45,
//   },
//   rightYAxis: {
//     width: 55,
//     height: 320,
//     justifyContent: 'space-between',
//     paddingLeft: 8,
//   },
//   yAxisTextRight: {
//     fontSize: 12,
//     color: '#6B7280',
//     textAlign: 'left',
//   },
// });











import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
} from 'react-native';
import Svg, {
  Rect,
  Line,
  Circle,
  Defs,
  LinearGradient,
  Stop,
} from 'react-native-svg';

const { width } = Dimensions.get('window');
const CARD_PADDING = 20;
const CHART_MARGIN_LEFT = 40;
const CHART_MARGIN_RIGHT = 60;
const CHART_HEIGHT = 200;
const CHART_WIDTH = width - CARD_PADDING * 2 - CHART_MARGIN_LEFT - CHART_MARGIN_RIGHT;

// Data
const data = [
  { month: 'Feb 2026', ordersCount: 8, orderValue: 750000 },
  { month: 'Mar 2026', ordersCount: 3, orderValue: 100000 },
];

const MAX_COUNT = 8;
const MAX_VALUE = 800000;
const VALUE_STEPS = [800000, 700000, 600000, 500000, 400000, 300000, 200000, 100000, 0];
const COUNT_STEPS = [8, 7, 6, 5, 4, 3, 2, 1, 0];

const BAR_WIDTH = CHART_WIDTH * 0.28;
const COL_WIDTH = CHART_WIDTH / 2;

function getBarX(index) {
  return index * COL_WIDTH + (COL_WIDTH - BAR_WIDTH) / 2;
}

function getBarHeight(count) {
  return (count / MAX_COUNT) * CHART_HEIGHT;
}

function getBarY(count) {
  return CHART_HEIGHT - getBarHeight(count);
}

function getDotY(value) {
  return CHART_HEIGHT - (value / MAX_VALUE) * CHART_HEIGHT;
}

export default function MonthlyOrdersCard() {
  // Line points for Order Value
  const dot1X = getBarX(0) + BAR_WIDTH / 2;
  const dot1Y = getDotY(data[0].orderValue);
  const dot2X = getBarX(1) + BAR_WIDTH / 2;
  const dot2Y = getDotY(data[1].orderValue);

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Monthly Orders</Text>
            <Text style={styles.subtitle}>Last 6 months — orders count & value</Text>
          </View>
          <View style={styles.badge}>
            <Text style={styles.badgeArrow}>↓ </Text>
            <Text style={styles.badgeText}>100% vs last month</Text>
          </View>
        </View>

        {/* Legend */}
        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#4ade80' }]} />
            <Text style={styles.legendText}>Orders Count</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#0d9488' }]} />
            <Text style={styles.legendText}>Order Value (PKR)</Text>
          </View>
        </View>

        {/* Chart Area */}
        <View style={styles.chartArea}>
          {/* Left Y-axis labels (count) */}
          <View style={styles.yAxisLeft}>
            {COUNT_STEPS.map((step, i) => (
              <Text key={i} style={styles.yAxisLabel}>
                {step}
              </Text>
            ))}
          </View>

          {/* SVG Chart */}
          <Svg
            width={CHART_WIDTH}
            height={CHART_HEIGHT}
            style={styles.svg}
          >
            <Defs>
              {/* Bar gradient Feb */}
              <LinearGradient id="barGradFeb" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor="#4ade80" stopOpacity="1" />
                <Stop offset="1" stopColor="#86efac" stopOpacity="0.7" />
              </LinearGradient>
              {/* Bar gradient Mar */}
              <LinearGradient id="barGradMar" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor="#4ade80" stopOpacity="0.9" />
                <Stop offset="1" stopColor="#bbf7d0" stopOpacity="0.5" />
              </LinearGradient>
            </Defs>

            {/* Horizontal grid lines */}
            {COUNT_STEPS.map((step, i) => {
              const y = (i / (COUNT_STEPS.length - 1)) * CHART_HEIGHT;
              return (
                <Line
                  key={i}
                  x1={0}
                  y1={y}
                  x2={CHART_WIDTH}
                  y2={y}
                  stroke="#e5e7eb"
                  strokeWidth="0.5"
                  strokeDasharray={i === COUNT_STEPS.length - 1 ? '' : ''}
                />
              );
            })}

            {/* Bar Feb 2026 */}
            <Rect
              x={getBarX(0)}
              y={getBarY(data[0].ordersCount)}
              width={BAR_WIDTH}
              height={getBarHeight(data[0].ordersCount)}
              fill="url(#barGradFeb)"
              rx={4}
            />

            {/* Bar Mar 2026 */}
            <Rect
              x={getBarX(1)}
              y={getBarY(data[1].ordersCount)}
              width={BAR_WIDTH}
              height={getBarHeight(data[1].ordersCount)}
              fill="url(#barGradMar)"
              rx={4}
            />

            {/* Line connecting order values */}
            <Line
              x1={dot1X}
              y1={dot1Y}
              x2={dot2X}
              y2={dot2Y}
              stroke="#0d9488"
              strokeWidth={2}
            />

            {/* Dot Feb */}
            <Circle cx={dot1X} cy={dot1Y} r={5} fill="#0d9488" />
            {/* Dot Mar */}
            <Circle cx={dot2X} cy={dot2Y} r={5} fill="#0d9488" />
          </Svg>

          {/* Right Y-axis labels (PKR value) */}
          <View style={styles.yAxisRight}>
            {VALUE_STEPS.map((step, i) => (
              <Text key={i} style={styles.yAxisRightLabel}>
                PKR {step === 0 ? '0k' : `${step / 1000}k`}
              </Text>
            ))}
          </View>
        </View>

        {/* X-axis labels */}
        <View style={styles.xAxis}>
          <View style={{ width: CHART_MARGIN_LEFT }} />
          <View style={{ width: CHART_WIDTH, flexDirection: 'row' }}>
            {data.map((d, i) => (
              <Text key={i} style={[styles.xAxisLabel, { width: COL_WIDTH }]}>
                {d.month}
              </Text>
            ))}
          </View>
          <View style={{ width: CHART_MARGIN_RIGHT }} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1f2e',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: CARD_PADDING,
    width: width-10,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 12,
    elevation: 6,
  },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111827',
  },
  subtitle: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 2,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fee2e2',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeArrow: {
    color: '#ef4444',
    fontSize: 12,
    fontWeight: '700',
  },
  badgeText: {
    color: '#ef4444',
    fontSize: 12,
    fontWeight: '600',
  },

  // Legend
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
    marginTop: 10,
    marginBottom: 12,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendText: {
    fontSize: 12,
    color: '#374151',
  },

  // Chart layout
  chartArea: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    width:"100%"
  },
  yAxisLeft: {
    width: CHART_MARGIN_LEFT,
    height: CHART_HEIGHT,
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  yAxisLabel: {
    fontSize: 10,
    color: '#9ca3af',
  },
  svg: {},
  yAxisRight: {
    width: CHART_MARGIN_RIGHT,
    height: CHART_HEIGHT,
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingLeft: 6,
  },
  yAxisRightLabel: {
    fontSize: 9,
    color: '#9ca3af',
  },

  // X-axis
  xAxis: {
    flexDirection: 'row',
    marginTop: 6,
  },
  xAxisLabel: {
    fontSize: 11,
    color: '#6b7280',
    textAlign: 'center',
  },
});