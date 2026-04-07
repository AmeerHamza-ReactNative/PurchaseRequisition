import React, { useEffect, useState } from 'react';
import {ActivityIndicator,ScrollView,StyleSheet,Text,TouchableOpacity,View,} from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColorScheme } from 'react-native';
import { lightTheme, darkTheme } from '../theme/theme';

const DetailScreen = ({ route, navigation }) => {
  const { id } = route.params;
  console.log(id);
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'light' ? lightTheme : darkTheme;

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  useEffect(() => {
    getDetails();
  }, []);

  const getDetails = async () => {
    const token = await AsyncStorage.getItem('authToken');
    try {
      const response = await axios.get(
        `https://procurement.itwork.center/api/vendor/rfq-requests/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'application/json',
          },
        }
      );
      setData(response.data?.data);
      console.log('RFQ Item Detail:',response.data.data)
    } catch (err) {
      console.log('API ERROR:', err?.response?.data || err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.loader, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.primary || '#16a34a'} />
      </View>
    );
  }

  if (!data) {
    return (
      <View style={[styles.loader, { backgroundColor: theme.background }]}>
        <Text style={{ color: theme.text }}>No data available</Text>
      </View>
    );
  }

  const rfqVendor = data?.rfq_vendor;
  const rfq = rfqVendor?.rfq_request;
  const quotation = rfqVendor?.quotation;
  const order = data?.sale_order;
  

  const formatDate = (dateStr) =>
    dateStr
      ? new Date(dateStr).toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })
      : '—';

  const isAccepted = quotation?.status?.toLowerCase() === 'accepted';
  const isPending = rfqVendor?.status?.toLowerCase() === 'pending';

  const handleSubmitQuotation = () => {
    navigation.navigate('SubmitQuotation', {
      id: id,
      rfqNumber: rfq?.rfq_number,
      itemName: rfq?.requisition_item?.item?.name || '—',
      requiredQuantity: rfq?.required_quantity,
      unit: rfq?.requisition_item?.unit || 'KG',
      deadline: rfq?.deadline_date,
      organization : data?.rfq_vendor?.rfq_request?.organization?.name,
    });
  };

  if (!data || data === null || Object.keys(data).length === 0) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.background }}>
        <TouchableOpacity
          style={{ justifyContent: 'center', backgroundColor:theme.tabbackgroung, padding: 10,borderRadius:10 }}
          onPress={getDetails}>
          <Text style={{ fontSize: 18, fontWeight: '500', textAlign: 'center',color:"#fff" }}>Reload</Text>
        </TouchableOpacity>
        <Text style={{color:theme.header}}>Data not Fetched Correctly! Check your connection.</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#0f172a', paddingTop: insets.top }}>
      <LinearGradient
        colors={['#166534', '#16a34a']}
        style={styles.topHeader}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <MaterialIcons name="arrow-back" size={26} color="#fff" />
        </TouchableOpacity>

        <View style={styles.headerContent}>
          <MaterialCommunityIcons name="file-document-outline" size={36} color="#fff" />
          <View style={{ marginLeft: 12 }}>
            <Text style={styles.headerMainTitle}>RFQ Request Details</Text>
            <View style={styles.headerRow}>
              <Text style={styles.headerTitle}>{rfq?.rfq_number || '—'}</Text>
              <View style={styles.verticalDivider} />
              <Text style={styles.headerDate}>{formatDate(rfq?.rfq_date)}</Text>
            </View>
          </View>
        </View>
      </LinearGradient>

      <ScrollView style={styles.scrollContent} contentContainerStyle={{ padding: 16 }}>
        {isAccepted && (
          <LinearGradient
            colors={['#166534', '#22c55e']}
            style={styles.successBanner}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <MaterialCommunityIcons name="trophy" size={28} color="#fff" />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.successTitle}>
                Congratulations! Your Quotation Has Been Accepted!
              </Text>
              <Text style={styles.successSubtitle}>
                Please review the Purchase Order below and proceed with delivery arrangements.
              </Text>
            </View>
          </LinearGradient>
        )}
          {!isAccepted && !isPending && (
          <LinearGradient
            colors={['#1f3c64', '#2460e2']}
            style={styles.successBanner}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <MaterialCommunityIcons name="timer-sand" size={28} color="#fff" />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.successTitle}>
                Quotation Under Review
              </Text>
              <Text style={styles.successSubtitle}>
                Your Quotation is currently being reviewed.You will be notified once the decision will be made.
              </Text>
            </View>
          </LinearGradient>
        )}

        {isPending && (
          <View style={styles.actionCard}>
            <LinearGradient
              colors={['#c2410c', '#f59e0b']}
              style={styles.actionHeader}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <MaterialCommunityIcons name="alert-circle" size={22} color="#fff" />
              <Text style={styles.actionTitle}>Action Required: Quotation Not Submitted</Text>
            </LinearGradient>

            <View style={styles.actionBody}>
              <Text style={styles.actionText}>
                Deadline: <Text style={{ color: '#f59e0b' }}>{formatDate(rfq?.deadline_date)}</Text> — Please submit your quote before the deadline.
              </Text>

              <TouchableOpacity style={styles.submitButton} onPress={handleSubmitQuotation}>
                <MaterialCommunityIcons name="plus" size={20} color="#fff" />
                <Text style={styles.submitButtonText}>Submit Quotation Now</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
 
        {order && (
          <View style={styles.card}>
            <LinearGradient
              colors={['#166534', '#16a34a']}
              style={styles.cardHeader}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View style={styles.cardHeaderLeft}>
                <MaterialCommunityIcons name="file-document-multiple" size={35} color="#fff" />
                <View>
                  <Text style={styles.cardHeaderTitle}>
                    Purchase Order — {order.sale_order_number}
                  </Text>
                  <View style={styles.statusBadgeOrange}>
                    <Text style={styles.statusText}>{order.status?.toUpperCase()}</Text>
                  </View>
                </View>
              </View>
            </LinearGradient>

            <View style={styles.cardBody}>
              <View style={styles.row}>
                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>PURCHASE ORDER NUMBER</Text>
                  <Text style={styles.fieldValue}>{order.sale_order_number}</Text>
                </View>
                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>ORDER DATE</Text>
                  <Text style={styles.fieldValue}>{formatDate(order.ordered_at || order.created_at)}</Text>
                </View>
                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>STATUS</Text>
                  <View style={styles.statusBadgeOrangeSmall}>
                    <Text style={styles.statusTextSmall}>{order.status}</Text>
                  </View>
                </View>
              </View>

              <View style={styles.row}>
                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>PAYMENT TERMS</Text>
                  <Text style={styles.fieldValueBlue}>{order.payment_terms}</Text>
                </View>
                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>DELIVERY WITHIN</Text>
                  <View style={styles.deliveryRow}>
                    <MaterialCommunityIcons name="truck-fast" size={16} color="#4ade80" />
                    <Text style={styles.fieldValue}> {order.delivery_days} days</Text>
                  </View>
                </View>
                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>TOTAL ORDER VALUE</Text>
                  <Text style={styles.fieldValue}>PKR {Number(order.total_amount).toLocaleString()}</Text>
                </View>
              </View>

              <Text style={styles.sectionSubTitle}>ORDER ITEMS</Text>
              <View style={styles.divider} />

              <ScrollView horizontal showsHorizontalScrollIndicator={true}>
                <View>
                  <View style={styles.tableHeader}>
                    <View style={{ width: 100 }}>
                      <Text style={styles.tableCol}>ITEM</Text>
                    </View>
                    <View style={{ width: 110 }}>
                      <Text style={styles.tableCol}>REQUIRED QTY</Text>
                    </View>
                    <View style={{ width: 100 }}>
                      <Text style={styles.tableCol}>YOUR QTY</Text>
                    </View>
                    <View style={{ width: 120 }}>
                      <Text style={styles.tableCol}>UNIT PRICE (PKR)</Text>
                    </View>
                    <View style={{ width: 140 }}>
                      <Text style={styles.tableCol}>TOTAL (PKR)</Text>
                    </View>
                  </View>

                  {order.items?.map((item) => (
                    <View key={item.id} style={styles.tableRow}>
                      <View style={{ width: 100 }}>
                        <Text style={styles.tableCell}>{item.item?.name || '—'}</Text>
                      </View>
                      <View style={{ width: 110 }}>
                        <Text style={styles.tableCell}>{item.required_quantity}</Text>
                      </View>
                      <View style={{ width: 100 }}>
                        <Text style={styles.tableCell}>{item.vendor_quantity}</Text>
                      </View>
                      <View style={{ width: 120 }}>
                        <Text style={styles.tableCell}>{Number(item.unit_price).toLocaleString()}</Text>
                      </View>
                      <View style={{ width: 140 }}>
                        <Text style={styles.tableCell}>{Number(item.total_price).toLocaleString()}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              </ScrollView>

              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Total Order Value:</Text>
                <Text style={styles.totalValue}>PKR {Number(order.total_amount).toLocaleString()}</Text>
              </View>
            </View>
          </View>
        )}

         
        {rfq && (
          <View style={styles.card}>
            <LinearGradient
              colors={['#06513d', '#0eb27c']}
              style={styles.cardHeaderSimple}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <MaterialCommunityIcons name="information" size={20} color="#fff" />
              <Text style={styles.cardHeaderTitle}>RFQ Information</Text>
              <View
                style={[
                  styles.statusBadgeHeader,
                  isPending ? styles.statusPending : styles.statusActive,
                ]}
              >
                <Text
                  style={[
                    styles.statusSmall,
                    isPending ? { color: '#7c2d12' } : { color: '#14532d' },
                  ]}
                >
                  {rfqVendor.status ? rfqVendor.status.charAt(0).toUpperCase() + rfqVendor.status.slice(1) : '—'}
                </Text>
              </View>
            </LinearGradient>

            <View style={styles.cardBody}>
              <View style={styles.row}>
                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>RFQ NUMBER</Text>
                  <Text style={styles.fieldValue}>{rfq.rfq_number}</Text>
                </View>
                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>ORGANIZATION</Text>
                  <Text style={styles.fieldValue}>{rfq.organization?.name || '—'}</Text>
                </View>
              </View>

              <View style={styles.row}>
                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>RFQ DATE</Text>
                  <Text style={styles.fieldValue}>{formatDate(rfq.rfq_date)}</Text>
                </View>
                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>DEADLINE</Text>
                  <View style={styles.row}>
                    <Text style={styles.fieldValue}>{formatDate(rfq.deadline_date)}</Text>
                    <View style={styles.statusBadgeGreenTiny}>
                      <Text style={styles.statusTiny}>Active</Text>
                    </View>
                  </View>
                </View>
              </View>

              <View style={styles.row}>
                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>ITEM</Text>
                  <Text style={styles.fieldValue}>{rfq.requisition_item?.item?.name || '—'}</Text>
                </View>
                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>REQUIRED QUANTITY</Text>
                  <Text style={styles.fieldValue}>{rfq.required_quantity}</Text>
                </View>
                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>UNIT OF MEASURE</Text>
                  <Text style={styles.fieldValue}>{rfq.requisition_item?.unit || '—'}</Text>
                </View>
              </View>
            </View>
          </View>
        )}

         
        {quotation && (
          <View style={styles.card}>
            <LinearGradient
              colors={['#13504c', '#14b1a1']}
              style={styles.cardHeaderSimple}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <MaterialCommunityIcons name="file-check" size={20} color="#fff" />
              <Text style={styles.cardHeaderTitle}>Your Quotation</Text>
              <View style={styles.statusBadgeGreenSmall}>
                <Text style={styles.statusTextSmall}>
                  {quotation.status?.charAt(0).toUpperCase() + quotation.status?.slice(1)}
                </Text>
              </View>
            </LinearGradient>

            <View style={styles.cardBody}>
              <View style={styles.row}>
                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>PRICE / UNIT</Text>
                  <Text style={styles.fieldValue}>PKR {Number(quotation.quoted_price).toLocaleString()}</Text>
                </View>
                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>VENDOR QUANTITY</Text>
                  <Text style={styles.fieldValue}>
                    {quotation.vendor_qty} <Text style={{ color: '#86efac' }}>(Exact)</Text>
                  </Text>
                </View>
              </View>

              <View style={styles.row}>
                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>TOTAL AMOUNT</Text>
                  <Text style={styles.fieldValue}>PKR {Number(quotation.total_amount).toLocaleString()}</Text>
                </View>
                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>DELIVERY DAYS</Text>
                  <View style={styles.deliveryRow}>
                    <MaterialCommunityIcons name="truck-fast" size={16} color="#4ade80" />
                    <Text style={styles.fieldValue}> {quotation.delivery_days} days</Text>
                  </View>
                </View>
              </View>

              <View style={styles.row}>
                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>PAYMENT TERMS</Text>
                  <Text style={styles.fieldValueBlue}>{quotation.payment_terms}</Text>
                </View>
                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>SUBMITTED DATE</Text>
                  <Text style={styles.fieldValue}>{formatDate(quotation.submitted_date)}</Text>
                </View>
              </View>

              {quotation.notes && (
                <View style={styles.fieldFull}>
                  <Text style={styles.fieldLabel}>YOUR NOTES</Text>
                  <Text style={styles.fieldValue}>{quotation.notes}</Text>
                </View>
              )}
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

export default DetailScreen;

const styles = StyleSheet.create({
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  backButton: {
    marginRight: 16,
  },
  headerContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerMainTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerTitle: {
    color: '#d1fae5',
    fontSize: 15,
    fontWeight: '600',
  },
  headerDate: {
    color: '#d1fae5',
    fontSize: 14,
  },
  verticalDivider: {
    height: 20,
    width: 1.5,
    backgroundColor: '#d1fae5',
  },
  scrollContent: {
    flex: 1,
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  successTitle: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
  },
  successSubtitle: {
    color: '#d1fae5',
    fontSize: 13,
    marginTop: 4,
  },
  card: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#334155',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  cardHeaderSimple: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  cardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  cardHeaderTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  statusText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  cardBody: {
    padding: 16,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
    gap: 12,
  },
  field: {
    flex: 1,
    minWidth: '30%',
    borderWidth: 1.5,
    borderColor: '#334155',
    borderRadius: 8,
    padding: 10,
    backgroundColor: '#0f172a',
  },
  fieldFull: {
    marginTop: 8,
    borderWidth: 1.5,
    borderColor: '#334155',
    borderRadius: 8,
    padding: 10,
    backgroundColor: '#0f172a',
  },
  fieldLabel: {
    color: '#94a3b8',
    fontSize: 12,
    marginBottom: 4,
  },
  fieldValue: {
    color: '#f1f5f9',
    fontSize: 14,
    fontWeight: '600',
  },
  fieldValueBlue: {
    color: '#93c5fd',
    fontSize: 14,
    fontWeight: '600',
  },
  statusBadgeOrange: {
    backgroundColor: '#f59e0b',
    paddingHorizontal: 5,
    paddingVertical: 6,
    borderRadius: 20,
    minWidth: 100,
    maxWidth: 200,
    alignItems: 'center',
    marginTop: 7,
  },
  statusBadgeOrangeSmall: {
    backgroundColor: '#f59e0b30',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  statusTextSmall: {
    color: '#86efac',
    fontSize: 12,
    fontWeight: '600',
  },
  statusBadgeGreenSmall: {
    backgroundColor: '#22c55e40',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
    marginLeft: 'auto',
    borderWidth: 1,
    borderColor: '#86efac',
  },
  statusBadgeHeader: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginLeft: 'auto',
  },
  statusPending: {
    backgroundColor: '#fed7aa',
    borderColor: '#f97316',
    borderWidth: 1,
  },
  statusActive: {
    backgroundColor: '#bbf7d0',
    borderColor: '#22c55e',
    borderWidth: 1,
  },
  statusSmall: {
    fontSize: 12,
    fontWeight: '700',
  },
  statusBadgeGreenTiny: {
    backgroundColor: '#22c55e30',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    marginLeft: 8,
  },
  statusTiny: {
    color: '#86efac',
    fontSize: 11,
    fontWeight: '600',
  },
  deliveryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  divider: {
    height: 1,
    backgroundColor: '#334155',
    marginVertical: 12,
  },
  sectionSubTitle: {
    color: '#e2e8f0',
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 8,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f0fdf4',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  tableCol: {
    color: '#166c85',
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  tableCell: {
    color: '#e2e8f0',
    fontSize: 13,
    textAlign: 'center',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#334155',
  },
  totalLabel: {
    color: '#e2e8f0',
    fontSize: 15,
    fontWeight: '700',
  },
  totalValue: {
    color: '#fbbf24',
    fontSize: 16,
    fontWeight: '700',
  },
  actionCard: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    marginBottom: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#f59e0b50',
  },
  actionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  actionTitle: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
  actionBody: {
    padding: 16,
    paddingTop: 12,
  },
  actionText: {
    color: '#e2e8f0',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#16a34a',
    paddingVertical: 14,
    borderRadius: 10,
    gap: 8,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
});