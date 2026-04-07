
// this code works fine when just drag the signature

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ActivityIndicator,
  Text,
  TouchableOpacity,
  Alert,
  Dimensions,
  Image,
  PanResponder,
  Platform,
  StatusBar,
  Animated,
  PermissionsAndroid,
} from 'react-native';
import Pdf from 'react-native-pdf';
import ReactNativeBlobUtil from 'react-native-blob-util';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PDFDocument } from 'pdf-lib';
import RNFS from 'react-native-fs';
import { Buffer } from 'buffer';
import SignatureCanvas from 'react-native-signature-canvas';
import Icon from 'react-native-vector-icons/Ionicons';
import Share from 'react-native-share';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const PDF_TOP_OFFSET = Platform.OS === 'ios' ? 88 : 68;
const ACTION_BAR_HEIGHT = 90;

const PDFViewer = ({ route, navigation }) => {
  const { pdfUrl } = route.params || {};
 
  const sigRef = useRef(null);
  const pdfRef = useRef(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
 
  const [localPath, setLocalPath] = useState(null);
  const [signedPath, setSignedPath] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isApplying, setIsApplying] = useState(false);
  const [error, setError] = useState(null);

  const [showSignaturePad, setShowSignaturePad] = useState(false);
  const [signature, setSignature] = useState(null);
  const [signatureColor, setSignatureColor] = useState('#000000');

  const [position, setPosition] = useState({ x: SCREEN_WIDTH * 0.5, y: SCREEN_HEIGHT * 0.5 });
  const [size, setSize] = useState({ width: 240, height: 120 });
  const [isDragging, setIsDragging] = useState(false);

  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [pdfScale, setPdfScale] = useState(1);
  const [pdfDisplaySize, setPdfDisplaySize] = useState(null); 
  const [actualPdfPageSize, setActualPdfPageSize] = useState(null);
   
  const positionRef = useRef(position);
  const sizeRef = useRef(size);
  const pdfScaleRef = useRef(pdfScale);
  const pdfDisplaySizeRef = useRef(pdfDisplaySize);
  const actualPdfPageSizeRef = useRef(actualPdfPageSize);
  const currentPageRef = useRef(currentPage);
 
  useEffect(() => { positionRef.current = position; }, [position]);
  useEffect(() => { sizeRef.current = size; }, [size]);
  useEffect(() => { pdfScaleRef.current = pdfScale; }, [pdfScale]);
  useEffect(() => { pdfDisplaySizeRef.current = pdfDisplaySize; }, [pdfDisplaySize]);
  useEffect(() => { actualPdfPageSizeRef.current = actualPdfPageSize; }, [actualPdfPageSize]);
  useEffect(() => { currentPageRef.current = currentPage; }, [currentPage]);
 
  useEffect(() => {
    if (!pdfUrl) {
      Alert.alert('Error', 'PDF URL is missing.');
      navigation.goBack();
      return;
    }
    downloadPDF();
  }, [pdfUrl]);
 
  useEffect(() => {
    if (localPath && !actualPdfPageSize) {
      loadActualPdfDimensions();
    }
  }, [localPath]);

  const downloadPDF = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = await AsyncStorage.getItem('authToken');
      if (!token) throw new Error('No auth token');

      const res = await ReactNativeBlobUtil.config({
        fileCache: true,
        appendExt: 'pdf',
      }).fetch('GET', pdfUrl, { Authorization: `Bearer ${token}` });

      if (res.respInfo.status < 200 || res.respInfo.status >= 300) {
        throw new Error('Download failed');
      }

      setLocalPath(res.path());
    } catch (err) {
      console.error('PDF download error:', err);
      setError('Failed to load PDF. Please try again.');
      Alert.alert('Error', 'Failed to load the document.');
    } finally {
      setLoading(false);
    }
  };

  const loadActualPdfDimensions = async () => {
    try {
      const pdfBase64 = await RNFS.readFile(localPath, 'base64');
      const pdfDoc = await PDFDocument.load(Buffer.from(pdfBase64, 'base64'));
      const pages = pdfDoc.getPages();
      
      if (pages.length > 0) {
        const firstPage = pages[0];
        const dimensions = {
          width: firstPage.getWidth(),
          height: firstPage.getHeight()
        };
        setActualPdfPageSize(dimensions);
        console.log('Actual PDF page dimensions loaded:', dimensions);
      }
    } catch (err) {
      console.error('Error loading PDF dimensions:', err);
    }
  };
 
  const handleSignatureOK = useCallback((sig) => {
    if (sig && sig.length > 100) {
      setSignature(sig);
      setShowSignaturePad(false);
      Animated.timing(fadeAnim, { toValue: 1, duration: 50, useNativeDriver: true }).start();
    } else {
      Alert.alert('Empty Signature', 'Please draw your signature.');
    }
  }, [fadeAnim]);

  const handleSignatureEmpty = useCallback(() => {
    Alert.alert('Signature Required', 'Please draw your signature.');
  }, []);

  const deleteSignature = useCallback(() => {
    Animated.timing(fadeAnim, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => {
      setSignature(null);
    });
  }, [fadeAnim]);

  const screenToPdfCoords = useCallback(() => {
  const pos = positionRef.current;
  const sz = sizeRef.current;
  const scale = pdfScaleRef.current || 1;
  const displaySize = pdfDisplaySizeRef.current;
  const actualSize = actualPdfPageSizeRef.current;

  if (!displaySize || !actualSize) {
    console.warn('Page dimensions not available');
    return { x: 100, y: 200, width: 200, height: 100 };
  }

  const renderedWidth = displaySize.width * scale;
  const renderedHeight = displaySize.height * scale;
 
  const pageLeft = Math.max(0, (SCREEN_WIDTH - renderedWidth) / 2) + 3;
  // const pageTop = PDF_TOP_OFFSET;
  const pageTop = ((SCREEN_HEIGHT - renderedHeight) / 2) + 4;

  const relativeX = pos.x - pageLeft;
  const relativeY = pos.y - pageTop;

  const scaleX = actualSize.width / renderedWidth;
  const scaleY = actualSize.height / renderedHeight;
 
  // const pdfX = relativeX * scaleX;

  const pdfX = relativeX * (scaleX * 2);
  const pdfY = actualSize.height -  (relativeY * scaleY) - (sz.height * scaleY);

  const pdfWidth = sz.width * scaleX;
  const pdfHeight = sz.height * scaleY;

  const coords = {
    x: Math.max(0, Math.min(actualSize.width - pdfWidth, pdfX)),
    y: Math.max(0, Math.min(actualSize.height - pdfHeight, pdfY)),
    width: pdfWidth,
    height: pdfHeight,
  };

  console.log("FINAL FIXED:", coords);

  return coords;
}, []);

  
 
  const applySignature = async () => {
    if (!signature || !localPath) {
      Alert.alert('Error', 'Signature or PDF is missing.');
      return;
    }

    if (!actualPdfPageSize) {
      Alert.alert('Error', 'PDF dimensions not loaded. Please wait and try again.');
      return;
    }

    setIsApplying(true);
    try {
      const pdfBase64 = await RNFS.readFile(localPath, 'base64');
      const pdfDoc = await PDFDocument.load(Buffer.from(pdfBase64, 'base64'));

      const base64Data = signature.replace('data:image/png;base64,', '');
      const pngImage = await pdfDoc.embedPng(Buffer.from(base64Data, 'base64'));

      const pages = pdfDoc.getPages();
      const pageIndex = currentPage - 1;

      if (pageIndex < 0 || pageIndex >= pages.length) {
        throw new Error(`Invalid page index: ${pageIndex}`);
      }

      const page = pages[pageIndex];
      const coords = screenToPdfCoords();

      console.log('Applying signature to page', currentPage);
      console.log('Page dimensions:', page.getWidth(), 'x', page.getHeight());
      console.log('Signature will be placed at:', coords);

      page.drawImage(pngImage, {
        x: coords.x,
        y: coords.y,
        width: coords.width,
        height: coords.height,
      });

      const pdfBytes = await pdfDoc.save();
      const newPath = `${RNFS.DocumentDirectoryPath}/signed_${Date.now()}.pdf`;

      await RNFS.writeFile(newPath, Buffer.from(pdfBytes).toString('base64'), 'base64');

      setLocalPath(newPath);
      setSignedPath(newPath);
      setSignature(null);
      fadeAnim.setValue(0);

      Alert.alert('Success', `Signature applied to page ${currentPage}`);
    } catch (err) {
      console.error('Apply signature error:', err);
      Alert.alert('Error', `Failed to apply signature: ${err.message}`);
    } finally {
      setIsApplying(false);
    }
  };

  // const downloadSignedPdf = async () => {
  //   if (!signedPath) return;

  //   const hasPermission = await requestStoragePermission();
  //   if (!hasPermission && Platform.OS === 'android') {
  //     Alert.alert('Permission Denied', 'Cannot save to storage.');
  //     return;
  //   }

  //   try {
  //     const destPath = `${RNFS.DocumentDirectoryPath}/signed_document_${Date.now()}.pdf`;
  //     await RNFS.copyFile(signedPath, destPath);

  //     await Share.open({
  //       url: `file://${destPath}`,
  //       type: 'application/pdf',
  //       filename: 'signed_document.pdf',
  //       title: 'Save Signed PDF',
  //     });
  //   } catch (err) {
  //     if (!err?.message?.includes('User did not share')) {
  //       Alert.alert('Error', 'Failed to save/share the document.');
  //     }
  //   }
  // };

  const downloadSignedPdf = async () => {
    if (!signedPath) {
      Alert.alert('Error', 'No signed PDF available.');
      return;
    }

    try {
      const fileExists = await RNFS.exists(signedPath);
      if (!fileExists) {
        Alert.alert('Error', 'Signed PDF file not found on device.');
        return;
      }
  
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
          {
            title: 'Storage Permission',
            message: 'App needs access to save the signed document.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          }
        );

        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          Alert.alert('Permission Denied', 'Cannot save file without storage permission.');
          return;
        }
      }
 
      const fileName = `signed_document_${Date.now()}.pdf`;
      const downloadDir = Platform.OS === 'android' 
        ? RNFS.DownloadDirectoryPath 
        : RNFS.DocumentDirectoryPath;

      const destPath = `${downloadDir}/${fileName}`;

      await RNFS.copyFile(signedPath, destPath);

      console.log('Signed PDF saved to:', destPath);
 
      const shareOptions = {
        url: Platform.OS === 'android' ? `file://${destPath}` : destPath,
        type: 'application/pdf',
        title: 'Signed Document',
        message: 'Here is your signed document',
        failOnCancel: false,
      };

      await Share.open(shareOptions);

      Alert.alert('Success', 'Signed document saved and ready to share.');

    } catch (err) {
      console.error('Download/Share Error:', err);

      if (err?.message?.includes('User did not share') || err?.message?.includes('cancel')) {
        return;
      }

      Alert.alert(
        'Failed to Save',
        'Could not save or share the document. Try again.'
      );
    }
  };
 
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: () => setIsDragging(true),
      onPanResponderMove: (_, gesture) => {
        setPosition((prev) => {
          const newX = prev.x + gesture.dx;
          const newY = prev.y + gesture.dy;
           
          const constrainedX = Math.max(8, Math.min(SCREEN_WIDTH - sizeRef.current.width - 8, newX));
          const constrainedY = Math.max(
            PDF_TOP_OFFSET + 8,
            Math.min(SCREEN_HEIGHT - sizeRef.current.height - ACTION_BAR_HEIGHT - 8, newY)
          );
          
          return { x: constrainedX, y: constrainedY };
        });
      },
      onPanResponderRelease: () => setIsDragging(false),
      onPanResponderTerminate: () => setIsDragging(false),
    })
  ).current;
 
  const resizeResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gesture) => {
        setSize((prev) => {
          const newWidth = prev.width + gesture.dx;
          const newHeight = prev.height + gesture.dy;
          
          return {
            width: Math.max(80, Math.min(SCREEN_WIDTH * 0.85, newWidth)),
            height: Math.max(60, Math.min(280, newHeight)),
          };
        });
      },
    })
  ).current;
 
  const onPdfLoadComplete = (numberOfPages, filePath, { width, height }) => {
    console.log('PDF Loaded:', numberOfPages, 'pages');
    console.log('Display page dimensions:', width, 'x', height);
    
    setTotalPages(numberOfPages);
    setCurrentPage(1);
    
    if (width && height) {
      setPdfDisplaySize({ width, height });
      console.log('PDF display size set:', width, 'x', height);
    }
  };

  const onPdfScaleChanged = (scale) => {
    console.log('PDF scale changed:', scale);
    setPdfScale(scale);
  };
  
  const onPageChanged = (page, numberOfPages) => {
    console.log('Page changed to:', page);
    setCurrentPage(page);
  };
 
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading secure document...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={downloadPDF}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
 
      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <Icon name="arrow-back" size={26} color="#1C1C1E" />
      </TouchableOpacity>
 
      <Pdf
        ref={pdfRef}
        source={{ uri: `file://${localPath}`, cache: true }}
        style={styles.pdf}
        page={currentPage}
        onLoadComplete={onPdfLoadComplete}
        onPageChanged={onPageChanged}
        onScaleChanged={onPdfScaleChanged}
        onError={(err) => {
          console.error('PDF render error:', err);
          setError('Invalid or corrupted PDF.');
        }}
        fitPolicy={0}
        enablePaging={false}
        enableDoubleTapZoom={false}
        scale={1}
        minScale={1}
        maxScale={1}
        activityIndicatorProps={{ color: '#007AFF' }}
        spacing={0}
      />
 
      {totalPages > 1 && (
        <View style={styles.pageNavigator}>
          <TouchableOpacity
            style={styles.pageBtn}
            onPress={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
          >
            <Icon name="chevron-back" size={22} color={currentPage === 1 ? '#888' : '#FFF'} />
          </TouchableOpacity>
          <Text style={styles.pageText}>{`${currentPage} / ${totalPages}`}</Text>
          <TouchableOpacity
            style={styles.pageBtn}
            onPress={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
          >
            <Icon name="chevron-forward" size={22} color={currentPage === totalPages ? '#888' : '#FFF'} />
          </TouchableOpacity>
        </View>
      )}
 
      {showSignaturePad && (
        <View style={styles.signaturePadOverlay}>
          <TouchableOpacity
            style={StyleSheet.absoluteFillObject}
            activeOpacity={1}
            onPress={() => setShowSignaturePad(false)}
          />
          <View style={styles.signaturePadContainer}>
            <View style={styles.colorBar}>
              {['#000000', '#1E88E5', '#E53935', '#43A047'].map((color) => (
                <TouchableOpacity
                  key={color}
                  style={[
                    styles.colorDot,
                    { backgroundColor: color },
                    signatureColor === color && styles.colorDotActive,
                  ]}
                  onPress={() => setSignatureColor(color)}
                />
              ))}
            </View>

            <SignatureCanvas
              ref={sigRef}
              onOK={handleSignatureOK}
              onEmpty={handleSignatureEmpty}
              autoClear={false}
              penColor={signatureColor}
              backgroundColor="#FFFFFF"
              descriptionText="Draw your signature here"
              webStyle={`
                .m-signature-pad { box-shadow: none; border: none; background: #fff; }
                .m-signature-pad--body { border: 2px solid #e0e0e0; border-radius: 12px; }
                .m-signature-pad--footer { display: none; }
                body { margin: 0; }
              `}
            />

            <View style={styles.padActions}>
              <TouchableOpacity style={styles.padButton} onPress={() => sigRef.current?.clearSignature()}>
                <Icon name="trash-outline" size={18} color="#FFF" />
                <Text style={styles.padButtonText}>Clear</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.padButton, styles.saveButton]}
                onPress={() => sigRef.current?.readSignature()}
              >
                <Icon name="checkmark-outline" size={18} color="#FFF" />
                <Text style={styles.padButtonText}>Save Signature</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
 
      {signature && (
        <Animated.View
          style={[
            styles.signaturePreviewContainer,
            {
              left: position.x,
              top: position.y,
              opacity: fadeAnim,
            },
          ]}
          {...panResponder.panHandlers}
        >
          <Image
            source={{ uri: signature }}
            style={[styles.signatureImage, { width: size.width, height: size.height }]}
            resizeMode="contain"
          />

          <TouchableOpacity style={styles.deleteBtn} onPress={deleteSignature}>
            <Icon name="close-circle" size={26} color="#FF3B30" />
          </TouchableOpacity>

          <View {...resizeResponder.panHandlers} style={styles.resizeHandle}>
            <Icon name="resize-outline" size={14} color="#FFF" />
          </View>

          {isDragging && (
            <View style={styles.dragHint}>
              <Text style={styles.dragHintText}>Drag to position • Resize from corner</Text>
            </View>
          )}
        </Animated.View>
      )}
 
      <View style={styles.actionBar}>
        <TouchableOpacity style={styles.actionButton} onPress={() => setShowSignaturePad(true)}>
          <Icon name="create-outline" size={20} color="#FFF" />
          <Text style={styles.actionButtonText}>Sign</Text>
        </TouchableOpacity>

        {signature && (
          <TouchableOpacity
            style={[styles.actionButton, styles.applyButton]}
            onPress={applySignature}
            disabled={isApplying}
          >
            {isApplying ? (
              <ActivityIndicator size="small" color="#FFF" />
            ) : (
              <Icon name="checkmark-circle-outline" size={20} color="#FFF" />
            )}
            <Text style={styles.actionButtonText}>{isApplying ? 'Applying...' : 'Apply'}</Text>
          </TouchableOpacity>
        )}

        {signedPath && !signature && (
          <TouchableOpacity
            style={[styles.actionButton, styles.downloadButton]}
            onPress={downloadSignedPdf}
          >
            <Icon name="download-outline" size={20} color="#FFF" />
            <Text style={styles.actionButtonText}>Download</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

export default PDFViewer;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2F2F7' },
  pdf: { flex: 1 },

  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFF' },
  loadingText: { marginTop: 16, fontSize: 16, color: '#8E8E93' },
  errorText: { fontSize: 16, color: '#FF3B30', textAlign: 'center', marginHorizontal: 40 },
  retryBtn: { marginTop: 20, padding: 12, backgroundColor: '#007AFF', borderRadius: 12 },
  retryText: { color: '#FFF', fontWeight: '600' },

  backButton: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 52 : 18,
    left: 16,
    zIndex: 100,
    backgroundColor: 'rgba(255,255,255,0.95)',
    padding: 9,
    borderRadius: 50,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    elevation: 6,
  },

  pageNavigator: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 58 : 24,
    alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.72)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 30,
    zIndex: 110,
  },
  pageBtn: { padding: 4 },
  pageText: { color: '#FFF', fontSize: 14, fontWeight: '600', marginHorizontal: 10 },

  signaturePadOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.88)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 200,
  },
  signaturePadContainer: {
    width: '92%',
    height: SCREEN_HEIGHT * 0.56,
    backgroundColor: '#FFF',
    borderRadius: 22,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.45,
    elevation: 24,
  },
  colorBar: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    paddingVertical: 14,
    backgroundColor: '#FAFAFA',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  colorDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 3,
    borderColor: '#FFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.18,
    elevation: 4,
  },
  colorDotActive: { borderColor: '#007AFF', transform: [{ scale: 1.18 }] },

  padActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 14,
    gap: 10,
    backgroundColor: '#FAFAFA',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  padButton: {
    flex: 1,
    backgroundColor: '#3A3A3C',
    paddingVertical: 13,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  saveButton: { backgroundColor: '#007AFF' },
  padButtonText: { color: '#FFF', fontWeight: '600', fontSize: 15 },

  signaturePreviewContainer: {
    position: 'absolute',
    zIndex: 95,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 15,
  },
  signatureImage: {
    borderWidth: 1.5,
    borderColor: 'rgba(0,122,255,0.4)',
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.94)',
  },
  deleteBtn: {
    position: 'absolute',
    top: -13,
    right: -13,
    backgroundColor: '#FFF',
    borderRadius: 14,
    padding: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    elevation: 5,
  },
  resizeHandle: {
    position: 'absolute',
    right: -14,
    bottom: -14,
    width: 32,
    height: 32,
    backgroundColor: '#007AFF',
    borderRadius: 16,
    borderWidth: 3,
    borderColor: '#FFF',
    elevation: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dragHint: {
    position: 'absolute',
    bottom: -32,
    alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.65)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
  },
  dragHintText: { color: '#FFF', fontSize: 11, fontWeight: '500' },

  actionBar: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 36 : 24,
    left: 20,
    right: 20,
    flexDirection: 'row',
    gap: 10,
    zIndex: 120,
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#1C1C1E',
    paddingVertical: 15,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.22,
    elevation: 10,
  },
  applyButton: { backgroundColor: '#34C759' },
  downloadButton: { backgroundColor: '#007AFF' },
  actionButtonText: { color: '#FFF', fontSize: 16, fontWeight: '600' },
});

