import React, { useState, useEffect } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const paymentOptions = [
  { label: 'Select Terms', value: '' },
  { label: 'Immediate Payment', value: 'Immediate Payment' },
  { label: 'Net 7 Days', value: 'Net 7 Days' },
  { label: 'Net 15 Days', value: 'Net 15 Days' },
  { label: 'Net 30 Days', value: 'Net 30 Days' },
  { label: 'Net 45 Days', value: 'Net 45 Days' },
  { label: 'Net 60 Days', value: 'Net 60 Days' },
  { label: 'Net 90 Days', value: 'Net 90 Days' },
  { label: '50% Advance, 50% Delivery', value: '50% Advance, 50% Delivery' },
  { label: '100% Advance', value: '100% Advance' },
  { label: 'Cash on Delivery (COD)', value: 'Cash on Delivery (COD)' },
  { label: 'Letter of Credit (LC)', value: 'Letter of Credit (LC)' },
  { label: 'Other Terms', value: 'Other Terms' },
];

const SubmitQuotation = ({ navigation, route }) => {
  const { id, rfqNumber, itemName, requiredQuantity, unit, deadline, organization } = route.params || {};

  console.log('SubmitQuotation Params:', { id, rfqNumber, itemName, requiredQuantity, unit, deadline, organization });

  const insets = useSafeAreaInsets();

  const [quotedPrice, setQuotedPrice] = useState('');
  const [vendorQty, setVendorQty] = useState(requiredQuantity?.toString() || '');
  const [paymentTerms, setPaymentTerms] = useState('');
  const [deliveryDays, setDeliveryDays] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
 
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const isDeadlinePassed = deadline ? new Date(deadline) < today : false;
 
  useEffect(() => {
    if (requiredQuantity) {
      setVendorQty(requiredQuantity.toString());
    }
  }, [requiredQuantity]);

  const validate = () => {
    const newErrors = {};

    if (!quotedPrice.trim() || isNaN(Number(quotedPrice)) || Number(quotedPrice) <= 0) {
      newErrors.quotedPrice = 'Valid price > 0 required';
    }
    if (!vendorQty.trim() || isNaN(Number(vendorQty)) || Number(vendorQty) <= 0) {
      newErrors.vendorQty = 'Valid quantity required';
    }
    if (!paymentTerms) newErrors.paymentTerms = 'Payment terms required';
    if (!deliveryDays.trim() || isNaN(Number(deliveryDays)) || Number(deliveryDays) < 1) {
      newErrors.deliveryDays = 'Valid days ≥ 1 required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const submitQuotation = async () => {
    if (!id) {
      Alert.alert('Error', 'Missing RFQ ID. Please go back and try again.');
      return;
    }

    if (isDeadlinePassed) {
      Alert.alert('Deadline Passed', 'You cannot submit a quotation after the deadline has passed.');
      return;
    }

    if (!validate()) {
      Alert.alert('Please fix the errors', 'Check the highlighted fields.');
      return;
    }

    setLoading(true);

    try {
      const token = await AsyncStorage.getItem('authToken');

      const payload = {
        quoted_price: Number(quotedPrice),
        vendor_qty: Number(vendorQty),
        payment_terms: paymentTerms,
        delivery_days: Number(deliveryDays),
        notes: notes.trim() || null,
      };

      await axios.post(
        `https://procurement.itwork.center/api/vendor/rfq-requests/${id}/quotation`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
        }
      );

      Alert.alert('Success', 'Quotation submitted successfully!', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      const errMsg =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error.message ||
        'Failed to submit quotation. Please try again.';

      console.log('Submission Error:', error?.response?.data || error);
      Alert.alert('Submission Failed', errMsg);
    } finally {
      setLoading(false);
    }
  };

  const hasError = (field) => !!errors[field];

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <LinearGradient
        colors={['#166534', '#16a34a']}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <MaterialIcons name="arrow-back" size={26} color="#fff" />
        </TouchableOpacity>

        <View style={styles.headerContent}>
          <MaterialCommunityIcons name="file-send-outline" size={32} color="#fff" />
          <View style={{ marginLeft: 12 }}>
            <Text style={styles.headerTitle}>Submit Your Quotation</Text>
            <Text style={styles.headerSubtitle}>
              RFQ #{rfqNumber || '—'} • Deadline:{' '}
              {deadline ? new Date(deadline).toLocaleDateString('en-GB') : '—'}
            </Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView style={styles.scroll} contentContainerStyle={{ padding: 16 }}>
         
        <View style={styles.card}>
          <LinearGradient
            colors={['#06513d', '#0eb27c']}
            style={styles.cardHeader}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <MaterialCommunityIcons name="information-outline" size={20} color="#fff" />
            <Text style={styles.cardHeaderTitle}>RFQ Summary</Text>
          </LinearGradient>

          <View style={styles.cardBody}>
            <View style={styles.row}>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>RFQ NUMBER</Text>
                <Text style={styles.fieldValue}>#{rfqNumber || '—'}</Text>
              </View>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>ITEM</Text>
                <Text style={styles.fieldValue}>{itemName || '—'}</Text>
              </View>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>ORGANIZATION</Text>
                <Text style={styles.fieldValue}>{organization || '—'}</Text>
              </View>
            </View>

            <View style={styles.row}>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>REQUIRED QTY</Text>
                <Text style={styles.fieldValue}>
                  {requiredQuantity || '—'} {unit}
                </Text>
              </View>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>UNIT</Text>
                <Text style={styles.fieldValue}>{unit || '—'}</Text>
              </View>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>DEADLINE</Text>
                <Text style={[styles.fieldValue, { color: '#fbbf24' }]}>
                  {deadline ? new Date(deadline).toLocaleDateString('en-GB') : '—'}
                </Text>
              </View>
            </View>
          </View>
        </View>
 
        {isDeadlinePassed && (
          <View style={styles.deadlinePassedCard}>
            <View style={styles.deadlinePassedContent}>
              <MaterialCommunityIcons name="alert-circle" size={24} color="#ef4444" />
              <Text style={styles.deadlinePassedText}>
                Deadline has passed. You cannot submit a quotation.
              </Text>
            </View>
          </View>
        )}
 
        {!isDeadlinePassed && (
          <View>
            <View style={styles.card}>
              <LinearGradient
                colors={['#13504c', '#14b1a1']}
                style={styles.cardHeader}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <MaterialCommunityIcons name="file-edit-outline" size={20} color="#fff" />
                <Text style={styles.cardHeaderTitle}>Quotation Details</Text>
              </LinearGradient>

              <View style={styles.cardBody}>
                 
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>
                    Quoted Price (per unit) <Text style={{ color: '#ff0000' }}>*</Text>
                  </Text>
                  <View style={[styles.priceWrapper, hasError('quotedPrice') && styles.inputError]}>
                    <Text style={styles.currency}>PKR</Text>
                    <TextInput
                      style={styles.input}
                      value={quotedPrice}
                      onChangeText={setQuotedPrice}
                      keyboardType="decimal-pad"
                      placeholder="0.00"
                      placeholderTextColor="#94a3b8"
                    />
                  </View>
                  {hasError('quotedPrice') && <Text style={styles.errorText}>{errors.quotedPrice}</Text>}
                </View>
 
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>
                    Vendor Quantity <Text style={{ color: '#ff0000' }}>*</Text>
                  </Text>
                  <View style={[styles.inputWrapper, hasError('vendorQty') && styles.inputError]}>
                    <TextInput
                      style={styles.input}
                      value={vendorQty}
                      onChangeText={setVendorQty}
                      keyboardType="decimal-pad"
                      placeholder="111.00"
                    />
                    <Text style={styles.unit}>{unit || 'KG'}</Text>
                  </View>
                  {hasError('vendorQty') && <Text style={styles.errorText}>{errors.vendorQty}</Text>}
                  <Text style={styles.hint}>Required: {requiredQuantity || '—'}</Text>
                </View>
 
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>
                    Payment Terms <Text style={{ color: '#ff0000' }}>*</Text>
                  </Text>
                  <View style={[styles.pickerWrapper, hasError('paymentTerms') && styles.inputError]}>
                    <Picker
                      selectedValue={paymentTerms}
                      onValueChange={setPaymentTerms}
                      style={styles.picker}
                      dropdownIconColor="#4ade80"
                    >
                      {paymentOptions.map((opt) => (
                        <Picker.Item key={opt.value} label={opt.label} value={opt.value} />
                      ))}
                    </Picker>
                  </View>
                  {hasError('paymentTerms') && <Text style={styles.errorText}>{errors.paymentTerms}</Text>}
                </View>
 
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>
                    Delivery Days <Text style={{ color: '#ff0000' }}>*</Text>
                  </Text>
                  <View style={[styles.inputWrapper, hasError('deliveryDays') && styles.inputError]}>
                    <TextInput
                      style={styles.input}
                      value={deliveryDays}
                      onChangeText={setDeliveryDays}
                      keyboardType="number-pad"
                      placeholder="e.g. 15"
                    />
                    <View style={{ justifyContent: 'center', alignItems: 'center', padding: 10 }}>
                      <MaterialCommunityIcons name="truck-fast" size={20} color="#4ade80" />
                    </View>
                  </View>
                  {hasError('deliveryDays') && <Text style={styles.errorText}>{errors.deliveryDays}</Text>}
                </View>
 
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Notes / Additional Information</Text>
                  <View style={styles.noteView}>
                    <TextInput
                      style={[styles.input, styles.textArea]}
                      value={notes}
                      onChangeText={setNotes}
                      multiline
                      numberOfLines={4}
                      placeholder="Enter any additional notes, special terms, or conditions..."
                      placeholderTextColor="#94a3b8"
                      textAlignVertical="top"
                    />
                  </View>
                </View>
              </View>
            </View> 
            <TouchableOpacity
              style={[styles.submitButton, loading && styles.disabledButton]}
              onPress={submitQuotation}
              disabled={loading || isDeadlinePassed}
            >
              <LinearGradient
                colors={loading || isDeadlinePassed ? ['#4b5563', '#6b7280'] : ['#16a34a', '#22c55e']}
                style={styles.gradientButton}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <>
                    <MaterialCommunityIcons name="send" size={20} color="#fff" />
                    <Text style={styles.buttonText}>Submit Quotation</Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity style={styles.cancelButton} onPress={() => navigation.goBack()}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

export default SubmitQuotation;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  backBtn: { marginRight: 16 },
  headerContent: { flexDirection: 'row', alignItems: 'center' },
  headerTitle: { color: '#fff', fontSize: 19, fontWeight: '700' },
  headerSubtitle: { color: '#d1fae5', fontSize: 13, marginTop: 3 },
  scroll: { flex: 1 },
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
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  cardHeaderTitle: { color: '#fff', fontSize: 16, fontWeight: '700' },
  cardBody: { padding: 16 },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 8,
  },
  field: {
    flex: 1,
    minWidth: '30%',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#334155',
    backgroundColor: '#0f172a',
  },
  fieldLabel: { color: '#94a3b8', fontSize: 12, marginBottom: 4 },
  fieldValue: { color: '#f1f5f9', fontSize: 14, fontWeight: '600' },
  hint: { color: '#94a3b8', fontSize: 11, marginTop: 4 },

  deadlinePassedCard: {
    backgroundColor: '#450a0a',
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#ef4444',
    padding: 16,
  },
  deadlinePassedContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  deadlinePassedText: {
    color: '#ef4444',
    fontSize: 15,
    fontWeight: '600',
    flex: 1,
  },

  inputGroup: { marginBottom: 20 },
  inputLabel: { color: '#e2e8f0', fontSize: 14, fontWeight: '600', marginBottom: 6 },

  priceWrapper: {
    flexDirection: 'row',
    borderWidth: 1.5,
    borderColor: '#334155',
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#0f172a',
  },
  currency: {
    backgroundColor: '#1e293b',
    color: '#94a3b8',
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
    fontWeight: '600',
    borderRightWidth: 1.5,
    borderRightColor: '#334155',
  },

  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#334155',
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#0f172a',
  },
  unit: {
    backgroundColor: '#1e293b',
    color: '#94a3b8',
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
    borderLeftWidth: 1.5,
    borderLeftColor: '#334155',
  },

  pickerWrapper: {
    borderWidth: 1.5,
    borderColor: '#334155',
    borderRadius: 10,
    backgroundColor: '#0f172a',
    overflow: 'hidden',
  },
  picker: {
    color: '#f1f5f9',
    paddingHorizontal: 10,
  },

  input: {
    flex: 1,
    color: '#f1f5f9',
    fontSize: 15,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  noteView: {
    borderWidth: 1,
    padding: 5,
    borderColor: '#334155',
    borderRadius: 10,
    backgroundColor: '#0f172a',
  },
  textArea: { minHeight: 100, textAlignVertical: 'top' },

  inputError: { borderColor: '#ef4444', borderWidth: 2 },
  errorText: { color: '#ef4444', fontSize: 12, marginTop: 4 },

  submitButton: { marginTop: 12, borderRadius: 12, overflow: 'hidden' },
  disabledButton: { opacity: 0.6 },
  gradientButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 10,
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },

  cancelButton: {
    marginTop: 16,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#ef4444',
    alignItems: 'center',
  },
  cancelText: { color: '#ef4444', fontSize: 16, fontWeight: '700' },
});