// // ProfileScreen.tsx
// import React, { useState, useEffect, useCallback } from 'react';
// import {View,Text,Image,TouchableOpacity,StyleSheet,ScrollView,ActivityIndicator,Alert,} from 'react-native';
// import  Feather from 'react-native-vector-icons/Feather';
// import  MaterialIcons from 'react-native-vector-icons/MaterialIcons';
// import Entypo from 'react-native-vector-icons/Entypo'
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import axios from 'axios';

// import { useSafeAreaInsets } from 'react-native-safe-area-context';
// import { useColorScheme } from 'react-native';
// import { lightTheme, darkTheme } from '../theme/theme';
// import { useFocusEffect } from '@react-navigation/native';

// const Profile = ({ navigation }) => {
//   const [profileData, setProfileData] = useState(null);
//   const [loading, setLoading] = useState(true);

//   const insets = useSafeAreaInsets();
//   const colorScheme = useColorScheme();
//   const theme = colorScheme === 'light' ? lightTheme : darkTheme;
//   const isDark = colorScheme === 'dark';

//   useFocusEffect(
//     useCallback(()=> {
//       fetchProfile();
//     },[])
//   )

//   const fetchProfile = async () => {
//     try {
//       setLoading(true);
//       const token = await AsyncStorage.getItem('authToken');

//       if (!token) {
//         navigation.replace('LoginScreen');
//         return;
//       }

//       const response = await axios.get('https://procurement.itwork.center/api/profile', {
//         headers: {
//           Authorization: `Bearer ${token}`,
//         },
//       });
//       console.log('This is the Profile APi',response.data.data);
//       setProfileData(response.data.data || null);
//     } catch (error) {
//       console.error(error);
//       Alert.alert('Error', error.message);
//       // Optional: logout on auth error
//       // await AsyncStorage.removeItem('authToken');
//       // navigation.replace('LoginScreen');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleLogout = async () => {
//     try {
//       Alert.alert(
//       'Log Out',
//       'Are you sure you want to log out?',
//       [
//         { text: 'Cancel', style: 'cancel' },
//         {
//           text: 'Log Out',
//           style: 'destructive',
//           onPress: async () => {
//             await AsyncStorage.multiRemove(['authToken', 'UserData']);
//             navigation.replace('LoginScreen');
//           },
//         },
//       ]
//     );
//       const token = await AsyncStorage.getItem('authToken');
//         if (!token) {
//           Alert.alert('Error','Token not Found')
//           return;
//         }

//       const response = await axios.post('https://procurement.itwork.center/api/logout',{
//         headers: {
//             Authorization: `Bearer ${token}`,
//           },
//       });
//       console.log(response.data);
//     } catch (error) {
//       console.log(error);
//     }
//   };

//   if (loading) {
//     return (
//       <View style={[styles.container,{backgroundColor:theme.background}]}>
//         <View style={styles.loadingContainer}>
//           <ActivityIndicator size="large" color={theme.header} />
//           <Text style={{color:theme.header}}>Loading...</Text>
//         </View>
//       </View>
//     );
//   } 
//   const { user, vendor_profile } = profileData ;
//   // const profilePic = vendor_profile?.profile_picture;
//   const profilePic = profileData?.vendor_profile?.profile_picture;

//   if (!profileData || profileData === null || Object.keys(profileData).length === 0) {
//     return (
//       <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.background }}>
//         <TouchableOpacity
//           style={{ justifyContent: 'center', backgroundColor:theme.tabbackgroung, padding: 10,borderRadius:10 }}
//           onPress={fetchProfile}>
//           <Text style={{ fontSize: 18, fontWeight: '500', textAlign: 'center',color:"#fff" }}>Reload</Text>
//         </TouchableOpacity>
//         <Text>Data not Fetched Correctly!</Text>
//       </View>
//     );
//   }

//   return (
//     <View style={[styles.container,{backgroundColor:theme.background,paddingTop:insets.top,paddingLeft:insets.left,paddingRight:insets.right}]}>
//       <ScrollView contentContainerStyle={styles.scrollContent}>
//         <View style={[styles.profileCard,{backgroundColor:theme.cardbg}]}>
//           <View style={styles.avatarContainer}>
//             {profilePic ? (
//               <Image source={{ uri: profilePic }} style={styles.avatar} />
//             ) : (
//               <Image source={require('../assets/pictures/avatar.png')} style={styles.avatar}/>
//             )}
//             <View style={styles.activeBadge}>
//               <View style={styles.activeDot} />
//               <Text style={styles.activeText}>active</Text>
//             </View>
//           </View>

