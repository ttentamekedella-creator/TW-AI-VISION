import React, {
  useState,
  useEffect,
  useRef
} from "react";

import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator
} from "react-native";

import {
  CameraView,
  useCameraPermissions
} from "expo-camera";

import FaceDetection from "@react-native-ml-kit/face-detection";
import * as Speech from "expo-speech";
import { StatusBar } from "expo-status-bar";

export default function App() {
  const [permission, requestPermission] =
    useCameraPermissions();

  const [facing, setFacing] = useState("front");
  const [message, setMessage] = useState("AI BY TAKELE");
  const [status, setStatus] = useState("AI READY");
  const [language, setLanguage] = useState("am");
  const [faceFound, setFaceFound] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState("");

  const cameraRef = useRef(null);
  const activeRef = useRef(true);
  const busyRef = useRef(false);
  const speakingRef = useRef(false);
  const languageRef = useRef("am");
  const speechIdRef = useRef(0);
  const lastSpeechRef = useRef(0);
  const lastMessageRef = useRef("");

  const t = (am, en) =>
    language === "am" ? am : en;

  // አማርኛና እንግሊዝኛ ድምፅ
  async function speak(
    amText,
    enText,
    force = false
  ) {
    if (speakingRef.current && !force) {
      return;
    }

    const id = ++speechIdRef.current;
    speakingRef.current = true;

    const isAmharic =
      languageRef.current === "am";

    try {
      if (force) {
        await Speech.stop();
      }

      const voices =
        await Speech.getAvailableVoicesAsync();

      if (
        !activeRef.current ||
        id !== speechIdRef.current
      ) return;

      const voice = voices.find(v =>
        v.language
          ?.toLowerCase()
          .startsWith(isAmharic ? "am" : "en")
      );

      if (isAmharic && !voice) {
        speakingRef.current = false;

        setVoiceStatus(
          "የአማርኛ ድምፅ በስልኩ አልተገኘም። Google TTS አማርኛ ጫን።"
        );

        return;
      }

      setVoiceStatus(
        isAmharic
          ? "አማርኛ በድምፅ እየተነበበ ነው"
          : "Speaking English"
      );

      Speech.speak(
        isAmharic ? amText : enText,
        {
          language: isAmharic
            ? "am-ET"
            : "en-US",

          ...(voice
            ? { voice: voice.identifier }
            : {}),

          rate: 0.85,
          pitch: 1.0,

          onStart: () => {
            if (id !== speechIdRef.current) return;

            setVoiceStatus(
              isAmharic
                ? "🔊 በአማርኛ እያወራ ነው"
                : "🔊 Speaking English"
            );
          },

          onDone: () => {
            if (id !== speechIdRef.current) return;

            speakingRef.current = false;

            setVoiceStatus(
              isAmharic
                ? "ድምፅ ተጠናቋል"
                : "Voice completed"
            );
          },

          onStopped: () => {
            if (id !== speechIdRef.current) return;

            speakingRef.current = false;
          },

          onError: error => {
            if (id !== speechIdRef.current) return;

            console.log("TTS ERROR:", error);

            speakingRef.current = false;

            setVoiceStatus(
              "የድምፅ ችግር ተፈጥሯል"
            );
          }
        }
      );

    } catch (error) {
      if (id !== speechIdRef.current) return;

      console.log("Speech error:", error);

      speakingRef.current = false;

      setVoiceStatus(
        "የድምፅ ስህተት"
      );
    }
  }

  // የፊት ትንተና
  async function analyzeFace() {
    if (
      !cameraRef.current ||
      !cameraReady ||
      busyRef.current ||
      !activeRef.current
    ) return;

    busyRef.current = true;
    setAnalyzing(true);

    try {
      const photo =
        await cameraRef.current.takePictureAsync({
          quality: 0.35,
          skipProcessing: true,
          shutterSound: false
        });

      if (
        !photo?.uri ||
        !activeRef.current
      ) return;

      const faces =
        await FaceDetection.detect(photo.uri);

      if (!activeRef.current) return;

      if (!faces || faces.length === 0) {
        setFaceFound(false);

        setStatus(t(
          "ፊት እየፈለግኩ ነው...",
          "Searching for face..."
        ));

        return;
      }

      setFaceFound(true);

      const face = faces[0];
      const box = face.boundingBox || {};

      const width = box.width || 0;
      const height = box.height || 0;

      const ratio =
        height > 0 ? width / height : 0;

      let shapeAm =
        "የፊት ቅርጹን ለመግለጽ ተጨማሪ ምርመራ ያስፈልጋል።";

      let shapeEn =
        "More analysis is needed.";

      if (ratio > 0.85) {
        shapeAm =
          "ፊቱ በካሜራው ውስጥ ሰፊ ሆኖ ይታያል።";

        shapeEn =
          "The face appears relatively wide.";

      } else if (ratio > 0) {
        shapeAm =
          "ፊቱ በካሜራው ውስጥ ረዘም ያለ ሆኖ ይታያል።";

        shapeEn =
          "The face appears relatively narrow.";
      }

      const angle = face.headEulerAngleY;

      let directionAm =
        "የራስ አቅጣጫ መረጃ የለም።";

      let directionEn =
        "Head direction is unavailable.";

      if (typeof angle === "number") {
        if (angle > 12) {
          directionAm =
            "ፊቱ ወደ ጎን ተዞሯል።";

          directionEn =
            "The face is turned to one side.";

        } else if (angle < -12) {
          directionAm =
            "ፊቱ ወደ ሌላ ጎን ተዞሯል።";

          directionEn =
            "The face is turned to the other side.";

        } else {
          directionAm =
            "ፊቱ ወደ ካሜራው ቀጥታ እያየ ነው።";

          directionEn =
            "The face is facing the camera.";
        }
      }

      const resultAm =
        "AI BY TAKELE ፊት አግኝቷል። " +
        "የፊት ትንተና፦ " +
        shapeAm + " " +
        directionAm +
        " ይህ የሚታዩ ገጽታዎች መግለጫ ነው።";

      const resultEn =
        "AI BY TAKELE detected a face. " +
        "Face analysis: " +
        shapeEn + " " +
        directionEn;

      const result = t(resultAm, resultEn);

      setMessage(result);

      setStatus(t(
        "ፊት ተገኝቷል",
        "FACE DETECTED"
      ));

      if (
        !speakingRef.current &&
        (
          lastMessageRef.current !== result ||
          Date.now() - lastSpeechRef.current > 30000
        )
      ) {
        lastMessageRef.current = result;
        lastSpeechRef.current = Date.now();

        speak(resultAm, resultEn);
      }

    } catch (error) {
      console.log(
        "Face detection error:",
        error
      );

      setStatus(t(
        "የፊት ምርመራ ችግር",
        "Detection error"
      ));

    } finally {
      busyRef.current = false;

      if (activeRef.current) {
        setAnalyzing(false);
      }
    }
  }

  useEffect(() => {
    activeRef.current = true;

    return () => {
      activeRef.current = false;
      speechIdRef.current++;
      speakingRef.current = false;
      Speech.stop();
    };
  }, []);

  useEffect(() => {
    if (!permission?.granted) return;

    const timer = setTimeout(() => {
      speak(
        "ሰላም። AI BY TAKELE ዝግጁ ነው።",
        "Hello. AI BY TAKELE is ready."
      );
    }, 1500);

    return () => clearTimeout(timer);
  }, [permission?.granted]);

  useEffect(() => {
    if (
      !permission?.granted ||
      !cameraReady
    ) return;

    const timer = setInterval(() => {
      analyzeFace();
    }, 3000);

    return () => clearInterval(timer);

  }, [
    permission?.granted,
    language,
    cameraReady,
    facing
  ]);

  function changeLanguage() {
    speechIdRef.current++;
    Speech.stop();

    speakingRef.current = false;

    const newLanguage =
      languageRef.current === "am"
        ? "en"
        : "am";

    languageRef.current = newLanguage;
    setLanguage(newLanguage);

    lastMessageRef.current = "";
    lastSpeechRef.current = 0;

    setVoiceStatus(
      newLanguage === "am"
        ? "የአማርኛ ቋንቋ ተመርጧል"
        : "English selected"
    );
  }

  function flipCamera() {
    setCameraReady(false);
    setFaceFound(false);

    setFacing(old =>
      old === "front" ? "back" : "front"
    );
  }

  function testVoice() {
    speak(
      "ሰላም። AI BY TAKELE ድምፅ እየሰራ ነው።",
      "Hello. AI BY TAKELE voice is working.",
      true
    );
  }

  if (!permission) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator
          size="large"
          color="#00D9FF"
        />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.loading}>
        <Text style={styles.title}>
          AI BY TAKELE
        </Text>

        <TouchableOpacity
          style={styles.button}
          onPress={requestPermission}
        >
          <Text style={styles.buttonText}>
            Open Camera / ካሜራ ክፈት
          </Text>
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
        mode="picture"
        mute={true}
        onCameraReady={() =>
          setCameraReady(true)
        }
        onMountError={error => {
          console.log("Camera error:", error);
          setStatus("CAMERA ERROR");
        }}
      />

      <View style={styles.overlay}>
        <View style={styles.header}>
          <Text style={styles.title}>
            AI BY TAKELE
          </Text>

          <Text style={styles.subtitle}>
            {t(
              "የፊት መለያየትና ትንተና",
              "FACE DETECTION & ANALYSIS"
            )}
          </Text>
        </View>

        <View style={styles.faceFrame}>
          <View style={styles.corner} />
        </View>

        <View style={styles.bottom}>
          <Text style={styles.status}>
            {analyzing
              ? t(
                  "እየመረመርኩ ነው...",
                  "Analyzing..."
                )
              : status}
          </Text>

          <Text style={styles.faceStatus}>
            {faceFound
              ? t(
                  "✓ ፊት ተለይቷል",
                  "✓ Face detected"
                )
              : t(
                  "ፊት እየፈለግኩ ነው",
                  "Searching for face"
                )}
          </Text>

          <ScrollView style={styles.messageBox}>
            <Text style={styles.message}>
              {message}
            </Text>
          </ScrollView>

          {!!voiceStatus && (
            <Text style={styles.voiceStatus}>
              {voiceStatus}
            </Text>
          )}

          <View style={styles.row}>
            <TouchableOpacity
              style={styles.button}
              onPress={changeLanguage}
            >
              <Text style={styles.buttonText}>
                {language === "am"
                  ? "English"
                  : "አማርኛ"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.button}
              onPress={flipCamera}
            >
              <Text style={styles.buttonText}>
                {t(
                  "ካሜራ ቀይር",
                  "Flip Camera"
                )}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.button}
              onPress={analyzeFace}
            >
              <Text style={styles.buttonText}>
                {t(
                  "አሁን መርምር",
                  "Analyze"
                )}
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.voiceButton}
            onPress={testVoice}
          >
            <Text style={styles.voiceButtonText}>
              🔊 {t(
                "ድምፅ ሞክር",
                "Test Voice"
              )}
            </Text>
          </TouchableOpacity>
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
    height: 100,
    marginBottom: 10
  },

  message: {
    color: "#FFFFFF",
    textAlign: "center",
    fontSize: 17,
    lineHeight: 28
  },

  voiceStatus: {
    color: "#00D9FF",
    textAlign: "center",
    fontSize: 12,
    marginBottom: 5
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
  },

  voiceButton: {
    backgroundColor: "#0756A8",
    padding: 12,
    borderRadius: 15,
    alignItems: "center",
    marginTop: 10
  },

  voiceButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "bold"
  }
});
