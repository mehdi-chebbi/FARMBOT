import React from "react";
import { 
  View, 
  Text, 
  StyleSheet, 
  Animated, 
  TouchableOpacity,
  Modal,
  Dimensions,
  Platform,
  I18nManager 
} from "react-native";
import { BlurView } from "expo-blur";
import { useTranslation } from "react-i18next";

interface Props {
  visible: boolean;
  onReconnect?: () => void;
}

export const NoInternetPopup: React.FC<Props> = ({ visible, onReconnect }) => {
  const { t, i18n } = useTranslation();
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const scaleAnim = React.useRef(new Animated.Value(0.8)).current;
  const { width, height } = Dimensions.get('window');

  // Check if current language is RTL (Arabic)
  const isRTL = i18n.language === 'ar';

  React.useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        })
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 0.8,
          duration: 200,
          useNativeDriver: true,
        })
      ]).start();
    }
  }, [visible]);

  const handleReconnect = () => {
    onReconnect?.();
  };

  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      statusBarTranslucent
    >
      {/* Background Blur */}
      {Platform.OS === 'ios' ? (
        <BlurView intensity={20} style={styles.blurContainer}>
          <Animated.View 
            style={[
              styles.modalContainer, 
              { 
                opacity: fadeAnim,
                transform: [{ scale: scaleAnim }]
              }
            ]}
          >
            <PopupContent onReconnect={handleReconnect} isRTL={isRTL} />
          </Animated.View>
        </BlurView>
      ) : (
        // Fallback for Android - semi-transparent overlay
        <View style={styles.androidOverlay}>
          <Animated.View 
            style={[
              styles.modalContainer, 
              { 
                opacity: fadeAnim,
                transform: [{ scale: scaleAnim }]
              }
            ]}
          >
            <PopupContent onReconnect={handleReconnect} isRTL={isRTL} />
          </Animated.View>
        </View>
      )}
    </Modal>
  );
};

const PopupContent: React.FC<{ onReconnect: () => void; isRTL: boolean }> = ({ 
  onReconnect, 
  isRTL 
}) => {
  const { t } = useTranslation();

  return (
    <View style={[
      styles.popupContent,
      isRTL && styles.rtlPopupContent
    ]}>
      {/* Icon */}
      <View style={styles.iconContainer}>
        <Text style={styles.icon}>📶</Text>
      </View>
      
      {/* Title */}
      <Text style={[
        styles.title,
        isRTL && styles.rtlText
      ]}>
        {t('noInternet.title')}
      </Text>
      
      {/* Message */}
      <Text style={[
        styles.message,
        isRTL && styles.rtlText
      ]}>
        {t('noInternet.message')}
      </Text>
      
      {/* Reconnect Button */}
      <TouchableOpacity 
        style={styles.reconnectButton} 
        onPress={onReconnect}
      >
        <Text style={styles.reconnectButtonText}>
          {t('noInternet.reconnect')}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  blurContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  androidOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  modalContainer: {
    width: '80%',
    maxWidth: 300,
    borderRadius: 20,
    overflow: 'hidden',
  },
  popupContent: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  rtlPopupContent: {
    // Additional RTL styles if needed
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FFEBEE',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  icon: {
    fontSize: 36,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  message: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  rtlText: {
    writingDirection: 'rtl',
    textAlign: 'center',
  },
  reconnectButton: {
    backgroundColor: '#4A90E2',
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 25,
    minWidth: 120,
  },
  reconnectButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});