// // This code works fine just drag the signature. This does not work when zoom and pasting signature







 



// import React, { useState, useEffect, useRef, useCallback } from 'react';
// import {
//   View,
//   StyleSheet,
//   ActivityIndicator,
//   Text,
//   TouchableOpacity,
//   Alert,
//   Dimensions,
//   Image,
//   PanResponder,
//   Platform,
//   StatusBar,
//   Animated,
//   PermissionsAndroid,
// } from 'react-native';
// import Pdf from 'react-native-pdf';
// import ReactNativeBlobUtil from 'react-native-blob-util';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import { PDFDocument } from 'pdf-lib';
// import RNFS from 'react-native-fs';
// import { Buffer } from 'buffer';
// import SignatureCanvas from 'react-native-signature-canvas';
// import Icon from 'react-native-vector-icons/Ionicons';
// import Share from 'react-native-share';

// const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// const PDF_TOP_OFFSET = Platform.OS === 'ios' ? 88 : 68;
// const ACTION_BAR_HEIGHT = 90;
// const DRAG_RESISTANCE = 0.5;

// const PDFViewer = ({ route, navigation }) => {
//   const { pdfUrl } = route.params || {};
 
//   const sigRef = useRef(null);
//   const pdfRef = useRef(null);
//   const fadeAnim = useRef(new Animated.Value(0)).current;
 
