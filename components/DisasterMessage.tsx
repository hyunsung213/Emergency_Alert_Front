import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  Dimensions,
  Modal,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import {
  DisasterAlertItem,
  getDisasterAlertsByRegion,
} from "@/lib/api/disasterAlertAPI";
import DisasterShortInfo from "./DisasterShortInfo";
import * as Location from "expo-location";
import { useLanguage } from "@/contexts/LanguageContext";
import { formatYYYYMMDD } from "@/lib/utils/date";
import { getDisasterIcon, getEmergencyColor } from "@/lib/utils/disasterUi";
import { translateMainRegion } from "@/lib/utils/region";
import { TranslatedText, TranslatedTextView } from "./ui/TranslatedText";

interface DisasterMessageProps {
  maxMessages?: number;
  autoScrollInterval?: number; // in milliseconds
  onPress?: (alert: DisasterAlertItem) => void;
}

const { width } = Dimensions.get("window");

const DisasterMessage: React.FC<DisasterMessageProps> = ({
  maxMessages = 5,
  autoScrollInterval = 5000, // 5 seconds
}) => {
  const { t, effectiveLanguage, language } = useLanguage();
  const [regionName, setRegionName] = useState<string>("");
  const [alerts, setAlerts] = useState<DisasterAlertItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const translateX = useRef(new Animated.Value(0)).current;
  const [modalVisible, setModalVisible] = useState(false); // 모달 상태

  useEffect(() => {
    async function getCurrentLocation() {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const location_user = await Location.getCurrentPositionAsync({});
        // Get region name from coordinates
        const geocode = await Location.reverseGeocodeAsync({
          latitude: location_user.coords.latitude,
          longitude: location_user.coords.longitude,
        });

        if (geocode && geocode.length > 0) {
          // Extract region names for API query
          const region = geocode[0];
          let regionQuery = "";

          // Korean APIs typically use administrative areas
          if (region.region) regionQuery = region.region; // Province/State/City
          if (region.subregion) {
            regionQuery = regionQuery
              ? `${regionQuery} ${region.subregion}`
              : region.subregion;
          }

          setRegionName(regionQuery);
        }
      } catch (error) {
        console.error("Failed to determine location for message bar:", error);
      } finally {
        setLoading(false);
      }
    }

    getCurrentLocation();
  }, []);

  // Fetch recent disaster alerts
  useEffect(() => {
    async function fetchAlerts() {
      try {
        setLoading(true);
        const todayStr = formatYYYYMMDD();

        const data = await getDisasterAlertsByRegion(regionName, todayStr);

        if (data && data.length > 0) {
          setAlerts(data);
        } else {
          // If no data for today, fetch data for yesterday and the day before yesterday
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          const dayBeforeYesterday = new Date();
          dayBeforeYesterday.setDate(dayBeforeYesterday.getDate() - 2);

          const yesterdayStr = formatYYYYMMDD(yesterday);
          const dayBeforeYesterdayStr = formatYYYYMMDD(dayBeforeYesterday);

          const [fallbackDataYesterday, fallbackDataDayBeforeYesterday] =
            await Promise.all([
              getDisasterAlertsByRegion(regionName, yesterdayStr),
              getDisasterAlertsByRegion(regionName, dayBeforeYesterdayStr),
            ]);

          const combinedAlerts = [
            ...(fallbackDataYesterday || []),
            ...(fallbackDataDayBeforeYesterday || []),
          ];

          if (combinedAlerts.length > 0) {
            setAlerts(combinedAlerts);
          }
        }
      } catch (error) {
        console.error(
          "Failed to fetch disaster alerts for message bar:",
          error
        );
      } finally {
        setLoading(false);
      }
    }

    fetchAlerts();
  }, [maxMessages, regionName]);

  // Auto-scroll to next message
  useEffect(() => {
    if (alerts.length <= 1 || modalVisible) return;

    const interval = setInterval(() => {
      // Animate out current message
      Animated.timing(translateX, {
        toValue: -width,
        duration: 300,
        useNativeDriver: true,
      }).start(() => {
        // Update index and reset position
        setCurrentIndex((prevIndex) => (prevIndex + 1) % alerts.length);
        translateX.setValue(width);

        // Animate in new message
        Animated.timing(translateX, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }).start();
      });
    }, autoScrollInterval);

    return () => clearInterval(interval);
  }, [alerts.length, autoScrollInterval, translateX, modalVisible]);

  // Extract location from message
  const extractLocation = (regionText: string) => {
    if (!regionText) return "";
    return regionText.split(" ")[0]; // Just take the first part of the region name
  };

  // Format message for display
  const formatMessage = (message: string) => {
    if (!message) return "";
    // Truncate if too long
    return message.length > 80 ? message.substring(0, 77) + "..." : message;
  };

  // If no alerts or still loading, show placeholder
  if (loading || alerts.length === 0) {
    return null; // Or return a placeholder component
  }

  const currentAlert = alerts[currentIndex];
  const backgroundColor = getEmergencyColor(currentAlert.EMRG_STEP_NM);
  const iconName = getDisasterIcon(currentAlert.DST_SE_NM);

  return (
    <>
      <TouchableOpacity
        style={[styles.container, { backgroundColor }]}
        onPress={() => setModalVisible(true)} // 모달 열기
        activeOpacity={0.8}
      >
        <View style={styles.iconContainer}>
          <MaterialIcons name={iconName} size={18} color="white" />
        </View>

        <Animated.View
          style={[styles.messageContainer, { transform: [{ translateX }] }]}
        >
          <Text style={styles.messageText}>
            <Text style={styles.locationText}>
              [
              {translateMainRegion(
                extractLocation(currentAlert.RCPTN_RGN_NM),
                effectiveLanguage
              )}
              ]
            </Text>{" "}
            <TranslatedText text={formatMessage(currentAlert.MSG_CN)} />
          </Text>
        </Animated.View>

        {alerts.length > 1 && (
          <View style={styles.counterContainer}>
            <Text style={styles.counterText}>
              {currentIndex + 1}/{alerts.length}
            </Text>
          </View>
        )}
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)} // 모달 닫기
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setModalVisible(false)} // 모달 닫기
              activeOpacity={1}
            >
              <Text style={styles.closeButtonText}>X</Text>
            </TouchableOpacity>

            <Text style={styles.modalTitle}>
              {t("disasterInfo", "재난 정보")}
            </Text>

            <View style={styles.modalMessageContainer}>
              <View style={styles.modalMessageHeader}>
                <Text style={styles.modalLocationText}>
                  {translateMainRegion(
                    extractLocation(currentAlert.RCPTN_RGN_NM),
                    effectiveLanguage
                  )}
                </Text>
              </View>

              <TranslatedTextView text={currentAlert.MSG_CN} />
            </View>

            {/* DisasterShortInfo 컴포넌트 렌더링 */}
            <View style={styles.modalInfoContainer}>
              <DisasterShortInfo alert={currentAlert} language={language} />
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: "#007AFF",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255, 255, 255, 0.2)",
  },
  iconContainer: {
    marginRight: 8,
  },
  messageContainer: {
    flex: 1,
  },
  messageText: {
    color: "white",
    fontSize: 13,
    fontWeight: "500",
  },
  locationText: {
    fontWeight: "bold",
  },
  counterContainer: {
    marginLeft: 8,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
  },
  counterText: {
    color: "white",
    fontSize: 10,
    fontWeight: "bold",
  },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)", // 반투명 배경
  },
  modalContent: {
    width: "90%", // 화면의 90% 너비
    height: "80%", // 화면의 80% 높이
    backgroundColor: "white",
    borderRadius: 16, // 둥근 모서리
    padding: 20, // 내부 간격
    elevation: 5, // 그림자 효과
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  closeButton: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "#b0a8b9", // 초록색 배경
    borderRadius: 15,
    width: 30,
    height: 30,
    justifyContent: "center",
    alignItems: "center",
  },
  closeButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    textAlign: "center",
    marginBottom: 16, // 제목과 내용 간격
  },
  modalLocationText: {
    fontWeight: "bold",
    color: "#34C759",
    fontSize: 18,
  },
  modalInfoContainer: {
    flex: 1,
    marginTop: 10,
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    padding: 6,
    elevation: 2, // Android shadow
    shadowColor: "#000", // iOS shadow
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  modalMessageContainer: {
    marginBottom: 16, // 메시지와 추가 정보 간격
    padding: 20,
    backgroundColor: "white",
    borderRadius: 8,
    elevation: 2, // Android shadow
    shadowColor: "#000", // iOS shadow
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  modalMessageHeader: {
    flexDirection: "row",
    marginBottom: 8,
  },
});

export default DisasterMessage;
