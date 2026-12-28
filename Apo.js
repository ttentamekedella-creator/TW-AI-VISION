import React, { useState, useEffect, useRef } from "react";

import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator
} from "react-native";

import { CameraView, useCameraPermissions } from "expo-camera";
import FaceDetection from "@react-native-ml-kit/face-detection";
import * as Speech from "expo-speech";
import { StatusBar } from "expo-status-bar";

export default function App() {
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState("front");
  const [message, setMessage] = useState("AI BY TAKELE");
  const [status, setStatus] = useState("AI READY");
  const [language, setLanguage] = useState("am");
  const [faceFound, setFaceFound] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);

  const cameraRef = useRef(null);
  const activeRef = useRef(true);
  const busyRef = useRef(false);
  const lastSpeechRef = useRef(0);
  const lastMessageRef = useRef("");

  const t = (am, en) => language === "am" ? am : en;

  function speak(text) {
    Speech.stop();

    Speech.speak(text, {
      language: language === "am" ? "am-ET" : "en-US",
      rate: 0.9,
      pitch: 1
    });
  }

  async function analyzeFace() {
    if (!cameraRef.current || busyRef.current || !activeRef.current) {
      return;
    }

    busyRef.current = true;
    setAnalyzing(true);

    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.35,
        skipProcessing: true
      });

      if (!photo?.uri || !activeRef.current) return;

      const faces = await FaceDetection.detect(photo.uri);

      if (!activeRef.current) return;

      if (!faces || faces.length === 0) {
        setFaceFound(false);
        setStatus(t("ፊት እየፈለግኩ ነው...", "Searching for face..."));
        return;
      }

      setFaceFound(true);

      const face = faces[0];
      const box = face.boundingBox || {};

      const width = box.width || 0;
      const height = box.height || 0;

      const ratio = height > 0 ? width / height : 0;

      let shape = t("ቅርጹን በትክክል ለመግለጽ ተጨማሪ ምርመራ ያስፈልጋል።",
        "More analysis is needed to describe the face shape.");

      if (ratio > 0.85) {
        shape = t("ፊቱ በካሜራው ውስጥ ሰፊ የሚታይ ነው።",
          "The detected face appears relatively wide.");
      } else if (ratio > 0) {
        shape = t("ፊቱ በካሜራው ውስጥ ረዘም ያለ የሚታይ ነው።",
          "The detected face appears relatively narrow.");
      }

      const angle = face.headEulerAngleY;

      let direction = t("የራስ አቅጣጫ መረጃ የለም።",
        "Head direction is unavailable.");

      if (typeof angle === "number") {
        if (angle > 12) {
          direction = t("ፊቱ ወደ ጎን ተዞሯል።",
            "The face is turned to one side.");
        } else if (angle < -12) {
          direction = t("ፊቱ ወደ ሌላ ጎን ተዞሯል።",
            "The face is turned to the other side.");
        } else {
          direction = t("ፊቱ ወደ ካሜራው ቀጥታ እያየ ነው።",
            "The face is approximately facing the camera.");
        }
      }

      const result = t(
        "AI BY TAKELE ፊት አግኝቷል። " +
        "የፊት ምርመራ፦ " + shape + " " + direction +
        " ይህ የሚታዩ ገጽታዎች መግለጫ ነው።",
        "AI BY TAKELE detected a face. " +
        "Face analysis: " + shape + " " + direction +
        " This describes visible facial features only."
      );

      setMessage(result);
      setStatus(t("ፊት ተገኝቷል", "FACE DETECTED"));

      if (lastMessageRef.current !== result ||
          Date.now() - lastSpeechRef.current > 12000) {
        lastMessageRef.current = result;
        lastSpeechRef.current = Date.now();
        speak(result);
      }

    } catch (error) {
      console.log("Face detection error:", error);
      setStatus(t("የፊት ምርመራ ችግር", "Detection error"));
    } finally {
      busyRef.current = false;
      setAnalyzing(false);
    }
  }

  useEffect(() => {
    activeRef.current = true;

    return () => {
      activeRef.current = false;
      Speech.stop();
    };
  }, []);

  useEffect(() => {
    if (!permission?.granted) return;

    const timer = setInterval(() => {
      analyzeFace();
    }, 3000);

    return () => clearInterval(timer);
  }, [permission?.granted, language]);

  function changeLanguage() {
    Speech.stop();
    setLanguage(old => old === "am" ? "en" : "am");
  }

  if (!permission) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#00D9FF" />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.loading}>
        <Text style={styles.title}>AI BY TAKELE</Text>
        <TouchableOpacity style={styles.button} onPress={requestPermission}>
          <Text style={styles.buttonText}>Open Camera / ካሜራ ክፈት</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <CameraView
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        facing={facing}
      />

      <View style={styles.overlay}>
        <View style={styles.header}>
          <Text style={styles.title}>AI BY TAKELE</Text>
          <Text style={styles.subtitle}>
            {t("የፊት መለያየትና ትንተና", "FACE DETECTION & ANALYSIS")}
          </Text>
        </View>

        <View style={styles.faceFrame}>
          <View style={styles.corner} />
        </View>

        <View style={styles.bottom}>
          <Text style={styles.status}>
            {analyzing
              ? t("እየመረመርኩ ነው...", "Analyzing...")
              : status}
          </Text>

          <Text style={styles.faceStatus}>
            {faceFound
              ? t("✓ ፊት ተለይቷል", "✓ Face detected")
              : t("ፊት እየፈለግኩ ነው", "Searching for face")}
          </Text>

          <ScrollView style={styles.messageBox}>
            <Text style={styles.message}>{message}</Text>
          </ScrollView>

          <View style={styles.row}>
            <TouchableOpacity style={styles.button} onPress={changeLanguage}>
              <Text style={styles.buttonText}>
                {language === "am" ? "English" : "አማርኛ"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.button}
              onPress={() => setFacing(old =>
                old === "front" ? "back" : "front"
              )}
            >
              <Text style={styles.buttonText}>
                {t("ካሜራ ቀይር", "Flip Camera")}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.button}
              onPress={analyzeFace}
            >
              <Text style={styles.buttonText}>
                {t("አሁን መርምር", "Analyze")}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#071426"
  },

  loading: {
    flex: 1,
    backgroundColor: "#071426",
    justifyContent: "center",
    alignItems: "center",
    padding: 20
  },

  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.18)",
    justifyContent: "space-between"
  },

  header: {
    marginTop: 55,
    alignItems: "center"
  },

  title: {
    color: "#FFFFFF",
    fontSize: 32,
    fontWeight: "bold"
  },

  subtitle: {
    color: "#00D9FF",
    fontSize: 13,
    marginTop: 5,
    letterSpacing: 2
  },

  faceFrame: {
    width: 250,
    height: 310,
    borderWidth: 3,
    borderColor: "#00D9FF",
    borderRadius: 120,
    alignSelf: "center",
    backgroundColor: "transparent"
  },

  corner: {
    flex: 1,
    borderWidth: 1,
    borderColor: "rgba(0,217,255,0.25)",
    borderRadius: 120,
    margin: 12
  },

  bottom: {
    backgroundColor: "rgba(7,20,38,0.95)",
    padding: 20,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30
  },

  status: {
    color: "#00D9FF",
    textAlign: "center",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 8
  },

  faceStatus: {
    color: "#FFFFFF",
    textAlign: "center",
    fontSize: 15,
    marginBottom: 10
  },

  messageBox: {
    height: 110,
    marginBottom: 10
  },

  message: {
    color: "#FFFFFF",
    textAlign: "center",
    fontSize: 17,
    lineHeight: 28
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 7
  },

  button: {
    flex: 1,
    backgroundColor: "#0756A8",
    padding: 12,
    borderRadius: 15,
    alignItems: "center",
    marginTop: 10
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "bold"
  }
});