//   const [localPath, setLocalPath] = useState(null);
//   const [signedPath, setSignedPath] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [isApplying, setIsApplying] = useState(false);
//   const [error, setError] = useState(null);

//   const [showSignaturePad, setShowSignaturePad] = useState(false);
//   const [signature, setSignature] = useState(null);
//   const [signatureColor, setSignatureColor] = useState('#000000');

//   const [position, setPosition] = useState({ x: SCREEN_WIDTH * 0.5, y: SCREEN_HEIGHT * 0.5 });
//   const [size, setSize] = useState({ width: 240, height: 120 });
//   const [isDragging, setIsDragging] = useState(false);

//   const [totalPages, setTotalPages] = useState(1);
//   const [currentPage, setCurrentPage] = useState(1);
//   const [pdfScale, setPdfScale] = useState(1);
//   const [pdfDisplaySize, setPdfDisplaySize] = useState(null); 
//   const [actualPdfPageSize, setActualPdfPageSize] = useState(null);
//   const [pdfOffset, setPdfOffset] = useState({ x: 0, y: 0 });
   
//   const positionRef = useRef(position);
//   const sizeRef = useRef(size);
//   const pdfScaleRef = useRef(pdfScale);
//   const pdfDisplaySizeRef = useRef(pdfDisplaySize);
//   const actualPdfPageSizeRef = useRef(actualPdfPageSize);
//   const currentPageRef = useRef(currentPage);
//   const pdfOffsetRef = useRef(pdfOffset);
 