//           <Text style={styles.nameText}>{user?.name || 'User'}</Text>
//           <Text style={styles.roleText}>
//             {vendor_profile?.organization?.name || 'N/A'}
//           </Text>
//           <Text style={styles.idText}>
//             {vendor_profile?.vendor_code || 'XXXXX'}
//           </Text>
//         </View>

//         <View style={[styles.menuContainer,{backgroundColor:theme.cardbg}]}>

//           <TouchableOpacity
//             style={styles.menuItem}
//             onPress={() => navigation.navigate('ProfileDetail',{profileData })}
//           >
//             <View style={styles.menuLeft}>
//               <Feather name="user" size={22} />
//               <Text style={styles.menuText}>My Profile</Text>
//             </View>
//             <MaterialIcons name="chevron-right" size={24} />
//           </TouchableOpacity>
 
//         </View>

//         <TouchableOpacity style={[styles.logoutButton,{backgroundColor: theme.cardbg,}]} onPress={handleLogout}>
//           <View style={{flexDirection:'row',justifyContent:"center",alignItems:'center',gap:10}}>
//             <Entypo name='log-out' size={30} color='#ff4d4d'/>
//             <Text style={styles.logoutText}>Log out</Text>
//           </View>
//         </TouchableOpacity>
//       </ScrollView>
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//   },
//   scrollContent: {
//     padding: 20,
//     paddingTop: 40,
//   },
//   profileCard: {
//     borderRadius: 16,
//     padding: 24,
//     alignItems: 'center',
//     marginBottom: 15,
//     elevation:5
//   },
//   avatarContainer: {
//     position: 'relative',
//     marginBottom: 16,
//   },
//   avatar: {
//     width: 110,
//     height: 110,
//     borderRadius: 55,
//     borderWidth: 1,
//   },
//   avatarPlaceholder: {
//     width: 110,
//     height: 110,
//     borderRadius: 55,
//     backgroundColor: '#333',
//     justifyContent: 'center',
//     alignItems: 'center',
//     borderWidth: 3,
//     borderColor: '#0066ff',
//   },
//   avatarInitial: {
//     fontSize: 48,
//     fontWeight: 'bold',
//     color: '#ffffff',
//   },
//   activeBadge: {
//     position: 'absolute',
//     top: 8,
//     right: -60,
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: '#1a3c34',
//     paddingHorizontal: 10,
//     paddingVertical: 4,
//     borderRadius: 12,
//     borderWidth: 1,
//     borderColor: '#2a6b5a',
//   },
//   activeDot: {
//     width: 10,
//     height: 10,
//     borderRadius: 5,
//     backgroundColor: '#2ecc71',
//     marginRight: 6,
//   },
//   activeText: {
//     color: '#2ecc71',
//     fontSize: 12,
//     fontWeight: '600',
//   },
//   nameText: {
//     fontSize: 24,
//     fontWeight: '700',
//     marginBottom: 4,
//   },
//   roleText: {
//     fontSize: 16,
//     color: '#888888',
//     marginBottom: 4,
//   },
//   idText: {
//     fontSize: 14,
//     color: '#888888',
//   },
//   menuContainer: {
//     borderRadius: 16,
//     overflow: 'hidden',
//     borderColor: '#333',
//     elevation:5
//   },
//   menuItem: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     paddingVertical: 18,
//     paddingHorizontal: 20,
//   },
//   menuLeft: {
//     flexDirection: 'row',
//     alignItems: 'center',
//   },
//   menuText: {
//     fontSize: 16,
//     marginLeft: 16,
//     fontWeight: '500',
//   },
//   logoutButton: {
//     paddingVertical: 18,
//     alignItems: 'center',
//     borderRadius:10,
//     marginTop:10,
//     elevation:5,
//     marginTop:40
//   },
//   logoutText: {
//     fontSize: 17,
//     fontWeight: '600',
//     color: '#ff4d4d',
//   },
//   loadingContainer: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   emptyContainer: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   emptyText: {
//     color: '#ffffff',
//     fontSize: 18,
//   },
// });

// export default Profile;




// ProfileScreen.tsx
import React, { useState, useEffect, useCallback } from 'react';
import {View,Text,Image,TouchableOpacity,StyleSheet,ScrollView,ActivityIndicator,Alert,} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Entypo from 'react-native-vector-icons/Entypo';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColorScheme } from 'react-native';
import { lightTheme, darkTheme } from '../theme/theme';
import { useFocusEffect } from '@react-navigation/native';

import NetInfo from '@react-native-community/netinfo';
import LottieView from 'lottie-react-native';

