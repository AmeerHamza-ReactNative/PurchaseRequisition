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
 
const Y_CORRECTION = 280;

const ACTION_BAR_HEIGHT = 90;
 
const PDFViewer = ({ route, navigation }) => {
  const { pdfUrl } = route.params || {};

  const sigRef   = useRef(null);
  const pdfRef   = useRef(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
 
  const [localPath,  setLocalPath]  = useState(null);
  const [signedPath, setSignedPath] = useState(null);
  const [loading,    setLoading]    = useState(true);
  const [isApplying, setIsApplying] = useState(false);
 
  const [showSignaturePad, setShowSignaturePad] = useState(false);
  const [signature,        setSignature]        = useState(null);
  const [signatureColor,   setSignatureColor]   = useState('#000000');
 
  const [position,   setPosition]   = useState({ x: SCREEN_WIDTH * 0.12,  y: SCREEN_HEIGHT * 0.35 });
  const [size,       setSize]       = useState({ width: 220, height: 110 });
  const [isDragging, setIsDragging] = useState(false);
 
  const [totalPages,  setTotalPages]  = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [pdfScale,    setPdfScale]    = useState(1);    
  const [pdfPageSize, setPdfPageSize] = useState(null); 
 
  const scrollOffsetRef = useRef({ x: 0, y: 0 });
 
  const positionRef    = useRef(position);
  const sizeRef        = useRef(size);
  const pdfScaleRef    = useRef(pdfScale);
  const pdfPageSizeRef = useRef(pdfPageSize);

  useEffect(() => { positionRef.current    = position;    }, [position]);
  useEffect(() => { sizeRef.current        = size;        }, [size]);
  useEffect(() => { pdfScaleRef.current    = pdfScale;    }, [pdfScale]);
  useEffect(() => { pdfPageSizeRef.current = pdfPageSize; }, [pdfPageSize]);
 
  useEffect(() => {
    if (!pdfPageSize || !pdfScale) return;

    const renderedPageH = pdfPageSize.height * pdfScale;
    const availableH    = SCREEN_HEIGHT - PDF_TOP_OFFSET - ACTION_BAR_HEIGHT;
    const pagesAbove    = (currentPage - 1) * renderedPageH;
 
    const withinPage = renderedPageH > availableH ? 0 : 0;

    scrollOffsetRef.current = { x: 0, y: pagesAbove + withinPage };
  }, [currentPage, pdfScale, pdfPageSize]);

  useEffect(() => {
    if (pdfUrl) {
      downloadPDF();
    } else {
      Alert.alert('Invalid Document', 'PDF URL is missing.');
      navigation.goBack();
    }
  }, [pdfUrl]);

  const downloadPDF = async () => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('authToken');
      if (!token) {
        Alert.alert('Error', 'Authentication token not found.');
        navigation.goBack();
        return;
      }
      const res = await ReactNativeBlobUtil.config({
        fileCache: true,
        appendExt: 'pdf',
      }).fetch('GET', pdfUrl, { Authorization: `Bearer ${token}` });
      setLocalPath(res.path());
    } catch (err) {
      console.error('PDF download error:', err);
      Alert.alert('Error', 'Failed to load the document. Please try again.');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };
 
  const handleSignatureOK = useCallback((sig) => {
    if (sig && sig.length > 100) {
      setSignature(sig);
      setShowSignaturePad(false);
      Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }).start();
    } else {
      Alert.alert('Empty Signature', 'Please draw your signature before saving.');
    }
  }, [fadeAnim]);

  const handleSignatureEmpty = () =>
    Alert.alert('Signature Required', 'Please draw your signature.');

  const deleteSignature = () => {
    Animated.timing(fadeAnim, { toValue: 0, duration: 200, useNativeDriver: true })
      .start(() => setSignature(null));
  };
  
  const screenToPdfCoords = useCallback(() => {
    const pos    = positionRef.current;
    const sz     = sizeRef.current;
    const scale  = pdfScaleRef.current;
    const pgSize = pdfPageSizeRef.current;
    const scroll = scrollOffsetRef.current;

    if (!pgSize) { 
      return {
        x:      pos.x / scale,
        y:      pos.y - PDF_TOP_OFFSET,
        width:  sz.width  / scale,
        height: sz.height / scale,
      };
    }
 
    const renderedPageW = pgSize.width * scale;
    const pageLeft      = Math.max(0, (SCREEN_WIDTH - renderedPageW) / 2);
 
    const pdfX        = (pos.x - pageLeft) / scale;
    const pdfYFromTop = (pos.y - PDF_TOP_OFFSET + scroll.y + Y_CORRECTION) / scale;
    const pdfW        = sz.width  / scale;
    const pdfH        = sz.height / scale;
 
    const pdfYFromBottom = pgSize.height - pdfYFromTop - pdfH;

    return {
      x:      Math.max(0, pdfX),
      y:      Math.max(0, pdfYFromBottom),
      width:  pdfW,
      height: pdfH,
    };
  }, []);  
  const applySignature = async () => {
    if (!signature || !localPath) return;
    setIsApplying(true);
    try {
      const pdfBase64 = await RNFS.readFile(localPath, 'base64');
      const pdfDoc    = await PDFDocument.load(
        Uint8Array.from(Buffer.from(pdfBase64, 'base64'))
      );

      const base64Data = signature.replace('data:image/png;base64,', '');
      const pngImage   = await pdfDoc.embedPng(
        Uint8Array.from(Buffer.from(base64Data, 'base64'))
      );

      const page   = pdfDoc.getPages()[currentPage - 1];
      const coords = screenToPdfCoords();

      page.drawImage(pngImage, {
        x:      coords.x,
        y:      coords.y,
        width:  coords.width,
        height: coords.height,
      });

      const pdfBytes = await pdfDoc.save();
      const newPath  = `${RNFS.DocumentDirectoryPath}/signed_${Date.now()}.pdf`;
      await RNFS.writeFile(newPath, Buffer.from(pdfBytes).toString('base64'), 'base64');

      setLocalPath(newPath);
      setSignedPath(newPath);
      setSignature(null);
      fadeAnim.setValue(0);

      Alert.alert('✓ Signed', `Signature applied to page ${currentPage}.`);
    } catch (err) {
      console.error('Apply signature error:', err);
      Alert.alert('Error', 'Failed to apply signature. Please try again.');
    } finally {
      setIsApplying(false);
    }
  };
 
  const downloadSignedPdf = async () => {
    if (!signedPath) return;
    try {
      const destPath =
        `${RNFS.DownloadDirectoryPath ?? RNFS.DocumentDirectoryPath}/signed_document.pdf`;
      await RNFS.copyFile(signedPath, destPath);
      await Share.open({
        url:      `file://${destPath}`,
        type:     'application/pdf',
        filename: 'signed_document',
        title:    'Save Signed PDF',
      });
    } catch (err) {
      if (err?.message !== 'User did not share') {
        console.error('Download error:', err);
        Alert.alert('Error', 'Could not share the signed document.');
      }
    }
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: () => setIsDragging(true),
      onPanResponderMove: (_, g) => {
        setPosition((prev) => {
          const sz = sizeRef.current;
          return {
            x: Math.max(8, Math.min(SCREEN_WIDTH - sz.width - 8, prev.x + g.dx)),
            y: Math.max(
              PDF_TOP_OFFSET + 8,
              Math.min(SCREEN_HEIGHT - sz.height - ACTION_BAR_HEIGHT - 8, prev.y + g.dy)
            ),
          };
        });
      },
      onPanResponderRelease:   () => setIsDragging(false),
      onPanResponderTerminate: () => setIsDragging(false),
    })
  ).current;
 
  const resizeResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (_, g) => {
        setSize((prev) => ({
          width:  Math.max(80, Math.min(SCREEN_WIDTH * 0.85, prev.width  + g.dx)),
          height: Math.max(50, Math.min(260,                 prev.height + g.dy)),
        }));
      },
    })
  ).current;
 
  const onPdfLoadComplete = (numberOfPages, _path, sizeInfo) => {
    setTotalPages(numberOfPages);
    setCurrentPage(1);
    if (sizeInfo?.width && sizeInfo?.height) {
      setPdfPageSize({ width: sizeInfo.width, height: sizeInfo.height });
    }
  };
 
  const onPdfScaleChanged = (scale) => setPdfScale(scale); 
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007aff" />
        <Text style={styles.loadingText}>Loading secure document…</Text>
      </View>
    );
  } 
  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
 
      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <Icon name="arrow-back" size={26} color="#1c1c1e" />
      </TouchableOpacity>
 
      <Pdf
        ref={pdfRef}
        source={{ uri: `file://${localPath}` }}
        style={styles.pdf}
        page={currentPage}
        onLoadComplete={onPdfLoadComplete}
        onPageChanged={(page) => setCurrentPage(page)}
        onScaleChanged={onPdfScaleChanged}
        activityIndicatorProps={{ color: '#007aff' }}
        fitPolicy={0}
        enablePaging={false}
      />
 
      {totalPages > 1 && (
        <View style={styles.pageNavigator}>
          <TouchableOpacity
            style={styles.pageBtn}
            onPress={() => setCurrentPage((p) => Math.max(1, p - 1))}
          >
            <Icon name="chevron-back" size={22} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.pageText}>{`${currentPage} / ${totalPages}`}</Text>
          <TouchableOpacity
            style={styles.pageBtn}
            onPress={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
          >
            <Icon name="chevron-forward" size={22} color="#fff" />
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
              {['#000000', '#1e88e5', '#e53935', '#43a047'].map((color) => (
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
              backgroundColor="#ffffff"
              descriptionText="Draw your signature"
              webStyle={`
                .m-signature-pad { box-shadow:none; border:none; background:#fff; }
                .m-signature-pad--body { border:2px solid #e0e0e0; border-radius:12px; }
                .m-signature-pad--footer { display:none; }
                body { margin:0; }
              `}
            />

            <View style={styles.padActions}>
              <TouchableOpacity
                style={styles.padButton}
                onPress={() => sigRef.current?.clearSignature()}
              >
                <Icon name="trash-outline" size={17} color="#fff" style={{ marginRight: 6 }} />
                <Text style={styles.padButtonText}>Clear</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.padButton, styles.saveButton]}
                onPress={() => sigRef.current?.readSignature()}
              >
                <Icon name="checkmark-outline" size={17} color="#fff" style={{ marginRight: 6 }} />
                <Text style={styles.padButtonText}>Use Signature</Text>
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
              left:      position.x,
              top:       position.y,
              opacity:   fadeAnim,
              transform: [{ scale: isDragging ? 1.04 : 1 }],
            },
          ]}
          {...panResponder.panHandlers}
        >
          <Image
            source={{ uri: signature }}
            style={[styles.signatureImage, { width: size.width, height: size.height }]}
            resizeMode="contain"
          />
 
          <TouchableOpacity
            style={styles.deleteBtn}
            onPress={deleteSignature}
            hitSlop={{ top: 10, left: 10, right: 10, bottom: 10 }}
          >
            <Icon name="close-circle" size={26} color="#ff3b30" />
          </TouchableOpacity>
 
          <View {...resizeResponder.panHandlers} style={styles.resizeHandle}>
            <Icon name="resize-outline" size={13} color="#fff" />
          </View>
 
          {isDragging && (
            <View style={styles.dragHint}>
              <Text style={styles.dragHintText}>Drag to position</Text>
            </View>
          )}
        </Animated.View>
      )}
 
      <View style={styles.actionBar}>
 
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => setShowSignaturePad(true)}
        >
          <Icon name="create-outline" size={20} color="#fff" />
          <Text style={styles.actionButtonText}>Sign</Text>
        </TouchableOpacity>
 
        {signature && (
          <TouchableOpacity
            style={[styles.actionButton, styles.applyButton]}
            onPress={applySignature}
            disabled={isApplying}
          >
            {isApplying
              ? <ActivityIndicator size="small" color="#fff" />
              : <Icon name="checkmark-circle-outline" size={20} color="#fff" />
            }
            <Text style={styles.actionButtonText}>
              {isApplying ? 'Applying…' : 'Apply'}
            </Text>
          </TouchableOpacity>
        )}
 
        {signedPath && !signature && (
          <TouchableOpacity
            style={[styles.actionButton, styles.downloadButton]}
            onPress={downloadSignedPdf}
          >
            <Icon name="download-outline" size={20} color="#fff" />
            <Text style={styles.actionButtonText}>Download</Text>
          </TouchableOpacity>
        )}

      </View>
    </View>
  );
}; 