//   useEffect(() => { 
//     positionRef.current = position; 
//     console.log(`[POSITION REF] Updated position ref to: x=${position.x.toFixed(2)}, y=${position.y.toFixed(2)}`);
//   }, [position]);
  
//   useEffect(() => { 
//     sizeRef.current = size; 
//     console.log(`[SIZE REF] Updated size ref to: width=${size.width.toFixed(2)}, height=${size.height.toFixed(2)}`);
//   }, [size]);
  
//   useEffect(() => { 
//     pdfScaleRef.current = pdfScale;
//     console.log(`[SCALE REF] Updated PDF scale ref to: ${pdfScale.toFixed(4)} (Zoom: ${(pdfScale * 100).toFixed(0)}%)`);
//   }, [pdfScale]);
  
//   useEffect(() => { 
//     pdfDisplaySizeRef.current = pdfDisplaySize;
//     if (pdfDisplaySize) {
//       console.log(`[DISPLAY SIZE REF] Updated: width=${pdfDisplaySize.width.toFixed(2)}, height=${pdfDisplaySize.height.toFixed(2)}`);
//     }
//   }, [pdfDisplaySize]);
  
//   useEffect(() => { 
//     actualPdfPageSizeRef.current = actualPdfPageSize;
//     if (actualPdfPageSize) {
//       console.log(`[ACTUAL SIZE REF] Updated: width=${actualPdfPageSize.width.toFixed(2)}, height=${actualPdfPageSize.height.toFixed(2)}`);
//     }
//   }, [actualPdfPageSize]);
  
//   useEffect(() => { 
//     currentPageRef.current = currentPage; 
//     console.log(`[PAGE REF] Updated current page to: ${currentPage}`);
//   }, [currentPage]);
  
//   useEffect(() => { 
//     pdfOffsetRef.current = pdfOffset; 
//     console.log(`[OFFSET REF] Updated PDF offset to: x=${pdfOffset.x.toFixed(2)}, y=${pdfOffset.y.toFixed(2)}`);
//   }, [pdfOffset]);
 
//   useEffect(() => {
//     console.log(`[INIT] Screen dimensions: ${SCREEN_WIDTH}x${SCREEN_HEIGHT}`);
//     console.log(`[INIT] PDF top offset: ${PDF_TOP_OFFSET}`);
//     console.log(`[INIT] Action bar height: ${ACTION_BAR_HEIGHT}`);
//     console.log(`[INIT] Drag resistance: ${DRAG_RESISTANCE}`);
    
//     if (!pdfUrl) {
//       console.error('[INIT] No PDF URL provided');
//       Alert.alert('Error', 'PDF URL is missing.');
//       navigation.goBack();
//       return;
//     }
//     downloadPDF();
//   }, [pdfUrl]);
 
//   useEffect(() => {
//     if (localPath && !actualPdfPageSize) {
//       console.log('[EFFECT] Local path available, loading actual PDF dimensions');
//       loadActualPdfDimensions();
//     }
//   }, [localPath]);

//   const downloadPDF = async () => {
//     console.log('[DOWNLOAD] ===== STARTING PDF DOWNLOAD =====');
//     setLoading(true);
//     setError(null);
//     try {
//       const token = await AsyncStorage.getItem('authToken');
//       console.log(`[DOWNLOAD] Token available: ${token ? 'YES' : 'NO'}`);
      
//       if (!token) throw new Error('No auth token');

//       console.log(`[DOWNLOAD] Fetching PDF from: ${pdfUrl}`);
//       const res = await ReactNativeBlobUtil.config({
//         fileCache: true,
//         appendExt: 'pdf',
//       }).fetch('GET', pdfUrl, { Authorization: `Bearer ${token}` });

//       console.log(`[DOWNLOAD] Response status: ${res.respInfo.status}`);
      
//       if (res.respInfo.status < 200 || res.respInfo.status >= 300) {
//         throw new Error(`Download failed with status: ${res.respInfo.status}`);
//       }

//       const path = res.path();
//       console.log(`[DOWNLOAD] PDF saved to: ${path}`);
//       setLocalPath(path);
//     } catch (err) {
//       console.error('[DOWNLOAD] Error:', err);
//       setError('Failed to load PDF. Please try again.');
//       Alert.alert('Error', 'Failed to load the document.');
//     } finally {
//       setLoading(false);
//       console.log('[DOWNLOAD] ===== DOWNLOAD COMPLETE =====');
//     }
//   };

//   const loadActualPdfDimensions = async () => {
//     console.log('[DIMENSIONS] ===== LOADING ACTUAL PDF DIMENSIONS =====');
//     try {
//       console.log(`[DIMENSIONS] Reading PDF from: ${localPath}`);
//       const pdfBase64 = await RNFS.readFile(localPath, 'base64');
//       console.log(`[DIMENSIONS] PDF base64 length: ${pdfBase64.length} chars`);
      
//       const pdfDoc = await PDFDocument.load(Buffer.from(pdfBase64, 'base64'));
//       const pages = pdfDoc.getPages();
//       console.log(`[DIMENSIONS] Total pages in PDF: ${pages.length}`);
      
//       if (pages.length > 0) {
//         const firstPage = pages[0];
//         const dimensions = {
//           width: firstPage.getWidth(),
//           height: firstPage.getHeight()
//         };
//         console.log(`[DIMENSIONS] ✅ ACTUAL PDF PAGE SIZE: ${dimensions.width.toFixed(2)} x ${dimensions.height.toFixed(2)} points`);
//         setActualPdfPageSize(dimensions);
//       }
//     } catch (err) {
//       console.error('[DIMENSIONS] Error:', err);
//     }
//   };

//   const requestStoragePermission = async () => {
//     console.log('[PERMISSION] Requesting storage permission...');
//     if (Platform.OS !== 'android') {
//       console.log('[PERMISSION] Not Android, permission granted by default');
//       return true;
//     }
//     try {
//       const granted = await PermissionsAndroid.request(
//         PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE
//       );
//       const result = granted === PermissionsAndroid.RESULTS.GRANTED;
//       console.log(`[PERMISSION] Storage permission ${result ? 'GRANTED' : 'DENIED'}`);
//       return result;
//     } catch (err) {
//       console.warn('[PERMISSION] Error:', err);
//       return false;
//     }
//   };

//   const handleSignatureOK = useCallback((sig) => {
//     console.log('[SIGNATURE] ===== SIGNATURE DRAWN =====');
//     console.log(`[SIGNATURE] Data length: ${sig?.length || 0}`);
    
//     if (sig && sig.length > 100) {
//       console.log('[SIGNATURE] ✅ Signature accepted');
//       setSignature(sig);
//       setShowSignaturePad(false);
//       Animated.timing(fadeAnim, { toValue: 1, duration: 50, useNativeDriver: true }).start();
//       console.log('[SIGNATURE] Fade animation started');
//     } else {
//       console.log('[SIGNATURE] ❌ Signature rejected - too short');
//       Alert.alert('Empty Signature', 'Please draw your signature.');
//     }
//   }, [fadeAnim]);

//   const handleSignatureEmpty = useCallback(() => {
//     console.log('[SIGNATURE] Empty signature drawn');
//     Alert.alert('Signature Required', 'Please draw your signature.');
//   }, []);