const Profile = ({ navigation }) => {
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);

  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'light' ? lightTheme : darkTheme;

  const [isConnected, setIsConnected] = useState(true);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsConnected(state.isConnected);
    });
    return () => unsubscribe();
  }, []);

  useFocusEffect(
    useCallback(() => {
      if(isConnected){fetchProfile();}
    }, [])
  );

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('authToken');

      if (!token) {
        navigation.replace('LoginScreen');
        return;
      }

      const response = await axios.get('https://procurement.itwork.center/api/profile', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      console.log('Profile API Response:', response.data.data);
      setProfileData(response.data.data || null);
    } catch (error) {
      console.error(error);
      // Alert.alert('Error', error?.response?.data?.message || error.message || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert(
      'Log Out',
      'Are you sure you want to log out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Log Out',
          style: 'destructive',
          onPress: async () => {
            try {
              const token = await AsyncStorage.getItem('authToken');
              if (token) {
                await axios.post('https://procurement.itwork.center/api/logout', {}, {
                  headers: { 
                    Authorization: `Bearer ${token}` 
                  },
                });
              }
            } catch (error) {
              console.log('Logout API error:', error);
            } finally {
              await AsyncStorage.multiRemove(['authToken', 'UserData']);
              navigation.replace('LoginScreen');
            }
          },
        },
      ]
    );
  };
 
  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.header} />
          <Text style={{ color: theme.header, marginTop: 10 }}>Loading...</Text>
        </View>
      </View>
    );
  }
 
  if (!profileData || Object.keys(profileData).length === 0) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.background }}>
        <TouchableOpacity
          style={{
            backgroundColor: theme.tabbackgroung || '#1e90ff',
            padding: 10,
            borderRadius: 10,
          }}
          onPress={fetchProfile}>
          <Text style={{ fontSize: 18, fontWeight: '600', color: '#fff' }}>Reload</Text>
        </TouchableOpacity>
        <Text style={{color: theme.header,}}>
          Failed to load data! Check your connection.
        </Text>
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
 
  const { user, vendor_profile } = profileData;
  const profilePic = vendor_profile?.profile_picture || null;
  console.log(vendor_profile?.profile_picture)

  return (
    <View style={[styles.container, { 
      backgroundColor: theme.background, 
      paddingTop: insets.top,
      paddingLeft: insets.left,
      paddingRight: insets.right 
    }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={[styles.profileCard, { backgroundColor: theme.cardbg }]}>
          <View style={styles.avatarContainer}>
            {profilePic ? (
              <Image source={{ uri: profilePic }} style={styles.avatar} />
            ) : (
              <Image source={require('../assets/pictures/avatar.png')} style={styles.avatar} />
            )}
            <View style={styles.activeBadge}>
              <View style={styles.activeDot} />
              <Text style={styles.activeText}>active</Text>
            </View>
          </View>

          <Text style={styles.nameText}>{user?.name || 'User'}</Text>
          <Text style={styles.roleText}>
            {vendor_profile?.organization?.name || 'N/A'}
          </Text>
          <Text style={styles.idText}>
            {vendor_profile?.vendor_code || 'XXXXX'}
          </Text>
        </View>

        <View style={[styles.menuContainer, { backgroundColor: theme.cardbg }]}>
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigation.navigate('ProfileDetail', { profileData })}
          >
            <View style={styles.menuLeft}>
              <Feather name="user" size={22} />
              <Text style={styles.menuText}>My Profile</Text>
            </View>
            <MaterialIcons name="chevron-right" size={24} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity 
          style={[styles.logoutButton, { backgroundColor: theme.cardbg }]} 
          onPress={handleLogout}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10 }}>
            <Entypo name="log-out" size={30} color="#ff4d4d" />
            <Text style={styles.logoutText}>Log out</Text>
          </View>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

export default Profile;

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: {
    padding: 20,
    paddingTop: 40,
  },
  profileCard: {
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 15,
    elevation: 5,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 1,
  },
  activeBadge: {
    position: 'absolute',
    top: 8,
    right: -60,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a3c34',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2a6b5a',
  },
  activeDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#2ecc71',
    marginRight: 6,
  },
  activeText: {
    color: '#2ecc71',
    fontSize: 12,
    fontWeight: '600',
  },
  nameText: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  roleText: {
    fontSize: 16,
    color: '#888888',
    marginBottom: 4,
  },
  idText: {
    fontSize: 14,
    color: '#888888',
  },
  menuContainer: {
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 5,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 18,
    paddingHorizontal: 20,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuText: {
    fontSize: 16,
    marginLeft: 16,
    fontWeight: '500',
  },
  logoutButton: {
    paddingVertical: 18,
    alignItems: 'center',
    borderRadius: 10,
    marginTop: 40,
    elevation: 5,
  },
  logoutText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#ff4d4d',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});