export default PDFViewer;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f2f2f7' },
  pdf:       { flex: 1 },

  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
  loadingText: { marginTop: 16, fontSize: 16, color: '#8e8e93', fontWeight: '500' },
 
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
    shadowRadius: 6,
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
  pageBtn:  { padding: 4 },
  pageText: { color: '#fff', fontSize: 14, fontWeight: '600', marginHorizontal: 10 },
 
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
    backgroundColor: '#fff',
    borderRadius: 22,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.45,
    shadowRadius: 24,
    elevation: 24,
  },
  colorBar: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    paddingVertical: 14,
    backgroundColor: '#fafafa',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  colorDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 3,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.18,
    elevation: 4,
  },
  colorDotActive: { borderColor: '#007aff', transform: [{ scale: 1.18 }] },
  padActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 14,
    gap: 10,
    backgroundColor: '#fafafa',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  padButton: {
    flex: 1,
    backgroundColor: '#3a3a3c',
    paddingVertical: 13,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButton:    { backgroundColor: '#007aff' },
  padButtonText: { color: '#fff', fontWeight: '600', fontSize: 15 },
 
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
    backgroundColor: '#fff',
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
    backgroundColor: '#007aff',
    borderRadius: 16,
    borderWidth: 3,
    borderColor: '#fff',
    elevation: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dragHint: {
    position: 'absolute',
    bottom: -28,
    alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.65)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
  },
  dragHintText: { color: '#fff', fontSize: 11, fontWeight: '500' },
 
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
    backgroundColor: '#1c1c1e',
    paddingVertical: 15,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.22,
    shadowRadius: 10,
    elevation: 10,
  },
  applyButton:      { backgroundColor: '#34c759' },
  downloadButton:   { backgroundColor: '#007aff' },
  actionButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});