//   const deleteSignature = useCallback(() => {
//     console.log('[SIGNATURE] Deleting signature');
//     Animated.timing(fadeAnim, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => {
//       setSignature(null);
//       console.log('[SIGNATURE] Signature removed from screen');
//     });
//   }, [fadeAnim]);

//   const getPdfViewportInfo = useCallback(() => {
//     const scale = pdfScaleRef.current || 1;
//     const displaySize = pdfDisplaySizeRef.current;
    
//     console.log('\n[VIEWPORT] ===== CALCULATING PDF VIEWPORT INFO =====');
//     console.log(`[VIEWPORT] Current PDF scale (zoom): ${scale.toFixed(4)} (${(scale * 100).toFixed(0)}%)`);
//     console.log(`[VIEWPORT] Original display size: ${displaySize ? `${displaySize.width.toFixed(2)}x${displaySize.height.toFixed(2)}` : 'null'}`);
    
//     if (!displaySize) {
//       console.log('[VIEWPORT] ❌ No display size available');
//       return null;
//     }
    
//     const renderedWidth = displaySize.width * scale;
//     const renderedHeight = displaySize.height * scale;
    
//     const pdfX = (SCREEN_WIDTH - renderedWidth) / 2;
//     const pdfY = PDF_TOP_OFFSET;
    
//     console.log(`[VIEWPORT] Rendered size on screen: ${renderedWidth.toFixed(2)}x${renderedHeight.toFixed(2)}`);
//     console.log(`[VIEWPORT] PDF position on screen: (${pdfX.toFixed(2)}, ${pdfY.toFixed(2)})`);
//     console.log(`[VIEWPORT] PDF bounds: left=${pdfX.toFixed(2)}, top=${pdfY.toFixed(2)}, right=${(pdfX + renderedWidth).toFixed(2)}, bottom=${(pdfY + renderedHeight).toFixed(2)}`);
    
//     return {
//       renderedWidth,
//       renderedHeight,
//       pdfX,
//       pdfY,
//       scale,
//       originalWidth: displaySize.width,
//       originalHeight: displaySize.height,
//     };
//   }, []);

//   const screenToPdfCoords = useCallback(() => {
//     console.log('\n[COORD CONVERSION] ===== STARTING COORDINATE CONVERSION =====');
    
//     const pos = positionRef.current;
//     const sz = sizeRef.current;
//     const actualSize = actualPdfPageSizeRef.current;
//     const viewportInfo = getPdfViewportInfo();
    
//     console.log(`[COORD CONVERSION] Input - Screen position: (${pos.x.toFixed(2)}, ${pos.y.toFixed(2)})`);
//     console.log(`[COORD CONVERSION] Input - Signature size: ${sz.width.toFixed(2)}x${sz.height.toFixed(2)}`);
//     console.log(`[COORD CONVERSION] Input - Actual PDF size: ${actualSize ? `${actualSize.width.toFixed(2)}x${actualSize.height.toFixed(2)}` : 'null'}`);
//     console.log(`[COORD CONVERSION] Input - Current zoom scale: ${pdfScaleRef.current.toFixed(4)}`);
    
//     if (!viewportInfo || !actualSize) {
//       console.warn('[COORD CONVERSION] ❌ Missing viewport info or actual size');
//       return {
//         x: actualSize?.width ? actualSize.width - 200 : 100,
//         y: actualSize?.height ? actualSize.height - 100 : 200,
//         width: 200,
//         height: 100,
//       };
//     }
    
//     const { renderedWidth, renderedHeight, pdfX, pdfY, originalWidth, originalHeight } = viewportInfo;
    
//     console.log(`\n[COORD CONVERSION] Step 1: Screen -> Rendered PDF coordinates`);
//     let relativeX = pos.x - pdfX;
//     let relativeY = pos.y - pdfY;
//     console.log(`[COORD CONVERSION] Relative to PDF viewport: (${relativeX.toFixed(2)}, ${relativeY.toFixed(2)})`);
    
//     relativeX = Math.max(0, Math.min(renderedWidth - sz.width, relativeX));
//     relativeY = Math.max(0, Math.min(renderedHeight - sz.height, relativeY));
//     console.log(`[COORD CONVERSION] After boundary clamping: (${relativeX.toFixed(2)}, ${relativeY.toFixed(2)})`);
    
//     const scaleX = actualSize.width / originalWidth;
//     const scaleY = actualSize.height / originalHeight;
//     console.log(`\n[COORD CONVERSION] Scale factors - X: ${scaleX.toFixed(4)}, Y: ${scaleY.toFixed(4)}`);
    
//     console.log(`\n[COORD CONVERSION] Account for zoom`);
//     const originalDisplayX = relativeX / pdfScaleRef.current;
//     const originalDisplayY = relativeY / pdfScaleRef.current;
//     console.log(`[COORD CONVERSION] Original display coordinates: (${originalDisplayX.toFixed(2)}, ${originalDisplayY.toFixed(2)})`);
    
//     console.log(`\n[COORD CONVERSION] Convert to actual PDF coordinates`);
//     let pdfX_coord = originalDisplayX * scaleX;
    
//     const signatureHeightInPdf = (sz.height / pdfScaleRef.current) * scaleY;
//     const signatureTopInRendered = relativeY + sz.height;
//     const originalDisplayBottom = signatureTopInRendered / pdfScaleRef.current;
//     const pdfY_coord = actualSize.height - (originalDisplayBottom * scaleY);
    
//     console.log(`[COORD CONVERSION] Raw PDF X: ${pdfX_coord.toFixed(2)}`);
//     console.log(`[COORD CONVERSION] Raw PDF Y (from bottom): ${pdfY_coord.toFixed(2)}`);
    
//     const pdfWidth = (sz.width / pdfScaleRef.current) * scaleX;
//     const pdfHeight = (sz.height / pdfScaleRef.current) * scaleY;
//     console.log(`\n[COORD CONVERSION] PDF signature size: ${pdfWidth.toFixed(2)}x${pdfHeight.toFixed(2)}`);
    
//     pdfX_coord = Math.max(0, Math.min(actualSize.width - pdfWidth, pdfX_coord));
//     const finalPdfY = Math.max(0, Math.min(actualSize.height - pdfHeight, pdfY_coord));
    
//     console.log(`\n[COORD CONVERSION] Final clamped coordinates:`);
//     console.log(`[COORD CONVERSION] X: ${pdfX_coord.toFixed(2)} (0 to ${(actualSize.width - pdfWidth).toFixed(2)})`);
//     console.log(`[COORD CONVERSION] Y: ${finalPdfY.toFixed(2)} (0 to ${(actualSize.height - pdfHeight).toFixed(2)})`);
    
//     const result = {
//       x: pdfX_coord,
//       y: finalPdfY,
//       width: pdfWidth,
//       height: pdfHeight,
//     };
    
//     console.log(`\n[COORD CONVERSION] ✅ FINAL PDF COORDINATES: x=${result.x.toFixed(2)}, y=${result.y.toFixed(2)}, width=${result.width.toFixed(2)}, height=${result.height.toFixed(2)}`);
//     console.log('[COORD CONVERSION] ===== CONVERSION COMPLETE =====\n');
//     return result;
//   }, [getPdfViewportInfo]);


//   const applySignature = async () => {
//     console.log('\n[APPLY] ===== APPLYING SIGNATURE TO PDF =====');
//     console.log(`[APPLY] Signature exists: ${!!signature}`);
//     console.log(`[APPLY] Local path exists: ${!!localPath}`);
//     console.log(`[APPLY] Current page: ${currentPage}`);
//     console.log(`[APPLY] Current PDF scale: ${pdfScaleRef.current.toFixed(4)}`);
//     console.log(`[APPLY] Current signature screen position: (${positionRef.current.x.toFixed(2)}, ${positionRef.current.y.toFixed(2)})`);
//     console.log(`[APPLY] Current signature screen size: ${sizeRef.current.width.toFixed(2)}x${sizeRef.current.height.toFixed(2)}`);
    
