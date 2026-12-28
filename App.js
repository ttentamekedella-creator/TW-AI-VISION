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

import * as Speech from "expo-speech";

import {
  useSpeechRecognitionEvent,
  ExpoSpeechRecognitionModule
} from "expo-speech-recognition";

import { StatusBar } from "expo-status-bar";

export default function App() {
  const [permission, requestPermission] =
    useCameraPermissions();

  const [language, setLanguage] =
    useState("am");

  const [message, setMessage] =
    useState("AI BY TAKELE");

  const [listening, setListening] =
    useState(false);

  const [speaking, setSpeaking] =
    useState(false);

  const [facing, setFacing] =
    useState("front");

  const cameraRef = useRef(null);

  const activeRef = useRef(false);

  const speakingRef = useRef(false);

  const processingRef = useRef(false);

  const listeningRef = useRef(false);

  const languageRef = useRef("am");

  const lastTextRef = useRef("");

  const retryRef = useRef(null);

  const t = (am, en) =>
    languageRef.current === "am" ? am : en;

  function scheduleListening() {
    clearTimeout(retryRef.current);

    retryRef.current = setTimeout(() => {
      startListening();
    }, 700);
  }

  function speak(text, restart = true) {
    if (!activeRef.current) return;

    speakingRef.current = true;

    setSpeaking(true);

    setMessage(text);

    Speech.stop();

    Speech.speak(text, {
      language:
        languageRef.current === "am"
          ? "am-ET"
          : "en-US",

      rate: 0.9,

      pitch: 1,

      onDone: () => {
        speakingRef.current = false;

        setSpeaking(false);

        if (restart) {
          scheduleListening();
        }
      },

      onError: () => {
        speakingRef.current = false;

        setSpeaking(false);
      }
    });
  }

  async function startListening() {
    if (
      !activeRef.current ||
      speakingRef.current ||
      processingRef.current ||
      listeningRef.current
    ) {
      return;
    }

    try {
      const result =
        await ExpoSpeechRecognitionModule
          .requestPermissionsAsync();

      if (!result.granted) {
        setMessage(
          t(
            "የማይክሮፎን ፈቃድ ያስፈልጋል።",
            "Microphone permission is required."
          )
        );

        return;
      }

      listeningRef.current = true;

      ExpoSpeechRecognitionModule.start({
        lang:
          languageRef.current === "am"
            ? "am-ET"
            : "en-US",

        interimResults: true,

        continuous: false,

        maxAlternatives: 1
      });
    } catch (error) {
      listeningRef.current = false;

      console.log(error);
    }
  }

  function stopListening() {
    clearTimeout(retryRef.current);

    listeningRef.current = false;

    setListening(false);

    try {
      ExpoSpeechRecognitionModule.stop();
    } catch (error) {
      console.log(error);
    }
  }

  function answerPerson(input) {
    const text = String(input || "")
      .toLowerCase()
      .trim();

    if (
      text.includes("ማን ሰራህ") ||
      text.includes("ማን ሠራህ") ||
      text.includes("የሰራህ") ||
      text.includes("የሠራህ") ||
      text.includes("የፈጠረህ") ||
      text.includes("who made you") ||
      text.includes("who created you")
    ) {
      return t(
        "እኔን የሰራኝ ታከለ ዋጋው ነው። እኔ AI BY TAKELE የተባልኩ ዲጂታል ረዳት ነኝ።",
        "I was created by Takele Wagaw. I am AI BY TAKELE, a digital assistant."
      );
    }

    if (
      text.includes("ማን ነህ") ||
      text.includes("ምንድን ነህ") ||
      text.includes("ስምህ") ||
      text.includes("what is your name") ||
      text.includes("who are you")
    ) {
      return t(
        "እኔ AI BY TAKELE ነኝ። ጥያቄዎችህን በድምፅ ለመመለስ ተዘጋጅቻለሁ።",
        "I am AI BY TAKELE. I can respond to your questions by voice."
      );
    }

    if (
      text.includes("ምን ታደርጋለህ") ||
      text.includes("ምን ትችላለህ") ||
      text.includes("what can you do")
    ) {
      return t(
        "እኔ የምትናገረውን አዳምጣለሁ። ለምለየው ጥያቄ በድምፅ መልስ እሰጣለሁ።",
        "I can listen and answer recognized questions by voice."
      );
    }

    if (
      text.includes("እንዴት ነህ") ||
      text.includes("how are you")
    ) {
      return t(
        "በጥሩ ሁኔታ እየሰራሁ ነው። አንተስ እንዴት ነህ?",
        "I am working well. How are you?"
      );
    }

    if (
      text.includes("ሰላም") ||
      text.includes("hello") ||
      text === "hi"
    ) {
      return t(
        "ሰላም። እንዴት ነህ? ምን ልርዳህ?",
        "Hello. How can I help you?"
      );
    }

    if (
      text.includes("አመሰግናለሁ") ||
      text.includes("thank")
    ) {
      return t(
        "ምንም አይደል። ሌላ ጥያቄ አለህ?",
        "You are welcome. Do you have another question?"
      );
    }

    return t(
      "ጥያቄህን ሙሉ በሙሉ አልተረዳሁትም። እባክህ ደግመህ ንገረኝ።",
      "I did not fully understand. Please say it again."
    );
  }

  useSpeechRecognitionEvent("start", () => {
    listeningRef.current = true;

    setListening(true);
  });

  useSpeechRecognitionEvent("result", (event) => {
    const text =
      event.results?.[0]?.transcript || "";

    if (!text) return;

    lastTextRef.current = text;

    if (event.isFinal) {
      processingRef.current = true;

      setMessage(text);

      try {
        ExpoSpeechRecognitionModule.stop();
      } catch (error) {
        console.log(error);
      }

      const answer = answerPerson(text);

      processingRef.current = false;

      speak(answer);
    }
  });

  useSpeechRecognitionEvent("end", () => {
    listeningRef.current = false;

    setListening(false);

    if (
      activeRef.current &&
      !speakingRef.current &&
      !processingRef.current
    ) {
      scheduleListening();
    }
  });

  useSpeechRecognitionEvent("error", (event) => {
    listeningRef.current = false;

    setListening(false);

    if (
      event.error === "no-speech" ||
      event.error === "aborted"
    ) {
      if (!speakingRef.current) {
        scheduleListening();
      }

      return;
    }

    setMessage(
      t(
        "የድምፅ ማዳመጫ ችግር አለ።",
        "Speech recognition is unavailable."
      )
    );
  });

  useEffect(() => {
    activeRef.current = true;

    const timer = setTimeout(() => {
      speak(
        t(
          "ሰላም። እኔ AI BY TAKELE ነኝ። እያዳመጥኩህ ነው። ምን ልርዳህ?",
          "Hello. I am AI BY TAKELE. How can I help you?"
        )
      );
    }, 1500);

    return () => {
      activeRef.current = false;

      clearTimeout(timer);

      clearTimeout(retryRef.current);

      Speech.stop();

      try {
        ExpoSpeechRecognitionModule.stop();
      } catch (error) {
        console.log(error);
      }
    };
  }, []);

  function changeLanguage() {
    const next =
      languageRef.current === "am"
        ? "en"
        : "am";

    languageRef.current = next;

    setLanguage(next);

    stopListening();

    Speech.stop();

    speakingRef.current = false;

    setSpeaking(false);

    setTimeout(() => {
      speak(
        next === "am"
          ? "የአማርኛ ቋንቋ ተመርጧል። ምን ልርዳህ?"
          : "English language selected. How can I help you?"
      );
    }, 500);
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
            ካሜራ ክፈት / Open Camera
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
      />

      <View style={styles.overlay}>
        <View style={styles.header}>
          <Text style={styles.title}>
            AI BY TAKELE
          </Text>

          <Text style={styles.subtitle}>
            {language === "am"
              ? "ብልህ የድምፅ ረዳት"
              : "INTELLIGENT VOICE ASSISTANT"}
          </Text>
        </View>

        <View style={styles.faceFrame} />

        <View style={styles.bottom}>
          <Text style={styles.status}>
            {speaking
              ? language === "am"
                ? "እየተናገረ ነው..."
                : "Speaking..."
              : listening
              ? language === "am"
                ? "እያዳመጠ ነው..."
                : "Listening..."
              : "AI READY"}
          </Text>

          <ScrollView
            style={styles.messageBox}
            contentContainerStyle={{
              flexGrow: 1,
              justifyContent: "center"
            }}
          >
            <Text style={styles.message}>
              {message}
            </Text>
          </ScrollView>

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
              onPress={() =>
                setFacing(
                  facing === "front"
                    ? "back"
                    : "front"
                )
              }
            >
              <Text style={styles.buttonText}>
                {language === "am"
                  ? "ካሜራ ቀይር"
                  : "Flip Camera"}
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
    borderRadius: 100,
    alignSelf: "center",
    backgroundColor: "transparent"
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
    marginBottom: 12
  },

  messageBox: {
    height: 110,
    marginBottom: 15
  },

  message: {
    color: "#FFFFFF",
    textAlign: "center",
    fontSize: 19,
    lineHeight: 30
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10
  },

  button: {
    flex: 1,
    backgroundColor: "#0756A8",
    padding: 15,
    borderRadius: 15,
    alignItems: "center",
    marginTop: 10
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "bold"
  }
});
