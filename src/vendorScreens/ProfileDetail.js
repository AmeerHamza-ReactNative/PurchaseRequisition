import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons'
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColorScheme } from 'react-native';
import { lightTheme, darkTheme } from '../theme/theme';

const ProfileDetail = ({ route,navigation }) => {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'light' ? lightTheme : darkTheme;
  const { profileData } = route.params;
  const { user, vendor_profile } = profileData;
  const bank = vendor_profile?.bank_detail;

  const [activeTab, setActiveTab] = useState('personal');

  const InfoCard = ({ icon, label, value, iconBg }) => {
    return (
      <View style={styles.card}>
        <View style={[styles.iconBox, { backgroundColor: iconBg }]}>
          {icon}
        </View>

        <View style={{ flex: 1 }}>
          <Text style={styles.label}>{label}</Text>
          <Text style={styles.value}>{value || 'N/A'}</Text>
        </View>
      </View>
    );
  };

  return (
  <View style={[styles.main,{paddingTop:insets.top,paddingLeft:insets.left,paddingRight:insets.right,backgroundColor:theme.background,}]}>
    <View style={{flex:1,padding:10}}>

      <TouchableOpacity style={{paddingTop:10}} onPress={()=> navigation.goBack()}>
        <MaterialIcons name="arrow-back" size={28} color={theme.backicon} />
      </TouchableOpacity>
      
      <Text style={[styles.header,{color:theme.header}]}>Profile Details</Text>
      <View style={styles.tabWrapper}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'personal' && styles.activeTab]}
            onPress={() => setActiveTab('personal')}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === 'personal' && styles.activeTabText,
              ]}
            >
              Personal
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, activeTab === 'bank' && styles.activeTab]}
            onPress={() => setActiveTab('bank')}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === 'bank' && styles.activeTabText,
              ]}
            >
              Bank Details
            </Text>
          </TouchableOpacity>
        </View>
      <ScrollView style={[styles.container,{backgroundColor:theme.background}]} showsVerticalScrollIndicator={false}>
  
        {activeTab === 'personal' && (
          <View>
            <InfoCard
              label="Vendor Code"
              value={vendor_profile?.vendor_code}
              icon={<Feather name="hash" size={18} color="#fff" />}
              iconBg="#16a34a"
            />

            <InfoCard
              label="Name"
              value={user?.name}
              icon={<Feather name="user" size={18} color="#fff" />}
              iconBg="#2563eb"
            />

            <InfoCard
              label="CNIC"
              value={vendor_profile?.cnic}
              icon={
                <MaterialCommunityIcons
                  name="card-account-details"
                  size={18}
                  color="#fff"
                />
              }
              iconBg="#7c3aed"
            />

            <InfoCard
              label="Email"
              value={user?.email}
              icon={
                <MaterialCommunityIcons
                  name="email-outline"
                  size={18}
                  color="#fff"
                />
              }
              iconBg="#0891b2"
            />

            <InfoCard
              label="Postal Code"
              value={vendor_profile?.postal_code}
              icon={
                <MaterialCommunityIcons
                  name="map-marker-outline"
                  size={18}
                  color="#fff"
                />
              }
              iconBg="#f59e0b"
            />

            <InfoCard
              label="Contact"
              value={vendor_profile?.phone}
              icon={<Feather name="phone" size={18} color="#fff" />}
              iconBg="#0d9488"
            />

            <InfoCard
              label="Emergency Contact"
              value={vendor_profile?.emergency_phone}
              icon={<Feather name="phone-call" size={18} color="#fff" />}
              iconBg="#dc2626"
            />

            <InfoCard
              label="Address"
              value={vendor_profile?.complete_address}
              icon={<Feather name="map-pin" size={18} color="#fff" />}
              iconBg="#475569"
            />

            <InfoCard
              label="Organization"
              value={vendor_profile?.organization?.name}
              icon={<FontAwesome name="building-o" size={18} color="#fff" />}
              iconBg="#6366f1"
            />
          </View>
        )}

        {activeTab === 'bank' && (
          <View>
            <InfoCard
              label="Bank Name"
              value={bank?.bank_name}
              icon={<Feather name="credit-card" size={18} color="#fff" />}
              iconBg="#16a34a"
            />

            <InfoCard
              label="Account Title"
              value={bank?.account_title}
              icon={<Feather name="user" size={18} color="#fff" />}
              iconBg="#2563eb"
            />

            <InfoCard
              label="Account Number"
              value={bank?.account_number}
              icon={
                <MaterialCommunityIcons
                  name="bank-outline"
                  size={18}
                  color="#fff"
                />
              }
              iconBg="#7c3aed"
            />

            <InfoCard
              label="IBAN"
              value={bank?.iban}
              icon={
                <MaterialCommunityIcons name="bank" size={18} color="#fff" />
              }
              iconBg="#0891b2"
            />

            <InfoCard
              label="Branch Name"
              value={bank?.branch_name}
              icon={<Feather name="home" size={18} color="#fff" />}
              iconBg="#f59e0b"
            />

            <InfoCard
              label="Branch Code"
              value={bank?.branch_code}
              icon={<Feather name="hash" size={18} color="#fff" />}
              iconBg="#0d9488"
            />

            <InfoCard
              label="Status"
              value={bank?.status}
              icon={<Feather name="check-circle" size={18} color="#fff" />}
              iconBg="#22c55e"
            />
          </View>
        )}
      </ScrollView>
    </View>
  </View>
  );
};

export default ProfileDetail;

const styles = StyleSheet.create({
  main:{
    flex:1
  },
  container: {
    flex: 1,
    paddingHorizontal:10,
    paddingBottom:40
  },

  header: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 20,
    alignSelf: 'center',
  },

  tabWrapper: {
    flexDirection: 'row',
    backgroundColor: '#e2e8f0',
    borderRadius: 12,
    marginBottom: 20,
    padding: 4,
  },

  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 10,
  },

  activeTab: {
    backgroundColor: '#ffffff',
  },

  tabText: {
    color: '#64748b',
    fontWeight: '600',
  },

  activeTabText: {
    color: '#2563eb',
  },

  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e2e8f0',
    padding: 16,
    borderRadius: 14,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },

  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },

  label: {
    fontSize: 12,
    color: '#64748b',
  },

  value: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0f172a',
    marginTop: 2,
  },
});