//     if (!signature || !localPath) {
//       console.error('[APPLY] ❌ Missing signature or PDF');
//       Alert.alert('Error', 'Signature or PDF is missing.');
//       return;
//     }

//     if (!actualPdfPageSize) {
//       console.error('[APPLY] ❌ PDF dimensions not loaded');
//       Alert.alert('Error', 'PDF dimensions not loaded. Please wait and try again.');
//       return;
//     }

//     setIsApplying(true);
//     try {
//       console.log('[APPLY] Reading PDF file...');
//       const pdfBase64 = await RNFS.readFile(localPath, 'base64');
//       console.log(`[APPLY] PDF base64 length: ${pdfBase64.length} chars`);
      
//       console.log('[APPLY] Loading PDF document...');
//       const pdfDoc = await PDFDocument.load(Buffer.from(pdfBase64, 'base64'));
//       const totalPdfPages = pdfDoc.getPages().length;
//       console.log(`[APPLY] PDF loaded, total pages: ${totalPdfPages}`);

//       console.log('[APPLY] Processing signature image...');
//       const base64Data = signature.replace('data:image/png;base64,', '');
//       console.log(`[APPLY] Signature base64 length: ${base64Data.length} chars`);
      
//       const pngImage = await pdfDoc.embedPng(Buffer.from(base64Data, 'base64'));
//       console.log('[APPLY] Signature embedded in PDF');

//       const pages = pdfDoc.getPages();
//       const pageIndex = currentPage - 1;
//       console.log(`[APPLY] Target page index: ${pageIndex} (Page ${currentPage})`);

//       if (pageIndex < 0 || pageIndex >= pages.length) {
//         throw new Error(`Invalid page index: ${pageIndex}`);
//       }

//       const page = pages[pageIndex];
//       const pageSize = page.getSize();
//       console.log(`[APPLY] Page ${currentPage} size: ${pageSize.width.toFixed(2)}x${pageSize.height.toFixed(2)}`);
      
//       const coords = screenToPdfCoords();
//       console.log(`[APPLY] Signature placement coordinates in PDF:`);
//       console.log(`[APPLY]   - X: ${coords.x.toFixed(2)} points from left`);
//       console.log(`[APPLY]   - Y: ${coords.y.toFixed(2)} points from bottom`);
//       console.log(`[APPLY]   - Width: ${coords.width.toFixed(2)} points`);
//       console.log(`[APPLY]   - Height: ${coords.height.toFixed(2)} points`);

//       console.log('[APPLY] Drawing signature on page...');
//       page.drawImage(pngImage, {
//         x: coords.x,
//         y: coords.y,
//         width: coords.width,
//         height: coords.height,
//       });

//       console.log('[APPLY] Saving modified PDF...');
//       const pdfBytes = await pdfDoc.save();
//       console.log(`[APPLY] PDF bytes length: ${pdfBytes.length}`);
      
//       const newPath = `${RNFS.DocumentDirectoryPath}/signed_${Date.now()}.pdf`;
//       console.log(`[APPLY] Saving to: ${newPath}`);

//       await RNFS.writeFile(newPath, Buffer.from(pdfBytes).toString('base64'), 'base64');
//       console.log('[APPLY] ✅ File saved successfully');

//       setLocalPath(newPath);
//       setSignedPath(newPath);
//       setSignature(null);
//       fadeAnim.setValue(0);

//       console.log('[APPLY] ✅ Signature applied successfully');
//       Alert.alert('Success', `Signature applied to page ${currentPage}`);
//     } catch (err) {
//       console.error('[APPLY] ❌ Error:', err);
//       Alert.alert('Error', `Failed to apply signature: ${err.message}`);
//     } finally {
//       setIsApplying(false);
//       console.log('[APPLY] ===== APPLICATION PROCESS COMPLETE =====\n');
//     }
//   };

//   const downloadSignedPdf = async () => {
//     console.log('[DOWNLOAD] ===== DOWNLOADING SIGNED PDF =====');
//     console.log(`[DOWNLOAD] Signed path: ${signedPath}`);
    
//     if (!signedPath) {
//       console.warn('[DOWNLOAD] No signed PDF available');
//       return;
//     }

//     const hasPermission = await requestStoragePermission();
//     if (!hasPermission && Platform.OS === 'android') {
//       console.error('[DOWNLOAD] Storage permission denied');
//       Alert.alert('Permission Denied', 'Cannot save to storage.');
//       return;
//     }

//     try {
//       const destPath = `${RNFS.DocumentDirectoryPath}/signed_document_${Date.now()}.pdf`;
//       console.log(`[DOWNLOAD] Destination path: ${destPath}`);
      
//       await RNFS.copyFile(signedPath, destPath);
//       console.log('[DOWNLOAD] File copied successfully');

//       console.log('[DOWNLOAD] Opening share dialog');
//       await Share.open({
//         url: `file://${destPath}`,
//         type: 'application/pdf',
//         filename: 'signed_document.pdf',
//         title: 'Save Signed PDF',
//       });
//       console.log('[DOWNLOAD] Share dialog closed');
//     } catch (err) {
//       console.error('[DOWNLOAD] Error:', err);
//       if (!err?.message?.includes('User did not share')) {
//         Alert.alert('Error', 'Failed to save/share the document.');
//       }
//     }
//   };

//   const panResponder = useRef(
//     PanResponder.create({
//       onStartShouldSetPanResponder: () => {
//         console.log('\n[DRAG] ===== DRAG STARTED =====');
//         return true;
//       },
//       onPanResponderGrant: () => {
//         console.log(`[DRAG] Started dragging signature at position: (${positionRef.current.x.toFixed(2)}, ${positionRef.current.y.toFixed(2)})`);
//         setIsDragging(true);
//       },
//       onPanResponderMove: (_, gesture) => {
//         setPosition((prev) => {
//           const moveX = gesture.dx * DRAG_RESISTANCE;
//           const moveY = gesture.dy * DRAG_RESISTANCE;
//           const newX = prev.x + moveX;
//           const newY = prev.y + moveY;
          
//           const constrainedX = Math.max(8, Math.min(SCREEN_WIDTH - sizeRef.current.width - 8, newX));
//           const constrainedY = Math.max(
//             PDF_TOP_OFFSET + 8,
//             Math.min(SCREEN_HEIGHT - sizeRef.current.height - ACTION_BAR_HEIGHT - 8, newY)
//           );
          
//           console.log(`[DRAG] Movement delta: (${gesture.dx.toFixed(2)}, ${gesture.dy.toFixed(2)})`);
//           console.log(`[DRAG] After resistance (${DRAG_RESISTANCE}): (${moveX.toFixed(2)}, ${moveY.toFixed(2)})`);
//           console.log(`[DRAG] New position: (${constrainedX.toFixed(2)}, ${constrainedY.toFixed(2)})`);
          
//           return { x: constrainedX, y: constrainedY };
//         });
//       },
//       onPanResponderRelease: () => {
//         console.log(`[DRAG] Stopped dragging at position: (${positionRef.current.x.toFixed(2)}, ${positionRef.current.y.toFixed(2)})`);
//         console.log('[DRAG] ===== DRAG ENDED =====\n');
//         setIsDragging(false);
//       },
//       onPanResponderTerminate: () => {
//         console.log('[DRAG] Drag terminated');
//         setIsDragging(false);
//       },
//     })
//   ).current;

//   const resizeResponder = useRef(
//     PanResponder.create({
//       onStartShouldSetPanResponder: () => {
//         console.log('\n[RESIZE] ===== RESIZE STARTED =====');
//         return true;
//       },
//       onPanResponderMove: (_, gesture) => {
//         setSize((prev) => {
//           const newWidth = prev.width + gesture.dx;
//           const newHeight = prev.height + gesture.dy;
          
