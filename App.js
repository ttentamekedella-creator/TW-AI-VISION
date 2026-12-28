import React, { useState, useEffect } from "react";
import {
  View, Text, TouchableOpacity, Image, ScrollView,
  StyleSheet, ActivityIndicator, Alert, SafeAreaView
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import FaceDetection from "@react-native-ml-kit/face-detection";

export default function App() {
  const [lang, setLang] = useState("am");
  const [permission, requestPermission] = useCameraPermissions();
  const [camera, setCamera] = useState(false);
  const [photo, setPhoto] = useState(null);
  const [faces, setFaces] = useState([]);
  const [loading, setLoading] = useState(false);

  const t = (am, en) => lang === "am" ? am : en;

  async function analyze(uri) {
    setPhoto(uri);
    setFaces([]);
    setLoading(true);
    try {
      const result = await FaceDetection.detect(uri);
      setFaces(result || []);
    } catch (e) {
      Alert.alert(
        t("ምርመራው አልተሳካም", "Analysis failed"),
        t("ይህ ፎቶ ላይ የፊት ምርመራ ሊደረግ አልቻለም።", "Could not analyze this photo.")
      );
    } finally {
      setLoading(false);
    }
  }

  async function openGallery() {
    const p = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!p.granted) {
      Alert.alert(t("ፍቃድ ያስፈልጋል", "Permission needed"));
      return;
    }
    const r = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.8
    });
    if (!r.canceled && r.assets?.[0]?.uri) {
      analyze(r.assets[0].uri);
    }
  }

  async function openCamera() {
    if (!permission?.granted) {
      const p = await requestPermission();
      if (!p.granted) return;
    }
    setCamera(true);
  }

  async function takePhoto(cameraRef) {
    if (!cameraRef) return;
    const p = await cameraRef.takePictureAsync({ quality: 0.8 });
    setCamera(false);
    if (p?.uri) analyze(p.uri);
  }

  if (camera) {
    return (
      <SafeAreaView style={styles.container}>
        <CameraView style={styles.camera} facing="back" ref={ref => window.cameraRef = ref} />
        <TouchableOpacity
          style={styles.capture}
          onPress={() => takePhoto(window.cameraRef)}
        >
          <Text style={styles.buttonText}>📸 {t("ፎቶ አንሳ", "Take Photo")}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.back} onPress={() => setCamera(false)}>
          <Text style={styles.buttonText}>{t("ተመለስ", "Back")}</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <Text style={styles.logo}>TW</Text>
        <View>
          <Text style={styles.title}>AI BY TAKELE</Text>
          <Text style={styles.subtitle}>TW AI VISION</Text>
        </View>
        <TouchableOpacity onPress={() => setLang(lang === "am" ? "en" : "am")}>
          <Text style={styles.lang}>{lang === "am" ? "EN" : "አማ"}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.heading}>
          {t("የምስል ትንተና AI", "AI Image Analysis")}
        </Text>
        <Text style={styles.description}>
          {t(
            "ፎቶ በማንሳት ወይም ከGallery በመምረጥ የሚታዩ የፊት ባህሪያትን ይመርምሩ።",
            "Take or select a photo to analyze visible facial features."
          )}
        </Text>

        <View style={styles.actions}>
          <TouchableOpacity style={styles.primary} onPress={openCamera}>
            <Text style={styles.buttonText}>📷 {t("ካሜራ", "Camera")}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.secondary} onPress={openGallery}>
            <Text style={styles.buttonText}>🖼️ {t("Gallery", "Gallery")}</Text>
          </TouchableOpacity>
        </View>

        {photo && <Image source={{ uri: photo }} style={styles.photo} />}

        {loading && <ActivityIndicator size="large" color="#1688FF" />}

        {photo && !loading && (
          <View style={styles.result}>
            <Text style={styles.resultTitle}>
              {t("የምርመራ ውጤት", "Analysis Result")}
            </Text>
            <Text style={styles.resultText}>
              {t("የተገኙ ፊቶች፦ ", "Faces detected: ")}{faces.length}
            </Text>
            {faces.map((face, i) => (
              <View key={i} style={styles.faceCard}>
                <Text style={styles.resultText}>
                  {t("ፊት", "Face")} {i + 1}
                </Text>
                {face.smilingProbability != null && (
                  <Text style={styles.resultText}>
                    {t("የፈገግታ ግምት፦ ", "Smile estimate: ")}
                    {Math.round(face.smilingProbability * 100)}%
                  </Text>
                )}
                {face.leftEyeOpenProbability != null && (
                  <Text style={styles.resultText}>
                    {t("ግራ ዓይን ክፍት ግምት፦ ", "Left eye open: ")}
                    {Math.round(face.leftEyeOpenProbability * 100)}%
                  </Text>
                )}
                {face.rightEyeOpenProbability != null && (
                  <Text style={styles.resultText}>
                    {t("ቀኝ ዓይን ክፍት ግምት፦ ", "Right eye open: ")}
                    {Math.round(face.rightEyeOpenProbability * 100)}%
                  </Text>
                )}
              </View>
            ))}
            <Text style={styles.note}>
              {t(
                "ማስታወሻ፦ ውጤቱ የሚታዩ የፊት ባህሪያትን ብቻ ያሳያል፤ የሰውን ማንነት፣ ጤና ወይም ውስጣዊ ስሜት አይወስንም።",
                "Note: Results describe visible facial features only. They do not identify a person or determine health or inner emotions."
              )}
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#071426" },
  header: {
    flexDirection: "row", alignItems: "center", padding: 18,
    backgroundColor: "#0B2343", gap: 12
  },
  logo: {
    color: "white", backgroundColor: "#0878E8", fontSize: 24,
    fontWeight: "bold", padding: 12, borderRadius: 15
  },
  title: { color: "white", fontSize: 19, fontWeight: "bold" },
  subtitle: { color: "#8FC5FF", fontSize: 12 },
  lang: {
    color: "white", borderWidth: 1, borderColor: "#65B2FF",
    padding: 9, borderRadius: 10, fontWeight: "bold"
  },
  content: { padding: 20, paddingBottom: 40 },
  heading: {
    color: "white", fontSize: 25, fontWeight: "bold",
    textAlign: "center", marginTop: 22
  },
  description: {
    color: "#B9CBE0", fontSize: 15, textAlign: "center",
    lineHeight: 25, marginVertical: 18
  },
  actions: { flexDirection: "row", gap: 12, marginVertical: 15 },
  primary: {
    flex: 1, backgroundColor: "#0878E8", padding: 17,
    borderRadius: 14, alignItems: "center"
  },
  secondary: {
    flex: 1, backgroundColor: "#17446F", padding: 17,
    borderRadius: 14, alignItems: "center"
  },
  buttonText: { color: "white", fontWeight: "bold", fontSize: 15 },
  photo: {
    width: "100%", height: 300, resizeMode: "contain",
    borderRadius: 15, marginVertical: 15
  },
  result: {
    backgroundColor: "#102B4B", padding: 18,
    borderRadius: 15, marginTop: 15
  },
  resultTitle: { color: "#72BBFF", fontSize: 20, fontWeight: "bold" },
  resultText: { color: "white", fontSize: 15, marginTop: 9 },
  faceCard: {
    backgroundColor: "#183B60", padding: 12,
    borderRadius: 10, marginTop: 10
  },
  note: { color: "#AFC5DB", fontSize: 12, lineHeight: 20, marginTop: 18 },
  camera: { flex: 1 },
  capture: {
    backgroundColor: "#0878E8", padding: 18,
    alignItems: "center", margin: 15, borderRadius: 14
  },
  back: {
    backgroundColor: "#17446F", padding: 15,
    alignItems: "center", marginHorizontal: 15,
    marginBottom: 15, borderRadius: 14
  }
});
