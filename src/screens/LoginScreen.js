import React, { useEffect, useState } from 'react';
import {View,Text,TextInput,TouchableOpacity,StyleSheet,KeyboardAvoidingView,Platform,ScrollView,ActivityIndicator,Alert,Image,} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import Feather from 'react-native-vector-icons/Feather';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import NetInfo from '@react-native-community/netinfo';
import LottieView from 'lottie-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColorScheme } from 'react-native';
import { lightTheme, darkTheme } from '../theme/theme';

const LoginScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'light' ? lightTheme : darkTheme;
  const isDark = colorScheme === 'dark';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(true);
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isConnected, setIsConnected] = useState(true);
  const [loading, setLoading] = useState(false);

  const isValidEmail = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.com$/.test(email);
  const isValidPassword = password.length >= 8;
  const isFormValid = isValidEmail && isValidPassword;
 
  useEffect(() => {
    const loadSavedData = async () => {
      try {
        const savedEmail = await AsyncStorage.getItem('rememberedEmail');
        const savedPassword = await AsyncStorage.getItem('rememberedPassword');
        const savedRemember = await AsyncStorage.getItem('rememberMe');

        if (savedRemember === 'true') {
          setRememberMe(true);

          if (savedEmail) {
            setEmail(savedEmail);
          }

          if (savedPassword) {
            setPassword(savedPassword);
          }
        }
      } catch (e) {
        console.log('Failed to load saved credentials', e);
      }
    };

    loadSavedData();
  }, []);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsConnected(state.isConnected);
    });
    return () => unsubscribe();
  }, []);

  const inputState = (value, isValid, focused) => {
    if (value && !isValid) {
      return {
        border: theme.inputError,
        bg: theme.inputBg,
        icon: theme.inputError,
        textColor: theme.inputError,
      };
    }

    if (isValid) {
      return {
        border: theme.blue,
        bg: theme.inputBg,
        icon: theme.blue,
        textColor: theme.blue,
      };
    }

    if (focused && !value) {
      return {
        border: theme.inputFocus,
        bg: theme.inputBg,
        icon: theme.inputFocus,
        textColor: theme.inputFocus,
      };
    }

    return {
      border: theme.inputBorder || theme.placeholder,
      bg: theme.inputBg,
      icon: theme.placeholder,
      textColor: theme.textColor,
    };
  };

  const emailUI = inputState(email, isValidEmail, emailFocused);
  const passwordUI = inputState(password, isValidPassword, passwordFocused);

  const LoginUser = async () => {
    setLoading(true);
    try {
      const response = await axios.post('https://procurement.itwork.center/api/login', {
        email,
        password,
      });

      const Data = response.data.data.user;
      const token = response.data.data.token;
      const roles = (Data?.roles || []).map(r => r.toLowerCase());
      console.log(roles);
      await AsyncStorage.multiSet([
        ['authToken', token],
        ['UserData', JSON.stringify(Data)],
      ]);
 
      if (rememberMe) {
        await AsyncStorage.multiSet([
          ['rememberedEmail', email],
          ['rememberedPassword', password],
          ['rememberMe', 'true'],
        ]);
      } else {
        await AsyncStorage.multiRemove([
          'rememberedEmail',
          'rememberedPassword',
          'rememberMe',
        ]);
      }
      // switch (true) {
      //   case 
      //     roles.includes('super-admin'): navigation.replace('SuperAdminTabs'); 
      //   break;
      //   case 
      //     roles.includes('admin'): navigation.replace('AdminTabs'); 
      //   break;
      //   default: 
      //   navigation.replace('Tabs');
      // }
      navigation.navigate('VendorTab');

    } catch (error) {
      Alert.alert(
        'Error',
        `${error.response?.data?.message || error.message}\n\nTry Again!`,
      );
    } finally {
      setLoading(false);
    }
  };
 
  if (!isConnected) {
    return (
      <View style={[styles.offlineContainer, { backgroundColor: theme.background }]}>
        <LottieView
          source={require('../animation/internet.json')}
          autoPlay
          loop
          style={{ width: 200, height: 200 }}
        />
        <Text style={{ color: theme.textColor, marginTop: 16, fontSize: 16 }}>
          No Internet Connection
        </Text>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.background,
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
        },
      ]}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View>
            <View style={styles.header}>
              <View style={styles.logoRow}>
                <Image
                  style={styles.logoImage}
                  source={
                    isDark
                      ? require('../assets/pictures/Dynamiclogo2.png')
                      : require('../assets/pictures/Dynamiclogo.png')
                  }
                />
                <View>
                  <Text style={[styles.logoText, { color: theme.label }]}>
                    DYNAMICBITS
                  </Text>
                  <Text style={[styles.subtitle, { color: theme.label }]}>
                    Transformation Partner
                  </Text>
                </View>
              </View>
            </View>

            <Text style={[styles.texthead, { color: theme.placeholder }]}>Email Address</Text>
            <View
              style={[
                styles.inputContainer,
                {
                  backgroundColor: emailUI.bg,
                  borderColor: emailUI.border,
                },
              ]}
            >
              <Icon
                name="email"
                size={22}
                color={emailUI.icon}
                style={styles.inputIcon}
              />
              <TextInput
                placeholder="Enter Email"
                placeholderTextColor={theme.placeholder}
                style={[styles.input, { color: emailUI.textColor }]}
                value={email}
                onFocus={() => setEmailFocused(true)}
                onBlur={() => setEmailFocused(false)}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <Text style={[styles.texthead, { color: theme.placeholder, marginTop: 10 }]}>Password</Text>
            <View
              style={[
                styles.inputContainer,
                {
                  backgroundColor: passwordUI.bg,
                  borderColor: passwordUI.border,
                },
              ]}
            >
              <Icon
                name="lock"
                size={22}
                color={passwordUI.icon}
                style={styles.inputIcon}
              />
              <TextInput
                placeholder="Enter Password"
                placeholderTextColor={theme.placeholder}
                style={[styles.input, { color: passwordUI.textColor, flex: 1 }]}
                value={password}
                onFocus={() => setPasswordFocused(true)}
                onBlur={() => setPasswordFocused(false)}
                onChangeText={setPassword}
                maxLength={8}
                secureTextEntry={!passwordVisible}
                autoCapitalize="none"
              />
              <TouchableOpacity onPress={() => setPasswordVisible(!passwordVisible)}>
                <Icon
                  name={passwordVisible ? 'visibility' : 'visibility-off'}
                  size={22}
                  color={passwordUI.icon}
                  style={{ marginRight: 16 }}
                />
              </TouchableOpacity>
            </View>
 
            <View style={styles.rememberContainer}>
              <TouchableOpacity
                style={[
                  styles.checkbox,
                  {
                    borderColor: rememberMe ? theme.blue : '#666',
                    backgroundColor: rememberMe ? theme.blue : 'transparent',
                  },
                ]}
                onPress={() => setRememberMe(!rememberMe)}
              >
                {rememberMe && <Feather name="check" size={20} color="#fff" />}
              </TouchableOpacity>

              <Text style={[styles.rememberText, { color: theme.same || theme.textColor }]}>
                Remember me
              </Text>
            </View>

            <TouchableOpacity
              style={[
                styles.loginButton,
                {
                  backgroundColor: isFormValid ? theme.blue : theme.disabled || '#999',
                },
              ]}
              disabled={!isFormValid || loading}
              onPress={LoginUser}
            >
              {loading ? (
                <ActivityIndicator size={25} color="#fff" />
              ) : (
                <Text style={styles.loginButtonText}>Log In</Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 40,
    paddingBottom: 60,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 48,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoImage: {
    height: 60,
    width: 60,
    marginRight: 12,
  },
  logoText: {
    fontSize: 26,
    fontWeight: '700',
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '500',
    opacity: 0.9,
  },
  texthead: {
    fontSize: 18,
    paddingVertical: 5,
  },
  inputContainer: {
    height: 58,
    borderWidth: 1.5,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  inputIcon: {
    marginLeft: 16,
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
  },
  rememberContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 32,
  },
  checkbox: {
    width: 28,
    height: 28,
    borderWidth: 2,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  rememberText: {
    fontSize: 15,
  },
  loginButton: {
    height: 58,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginButtonText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#ffffff',
  },
  offlineContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});