//           const newSize = {
//             width: Math.max(80, Math.min(SCREEN_WIDTH * 0.85, newWidth)),
//             height: Math.max(60, Math.min(280, newHeight)),
//           };
          
//           console.log(`[RESIZE] Delta: (${gesture.dx.toFixed(2)}, ${gesture.dy.toFixed(2)})`);
//           console.log(`[RESIZE] Old size: ${prev.width.toFixed(2)}x${prev.height.toFixed(2)}`);
//           console.log(`[RESIZE] New size: ${newSize.width.toFixed(2)}x${newSize.height.toFixed(2)}`);
          
//           return newSize;
//         });
//       },
//       onPanResponderRelease: () => {
//         console.log(`[RESIZE] Final size: ${sizeRef.current.width.toFixed(2)}x${sizeRef.current.height.toFixed(2)}`);
//         console.log('[RESIZE] ===== RESIZE ENDED =====\n');
//       },
//     })
//   ).current;

//   const onPdfLoadComplete = (numberOfPages, filePath, { width, height }) => {
//     console.log('\n[PDF EVENT] ===== PDF LOAD COMPLETE =====');
//     console.log(`[PDF EVENT] Number of pages: ${numberOfPages}`);
//     console.log(`[PDF EVENT] File path: ${filePath}`);
//     console.log(`[PDF EVENT] Page display dimensions: ${width.toFixed(2)}x${height.toFixed(2)}`);
    
//     setTotalPages(numberOfPages);
//     setCurrentPage(1);
    
//     if (width && height) {
//       setPdfDisplaySize({ width, height });
//       setPdfScale(1);
//       pdfScaleRef.current = 1;
//       console.log(`[PDF EVENT] Display size set to: ${width.toFixed(2)}x${height.toFixed(2)}`);
//       console.log(`[PDF EVENT] Scale reset to: 1.0 (100%)`);
//     }
//     console.log('[PDF EVENT] ===== LOAD COMPLETE =====\n');
//   };

//   const onScaleChanged = (scale) => {
//     console.log(`\n[ZOOM EVENT] ===== PDF SCALE/ZOOM CHANGED =====`);
//     console.log(`[ZOOM EVENT] Old scale: ${pdfScaleRef.current.toFixed(4)} (${(pdfScaleRef.current * 100).toFixed(0)}%)`);
//     console.log(`[ZOOM EVENT] New scale: ${scale.toFixed(4)} (${(scale * 100).toFixed(0)}%)`);
//     console.log(`[ZOOM EVENT] Zoom change: ${((scale - pdfScaleRef.current) * 100).toFixed(2)}%`);
//     setPdfScale(scale);
//     console.log(`[ZOOM EVENT] ===== SCALE UPDATE COMPLETE =====\n`);
//   };
  
//   const onPageChanged = (page, numberOfPages) => {
//     console.log(`\n[PAGE EVENT] ===== PAGE CHANGED =====`);
//     console.log(`[PAGE EVENT] Old page: ${currentPageRef.current}`);
//     console.log(`[PAGE EVENT] New page: ${page} of ${numberOfPages}`);
//     console.log(`[PAGE EVENT] ===== PAGE CHANGE COMPLETE =====\n`);
//     setCurrentPage(page);
//   };
 
//   if (loading) {
//     console.log('[UI] Rendering loading state');
//     return (
//       <View style={styles.center}>
//         <ActivityIndicator size="large" color="#007AFF" />
//         <Text style={styles.loadingText}>Loading secure document...</Text>
//       </View>
//     );
//   }

//   if (error) {
//     console.log('[UI] Rendering error state:', error);
//     return (
//       <View style={styles.center}>
//         <Text style={styles.errorText}>{error}</Text>
//         <TouchableOpacity style={styles.retryBtn} onPress={downloadPDF}>
//           <Text style={styles.retryText}>Retry</Text>
//         </TouchableOpacity>
//       </View>
//     );
//   }

//   console.log('[UI] Rendering main PDF viewer');
//   return (
//     <View style={styles.container}>
//       <StatusBar barStyle="dark-content" />
 
//       <TouchableOpacity style={styles.backButton} onPress={() => {
//         console.log('[UI] Back button pressed, navigating back');
//         navigation.goBack();
//       }}>
//         <Icon name="arrow-back" size={26} color="#1C1C1E" />
//       </TouchableOpacity>
 
//       <Pdf
//         ref={pdfRef}
//         source={{ uri: `file://${localPath}`, cache: true }}
//         style={styles.pdf}
//         page={currentPage}
//         onLoadComplete={onPdfLoadComplete}
//         onPageChanged={onPageChanged}
//         onScaleChanged={onScaleChanged}
//         onError={(err) => {
//           console.error('[PDF EVENT] Render error:', err);
//           setError('Invalid or corrupted PDF.');
//         }}
//         fitPolicy={0}
//         enablePaging={false}
//         activityIndicatorProps={{ color: '#007AFF' }}
//         spacing={0}
//       />
 
//       {totalPages > 1 && (
//         <View style={styles.pageNavigator}>
//           <TouchableOpacity
//             style={styles.pageBtn}
//             onPress={() => {
//               const newPage = Math.max(1, currentPage - 1);
//               console.log(`[UI] Previous page button pressed: ${currentPage} -> ${newPage}`);
//               setCurrentPage(newPage);
//             }}
//             disabled={currentPage === 1}
//           >
//             <Icon name="chevron-back" size={22} color={currentPage === 1 ? '#888' : '#FFF'} />
//           </TouchableOpacity>
//           <Text style={styles.pageText}>{`${currentPage} / ${totalPages}`}</Text>
//           <TouchableOpacity
//             style={styles.pageBtn}
//             onPress={() => {
//               const newPage = Math.min(totalPages, currentPage + 1);
//               console.log(`[UI] Next page button pressed: ${currentPage} -> ${newPage}`);
//               setCurrentPage(newPage);
//             }}
//             disabled={currentPage === totalPages}
//           >
//             <Icon name="chevron-forward" size={22} color={currentPage === totalPages ? '#888' : '#FFF'} />
//           </TouchableOpacity>
//         </View>
//       )}
 
//       {showSignaturePad && (
//         <View style={styles.signaturePadOverlay}>
//           <TouchableOpacity
//             style={StyleSheet.absoluteFillObject}
//             activeOpacity={1}
//             onPress={() => {
//               console.log('[UI] Closing signature pad');
//               setShowSignaturePad(false);
//             }}
//           />
//           <View style={styles.signaturePadContainer}>
//             <View style={styles.colorBar}>
//               {['#000000', '#1E88E5', '#E53935', '#43A047'].map((color) => (
//                 <TouchableOpacity
//                   key={color}
//                   style={[
//                     styles.colorDot,
//                     { backgroundColor: color },
//                     signatureColor === color && styles.colorDotActive,
//                   ]}
//                   onPress={() => {
//                     console.log(`[UI] Signature color changed to: ${color}`);
//                     setSignatureColor(color);
//                   }}
//                 />
//               ))}
//             </View>

//             <SignatureCanvas
//               ref={sigRef}
//               onOK={handleSignatureOK}
//               onEmpty={handleSignatureEmpty}
//               autoClear={false}
//               penColor={signatureColor}
//               backgroundColor="#FFFFFF"
//               descriptionText="Draw your signature here"
//               webStyle={`
//                 .m-signature-pad { box-shadow: none; border: none; background: #fff; }
//                 .m-signature-pad--body { border: 2px solid #e0e0e0; border-radius: 12px; }
//                 .m-signature-pad--footer { display: none; }
//                 body { margin: 0; }
//               `}
//             />

//             <View style={styles.padActions}>
//               <TouchableOpacity style={styles.padButton} onPress={() => {
//                 console.log('[UI] Clearing signature canvas');
//                 sigRef.current?.clearSignature();
//               }}>
//                 <Icon name="trash-outline" size={18} color="#FFF" />
//                 <Text style={styles.padButtonText}>Clear</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={[styles.padButton, styles.saveButton]}
//                 onPress={() => {
//                   console.log('[UI] Saving signature');
//                   sigRef.current?.readSignature();
//                 }}
//               >
//                 <Icon name="checkmark-outline" size={18} color="#FFF" />
//                 <Text style={styles.padButtonText}>Save Signature</Text>
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       )}
 
//       {signature && (
//         <Animated.View
//           style={[
//             styles.signaturePreviewContainer,
//             {
//               left: position.x,
//               top: position.y,
//               opacity: fadeAnim,
//             },
//           ]}
//           {...panResponder.panHandlers}
//         >
//           <Image
//             source={{ uri: signature }}
//             style={[styles.signatureImage, { width: size.width, height: size.height }]}
//             resizeMode="contain"
//           />

//           <TouchableOpacity style={styles.deleteBtn} onPress={deleteSignature}>
//             <Icon name="close-circle" size={26} color="#FF3B30" />
//           </TouchableOpacity>

//           <View {...resizeResponder.panHandlers} style={styles.resizeHandle}>
//             <Icon name="resize-outline" size={14} color="#FFF" />
//           </View>

//           {isDragging && (
//             <View style={styles.dragHint}>
//               <Text style={styles.dragHintText}>Drag to position • Resize from corner</Text>
//             </View>
//           )}
//         </Animated.View>
//       )}
 
//       <View style={styles.actionBar}>
//         <TouchableOpacity style={styles.actionButton} onPress={() => {
//           console.log('[UI] Sign button pressed, opening signature pad');
//           setShowSignaturePad(true);
//         }}>
//           <Icon name="create-outline" size={20} color="#FFF" />
//           <Text style={styles.actionButtonText}>Sign</Text>
//         </TouchableOpacity>

//         {signature && (
//           <TouchableOpacity
//             style={[styles.actionButton, styles.applyButton]}
//             onPress={applySignature}
//             disabled={isApplying}
//           >
//             {isApplying ? (
//               <ActivityIndicator size="small" color="#FFF" />
//             ) : (
//               <Icon name="checkmark-circle-outline" size={20} color="#FFF" />
//             )}
//             <Text style={styles.actionButtonText}>{isApplying ? 'Applying...' : 'Apply'}</Text>
//           </TouchableOpacity>
//         )}

//         {signedPath && !signature && (
//           <TouchableOpacity
//             style={[styles.actionButton, styles.downloadButton]}
//             onPress={downloadSignedPdf}
//           >
//             <Icon name="download-outline" size={20} color="#FFF" />
//             <Text style={styles.actionButtonText}>Download</Text>
//           </TouchableOpacity>
//         )}
//       </View>
//     </View>
//   );
// };

// export default PDFViewer;

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: '#F2F2F7' },
//   pdf: { flex: 1 },

//   center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFF' },
//   loadingText: { marginTop: 16, fontSize: 16, color: '#8E8E93' },
//   errorText: { fontSize: 16, color: '#FF3B30', textAlign: 'center', marginHorizontal: 40 },
//   retryBtn: { marginTop: 20, padding: 12, backgroundColor: '#007AFF', borderRadius: 12 },
//   retryText: { color: '#FFF', fontWeight: '600' },

//   backButton: {
//     position: 'absolute',
//     top: Platform.OS === 'ios' ? 52 : 18,
//     left: 16,
//     zIndex: 100,
//     backgroundColor: 'rgba(255,255,255,0.95)',
//     padding: 9,
//     borderRadius: 50,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 3 },
//     shadowOpacity: 0.15,
//     elevation: 6,
//   },

//   pageNavigator: {
//     position: 'absolute',
//     top: Platform.OS === 'ios' ? 58 : 24,
//     alignSelf: 'center',
//     backgroundColor: 'rgba(0,0,0,0.72)',
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingHorizontal: 14,
//     paddingVertical: 6,
//     borderRadius: 30,
//     zIndex: 110,
//   },
//   pageBtn: { padding: 4 },
//   pageText: { color: '#FFF', fontSize: 14, fontWeight: '600', marginHorizontal: 10 },

//   signaturePadOverlay: {
//     ...StyleSheet.absoluteFillObject,
//     backgroundColor: 'rgba(0,0,0,0.88)',
//     justifyContent: 'center',
//     alignItems: 'center',
//     zIndex: 200,
//   },
//   signaturePadContainer: {
//     width: '92%',
//     height: SCREEN_HEIGHT * 0.56,
//     backgroundColor: '#FFF',
//     borderRadius: 22,
//     overflow: 'hidden',
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 12 },
//     shadowOpacity: 0.45,
//     elevation: 24,
//   },
//   colorBar: {
//     flexDirection: 'row',
//     justifyContent: 'center',
//     gap: 16,
//     paddingVertical: 14,
//     backgroundColor: '#FAFAFA',
//     borderBottomWidth: 1,
//     borderBottomColor: '#F0F0F0',
//   },
//   colorDot: {
//     width: 30,
//     height: 30,
//     borderRadius: 15,
//     borderWidth: 3,
//     borderColor: '#FFF',
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.18,
//     elevation: 4,
//   },
//   colorDotActive: { borderColor: '#007AFF', transform: [{ scale: 1.18 }] },

//   padActions: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     padding: 14,
//     gap: 10,
//     backgroundColor: '#FAFAFA',
//     borderTopWidth: 1,
//     borderTopColor: '#F0F0F0',
//   },
//   padButton: {
//     flex: 1,
//     backgroundColor: '#3A3A3C',
//     paddingVertical: 13,
//     borderRadius: 12,
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'center',
//     gap: 6,
//   },
//   saveButton: { backgroundColor: '#007AFF' },
//   padButtonText: { color: '#FFF', fontWeight: '600', fontSize: 15 },

//   signaturePreviewContainer: {
//     position: 'absolute',
//     zIndex: 95,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 6 },
//     shadowOpacity: 0.3,
//     shadowRadius: 12,
//     elevation: 15,
//   },
//   signatureImage: {
//     borderWidth: 1.5,
//     borderColor: 'rgba(0,122,255,0.4)',
//     borderRadius: 8,
//     backgroundColor: 'rgba(255,255,255,0.94)',
//   },
//   deleteBtn: {
//     position: 'absolute',
//     top: -13,
//     right: -13,
//     backgroundColor: '#FFF',
//     borderRadius: 14,
//     padding: 1,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.25,
//     elevation: 5,
//   },
//   resizeHandle: {
//     position: 'absolute',
//     right: -14,
//     bottom: -14,
//     width: 32,
//     height: 32,
//     backgroundColor: '#007AFF',
//     borderRadius: 16,
//     borderWidth: 3,
//     borderColor: '#FFF',
//     elevation: 10,
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
//   dragHint: {
//     position: 'absolute',
//     bottom: -32,
//     alignSelf: 'center',
//     backgroundColor: 'rgba(0,0,0,0.65)',
//     paddingHorizontal: 12,
//     paddingVertical: 4,
//     borderRadius: 8,
//   },
//   dragHintText: { color: '#FFF', fontSize: 11, fontWeight: '500' },

//   actionBar: {
//     position: 'absolute',
//     bottom: Platform.OS === 'ios' ? 36 : 24,
//     left: 20,
//     right: 20,
//     flexDirection: 'row',
//     gap: 10,
//     zIndex: 120,
//   },
//   actionButton: {
//     flex: 1,
//     backgroundColor: '#1C1C1E',
//     paddingVertical: 15,
//     borderRadius: 16,
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'center',
//     gap: 7,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 5 },
//     shadowOpacity: 0.22,
//     elevation: 10,
//   },
//   applyButton: { backgroundColor: '#34C759' },
//   downloadButton: { backgroundColor: '#007AFF' },
//   actionButtonText: { color: '#FFF', fontSize: 16, fontWeight: '600' },
// });