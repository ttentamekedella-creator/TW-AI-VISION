import React, {useState, useEffect, useRef} from "react";
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, Alert, ActivityIndicator, KeyboardAvoidingView,
  Platform, Image
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Speech from "expo-speech";
import * as ImagePicker from "expo-image-picker";
import * as DocumentPicker from "expo-document-picker";
import {StatusBar} from "expo-status-bar";

// AI BY TAKELE
// Use your deployed Google Apps Script Web App URL.
const API_URL = "https://script.google.com/macros/s/AKfycbxIentUJ4Jk56RRvrcT059t7G7G8JMolnCBj4iwQXV82Osl_p-GhhEoO-HtI_hRLS0NCQ/exec";

const FEATURES = [
  ["AI Chat","AI Chat","ጥያቄዎቼን መልስ"],
  ["Languages","ብዙ ቋንቋ","በአማርኛና በእንግሊዝኛ አግዘኝ"],
  ["Camera","የካሜራ AI","የምስል ትንተና አግዘኝ"],
  ["Face","ፊት መለየት","የፊት መለያ ቴክኖሎጂን አብራራ"],
  ["Voice","የድምፅ ረዳት","የድምፅ ረዳት ስራዎች"],
  ["Education","ትምህርት","እንደ መምህር አስተምረኝ"],
  ["Medical","የሕክምና AI","የሕክምና መረጃ አብራራ"],
  ["Laboratory","የላቦራቶሪ","የላብራቶሪ ውጤት አብራራ"],
  ["Documents","PDF Word Excel","ሰነዶችን ለመተንተን አግዘኝ"],
  ["Translation","ትርጉም","ይህን ጽሑፍ ተርጉም"],
  ["Research","ምርምር","ጥልቅ ምርምር አድርግ"],
  ["Maps","ካርታ","የአቅጣጫ መረጃ ስጠኝ"],
  ["Design","የምስል ዲዛይን","የፖስተር ሀሳብ ፍጠር"],
  ["Logo","ሎጎ","የሎጎ ዲዛይን ሀሳብ ስጠኝ"],
  ["Writing","የጽሑፍ ፈጠራ","ጽሑፍ አዘጋጅ"],
  ["Video","ቪዲዮ","የቪዲዮ ስክሪፕት አዘጋጅ"],
  ["Assistant","የግል ረዳት","የግል ረዳት ሁን"],
  ["Reminder","ማስታወሻ","የማስታወሻ እቅድ አዘጋጅ"],
  ["History","የውይይት ታሪክ","የውይይት ታሪክ"],
  ["Security","ደህንነት","የዳታ ደህንነት ምክር"],
  ["Math","ሂሳብ","የሂሳብ ጥያቄ ፍታ"],
  ["Programming","ፕሮግራሚንግ","ኮድ ጻፍና አስተካክል"],
  ["Handwriting","የእጅ ጽሑፍ","የእጅ ጽሑፍ ማንበብ አብራራ"],
  ["OCR","OCR","ምስልን ወደ ጽሑፍ መቀየር አብራራ"],
  ["Audio","የድምፅ ትንተና","የድምፅ ትንተና አግዘኝ"],
  ["CBC","CBC","የCBC ውጤት አብራራ"],
  ["Urine","Urinalysis","የሽንት ውጤት አብራራ"],
  ["Glucose","የደም ስኳር","የደም ስኳር ውጤት አብራራ"],
  ["Reports","የሕክምና ሪፖርት","የሕክምና ሪፖርት አዘጋጅ"],
  ["Medical Terms","የሕክምና ቃላት","የሕክምና ቃላት አብራራ"],
  ["Plants","የእፅዋት መለያ","ስለ እፅዋት አስተምረኝ"],
  ["Animals","የእንስሳት መለያ","ስለ እንስሳት መረጃ ስጠኝ"],
  ["Weather","የአየር ሁኔታ","የአየር ሁኔታ አብራራ"],
  ["Science","ሳይንስ","የሳይንስ ጥያቄ መልስ"],
  ["Computer","ኮምፒውተር","የኮምፒውተር እገዛ"],
  ["Mobile","የስልክ እገዛ","የሞባይል ችግር ፍታ"],
  ["Business","ቢዝነስ","የንግድ እቅድ አዘጋጅ"],
  ["Finance","ፋይናንስ","የገንዘብ እቅድ አዘጋጅ"],
  ["Accounting","ሂሳብ አያያዝ","የገቢና ወጪ ሂሳብ አዘጋጅ"],
  ["Price","የዋጋ ንጽጽር","የዋጋ ንጽጽር አድርግ"],
  ["Sales","የሽያጭ ሪፖርት","የሽያጭ ሪፖርት አዘጋጅ"],
  ["Receipt","ደረሰኝ","ደረሰኝ አዘጋጅ"],
  ["Presentation","ፕረዘንቴሽን","PowerPoint እቅድ አዘጋጅ"],
  ["CV","CV","የስራ CV አዘጋጅ"],
  ["Music","ሙዚቃ","የሙዚቃ ሀሳብ ፍጠር"],
  ["Book","መጽሐፍ","መጽሐፍ አዘጋጅ"],
  ["Poetry","ግጥም","ግጥም ጻፍ"],
  ["Story","ታሪክ","ታሪክ ጻፍ"],
  ["Calendar","ቀን መቁጠሪያ","የሳምንት እቅድ አዘጋጅ"],
  ["Planning","የሥራ እቅድ","የዕለት እቅድ አዘጋጅ"],
  ["Learning","የግል አስተማሪ","የግል አስተማሪ ሁን"],
  ["Exam","ፈተና","የፈተና ጥያቄዎች አዘጋጅ"],
  ["Correction","መልስ ማረሚያ","መልሶቼን አርም"],
  ["English","እንግሊዝኛ","እንግሊዝኛ አስተምረኝ"],
  ["Student","የተማሪ ክትትል","የተማሪ የጥናት እቅድ አዘጋጅ"],
  ["Study Plan","የጥናት እቅድ","የጥናት እቅድ ስጠኝ"],
  ["QR","QR Code","QR Code ማንበብ አብራራ"],
  ["Barcode","Barcode","Barcode ማንበብ አብራራ"],
  ["Product","የምርት መለያ","ስለ ምርት መረጃ ስጠኝ"],
  ["Price Estimate","የእቃ ዋጋ","የእቃ ዋጋ ግምት አድርግ"],
  ["PDF","PDF","PDF ማዘጋጀት አግዘኝ"],
  ["File","የፋይል አስተዳደር","ፋይል አስተዳደር አብራራ"],
  ["Compression","ፋይል መጭመቅ","ፋይል መጭመቅ አብራራ"],
  ["Speech Text","ድምፅ ወደ ጽሑፍ","ድምፅን ወደ ጽሑፍ መቀየር አብራራ"],
  ["Text Speech","ጽሑፍ ወደ ድምፅ","ጽሑፍን ወደ ድምፅ መቀየር አብራራ"],
  ["Editing","የሰነድ ማረም","ሰነድ አርም"],
  ["News","ዜና","የወቅቱን ዜና አብራራ"],
  ["Internet","የድር ፍለጋ","መረጃ ፈልግ"],
  ["Navigation","አቅጣጫ","የጉዞ አቅጣጫ አብራራ"],
  ["Data","የዳታ ትንተና","ዳታ ተንትን"],
  ["Graph","ግራፍ","ግራፍ ማዘጋጀት አግዘኝ"],
  ["Video Analysis","የቪዲዮ ትንተና","ቪዲዮ ትንተና አብራራ"],
  ["Photo PDF","ፎቶ ወደ PDF","ፎቶን ወደ PDF መቀየር አብራራ"],
  ["Profile","የግል መገለጫ","የግል መገለጫ አዘጋጅ"],
  ["PIN","PIN ጥበቃ","የPIN ደህንነት አብራራ"],
  ["Biometric","Biometric","የጣት አሻራ ጥበቃ አብራራ"],
  ["Backup","Backup","የዳታ Backup እቅድ ስጠኝ"],
  ["Restore","Restore","የዳታ Restore አብራራ"],
  ["Permissions","የፈቃድ ቁጥጥር","የApp ፈቃዶችን አብራራ"],
  ["Live Chat","ቀጥታ ውይይት","ቀጥታ ውይይት አግዘኝ"],
  ["Screen Help","የስክሪን እገዛ","የስክሪን ችግር አብራራ"],
  ["Career","የሙያ ምክር","የሙያ ምክር ስጠኝ"],
  ["Project","የፕሮጀክት አስተዳደር","ፕሮጀክት አቀናብር"],
  ["Productivity","የሥራ ማመቻቸት","የሥራ ማመቻቸት ምክር ስጠኝ"],
  ["Growth","የግል እድገት","የግል እድገት እቅድ ስጠኝ"],
  ["Emotion","የስሜት ግንዛቤ","ስለ ስሜት ግንዛቤ አብራራ"],
  ["Command","የድምፅ ትዕዛዝ","የድምፅ ትዕዛዝ አጠቃቀም አብራራ"],
  ["AI Worker","AI ሰራተኛ","እንደ ዲጂታል ሰራተኛ አግዘኝ"],
  ["AI Researcher","AI ተመራማሪ","ጥልቅ ምርምር አድርግ"],
  ["AI Advisor","AI አማካሪ","የሕይወት እቅድ ምክር ስጠኝ"],
  ["AI Organizer","AI አደራጅ","ስራዎቼን አደራጅ"]
];

const CATEGORIES = [
  "ሁሉም","AI Chat","Camera","Voice","Education","Medical",
  "Documents","Business","Creative","Assistant","Security"
];

export default function App() {
  const [messages,setMessages] = useState([]);
  const [input,setInput] = useState("");
  const [loading,setLoading] = useState(false);
  const [voiceOn,setVoiceOn] = useState(true);
  const [selected,setSelected] = useState(null);
  const [category,setCategory] = useState("ሁሉም");
  const [search,setSearch] = useState("");
  const [photo,setPhoto] = useState(null);
  const [file,setFile] = useState(null);
  const [showFeatures,setShowFeatures] = useState(false);
  const scrollRef = useRef(null);

  useEffect(()=>{
    loadHistory();
    return ()=>Speech.stop();
  },[]);

  useEffect(()=>{
    AsyncStorage.setItem("takele_history",JSON.stringify(messages))
      .catch(()=>{});
  },[messages]);

  const loadHistory = async()=>{
    try{
      const saved = await AsyncStorage.getItem("takele_history");
      if(saved) setMessages(JSON.parse(saved));
    }catch(e){}
  };

  const speak = (text)=>{
    if(!voiceOn || !text) return;
    Speech.stop();
    Speech.speak(text,{
      language:"am-ET",
      rate:0.85,
      pitch:1
    });
  };

  const sendMessage = async()=>{
    if((!input.trim() && !selected) || loading) return;

    const question = input.trim() ||
      selected?.[2] ||
      "እባክህ አግዘኝ";

    const finalQuestion = selected
      ? "የAI BY TAKELE አገልግሎት: "+selected[1]+
        "\nየተጠቃሚው ጥያቄ: "+question
      : question;

    const userMessage = {
      id:Date.now().toString(),
      role:"user",
      text:question
    };

    setMessages(old=>[...old,userMessage]);
    setInput("");
    setSelected(null);
    setLoading(true);

    try{
      const response = await fetch(API_URL,{
        method:"POST",
        headers:{
          "Content-Type":"application/json"
        },
        body:JSON.stringify({
          question:finalQuestion,
          language:"am",
          app:"AI BY TAKELE"
        })
      });

      if(!response.ok){
        throw new Error("Server error: "+response.status);
      }

      const data = await response.json();

      const answer =
        data.answer ||
        data.response ||
        data.text ||
        data.result ||
        data.candidates?.[0]?.content?.parts?.[0]?.text;

      if(!answer){
        throw new Error("የAI መልስ አልተገኘም። Backend መልሱን ይፈትሹ።");
      }

      const botMessage = {
        id:(Date.now()+1).toString(),
        role:"assistant",
        text:answer
      };

      setMessages(old=>[...old,botMessage]);
      speak(answer);

    }catch(error){
      setMessages(old=>[
        ...old,
        {
          id:(Date.now()+2).toString(),
          role:"assistant",
          text:"የግንኙነት ስህተት። Internet፣ Apps Script URL እና Backend ፈትሽ።\n"+String(error.message)
        }
      ]);
    }finally{
      setLoading(false);
    }
  };

  const takePhoto = async()=>{
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if(!permission.granted){
      Alert.alert("ፈቃድ","የካሜራ ፈቃድ ያስፈልጋል");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes:["images"],
      quality:0.7,
      base64:true
    });

    if(!result.canceled){
      setPhoto(result.assets[0]);
      Alert.alert(
        "ፎቶ ተዘጋጅቷል",
        "ፎቶው ተመርጧል። የAI ምስል ትንተና ለመስራት Backend የምስል መቀበያ ኮድ መጨመር ያስፈልጋል።"
      );
    }
  };

  const choosePhoto = async()=>{
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes:["images"],
      quality:0.7,
      base64:true
    });
    if(!result.canceled) setPhoto(result.assets[0]);
  };

  const chooseFile = async()=>{
    const result = await DocumentPicker.getDocumentAsync({
      type:["*/*"],
      copyToCacheDirectory:true
    });
    if(!result.canceled){
      setFile(result.assets[0]);
      Alert.alert(
        "ፋይል ተመርጧል",
        result.assets[0].name+
        "\nየፋይል ይዘት ትንተና ከBackend ጋር መገናኘት ይፈልጋል።"
      );
    }
  };

  const clearHistory = ()=>{
    Alert.alert("የውይይት ታሪክ","ሁሉንም ማጥፋት ይፈልጋሉ?",[
      {text:"ተወው"},
      {text:"አጥፋ",style:"destructive",onPress:()=>{
        setMessages([]);
        AsyncStorage.removeItem("takele_history");
      }}
    ]);
  };

  const filtered = FEATURES.filter(item=>{
    const matchesSearch =
      item[1].toLowerCase().includes(search.toLowerCase()) ||
      item[0].toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category==="ሁሉም" ||
      item[0].toLowerCase().includes(category.toLowerCase());

    return matchesSearch && matchesCategory;
  });

  const selectFeature = (item)=>{
    setSelected(item);
    setInput(item[2]);
    setShowFeatures(false);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS==="ios"?"padding":undefined}
    >
      <StatusBar style="light"/>

      <View style={styles.header}>
        <View>
          <Text style={styles.logo}>TW AI</Text>
          <Text style={styles.title}>AI BY TAKELE</Text>
          <Text style={styles.subtitle}>YOUR SUPER INTELLIGENT ASSISTANT</Text>
        </View>
        <TouchableOpacity onPress={clearHistory} style={styles.headerButton}>
          <Text style={styles.headerButtonText}>🗑️</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.status}>
        <View style={styles.dot}/>
        <Text style={styles.statusText}>
          AI SYSTEM • {FEATURES.length} FEATURES
        </Text>
        <TouchableOpacity onPress={()=>{
          setVoiceOn(!voiceOn);
          if(voiceOn) Speech.stop();
        }}>
          <Text style={styles.voiceButton}>{voiceOn?"🔊":"🔇"}</Text>
        </TouchableOpacity>
      </View>

      {showFeatures ? (
        <View style={styles.featurePage}>
          <Text style={styles.sectionTitle}>🚀 AI አገልግሎቶች</Text>
          <TextInput
            style={styles.search}
            placeholder="አገልግሎት ፈልግ..."
            placeholderTextColor="#94A3B8"
            value={search}
            onChangeText={setSearch}
          />
          <ScrollView horizontal showsHorizontalScrollIndicator={false}
            style={{maxHeight:45}}>
            {CATEGORIES.map((cat,index)=>(
              <TouchableOpacity key={index}
                onPress={()=>setCategory(cat)}
                style={[styles.category,
                  category===cat && styles.categoryActive]}>
                <Text style={styles.categoryText}>{cat}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <ScrollView>
            <View style={styles.grid}>
              {filtered.map((item,index)=>(
                <TouchableOpacity
                  key={index}
                  style={styles.feature}
                  onPress={()=>selectFeature(item)}
                >
                  <Text style={styles.featureNumber}>{index+1}</Text>
                  <Text style={styles.featureText}>{item[1]}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
          <TouchableOpacity style={styles.backButton}
            onPress={()=>setShowFeatures(false)}>
            <Text style={styles.buttonText}>ወደ ውይይት ተመለስ</Text>
          </TouchableOpacity>
        </View>
      ):(
        <>
          <ScrollView
            ref={scrollRef}
            style={styles.chat}
            contentContainerStyle={{paddingBottom:20}}
            onContentSizeChange={()=>scrollRef.current?.scrollToEnd({animated:true})}
          >
            {messages.length===0 && (
              <View style={styles.welcome}>
                <Text style={styles.welcomeIcon}>🤖</Text>
                <Text style={styles.welcomeTitle}>እንኳን ወደ AI BY TAKELE በደህና መጡ!</Text>
                <Text style={styles.welcomeText}>
                  ሰላም! እኔ AI BY TAKELE ነኝ።
                  በአማርኛና በእንግሊዝኛ ልረዳዎት ዝግጁ ነኝ።
                </Text>
                <TouchableOpacity style={styles.explore}
                  onPress={()=>setShowFeatures(true)}>
                  <Text style={styles.buttonText}>90 የAI አገልግሎቶችን ይመልከቱ</Text>
                </TouchableOpacity>
              </View>
            )}

            {messages.map(message=>(
              <View key={message.id}
                style={[
                  styles.message,
                  message.role==="user"?styles.userMessage:styles.aiMessage
                ]}>
                <Text style={styles.messageSender}>
                  {message.role==="user"?"YOU":"TW AI"}
                </Text>
                <Text style={styles.messageText}>{message.text}</Text>
                {message.role==="assistant" && (
                  <TouchableOpacity onPress={()=>speak(message.text)}>
                    <Text style={styles.speakButton}>🔊 አንብብ</Text>
                  </TouchableOpacity>
                )}
              </View>
            ))}

            {loading && (
              <View style={styles.loading}>
                <ActivityIndicator color="#38BDF8"/>
                <Text style={styles.loadingText}>AI እያሰበ ነው...</Text>
              </View>
            )}
          </ScrollView>

          {photo && (
            <View style={styles.attachment}>
              <Image source={{uri:photo.uri}} style={styles.preview}/>
              <TouchableOpacity onPress={()=>setPhoto(null)}>
                <Text style={styles.remove}>✕</Text>
              </TouchableOpacity>
            </View>
          )}

          {file && (
            <View style={styles.fileInfo}>
              <Text style={styles.fileText}>📄 {file.name}</Text>
              <TouchableOpacity onPress={()=>setFile(null)}>
                <Text style={styles.remove}>✕</Text>
              </TouchableOpacity>
            </View>
          )}

          {selected && (
            <View style={styles.selected}>
              <Text style={styles.selectedText}>
                የተመረጠው: {selected[1]}
              </Text>
              <TouchableOpacity onPress={()=>setSelected(null)}>
                <Text style={styles.remove}>✕</Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.tools}>
            <TouchableOpacity onPress={()=>setShowFeatures(true)}
              style={styles.tool}>
              <Text style={styles.toolText}>☷ 90 AI</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={takePhoto} style={styles.tool}>
              <Text style={styles.toolText}>📷</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={choosePhoto} style={styles.tool}>
              <Text style={styles.toolText}>🖼️</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={chooseFile} style={styles.tool}>
              <Text style={styles.toolText}>📎</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.inputArea}>
            <TextInput
              style={styles.input}
              placeholder="ጥያቄዎን እዚህ ይጻፉ..."
              placeholderTextColor="#94A3B8"
              value={input}
              onChangeText={setInput}
              multiline
            />
            <TouchableOpacity
              style={styles.send}
              onPress={sendMessage}
              disabled={loading}
            >
              <Text style={styles.sendText}>➤</Text>
            </TouchableOpacity>
          </View>
        </>
      )}

      <Text style={styles.footer}>AI BY TAKELE © 2026 • TW AI</Text>
    </KeyboardAvoidingView>
  );
}

const styles=StyleSheet.create({
  container:{flex:1,backgroundColor:"#071426",paddingTop:42},
  header:{paddingHorizontal:17,paddingVertical:12,flexDirection:"row",
    justifyContent:"space-between",alignItems:"center"},
  logo:{color:"#38BDF8",fontSize:27,fontWeight:"900"},
  title:{color:"#FFFFFF",fontSize:21,fontWeight:"bold"},
  subtitle:{color:"#94A3B8",fontSize:9,marginTop:3},
  headerButton:{backgroundColor:"#1E3A5F",padding:12,borderRadius:12},
  headerButtonText:{fontSize:20},
  status:{backgroundColor:"#10243C",marginHorizontal:14,padding:11,
    borderRadius:12,flexDirection:"row",alignItems:"center"},
  dot:{width:9,height:9,borderRadius:10,backgroundColor:"#22C55E",marginRight:9},
  statusText:{color:"#CBD5E1",flex:1,fontSize:12,fontWeight:"bold"},
  voiceButton:{fontSize:20},
  chat:{flex:1,paddingHorizontal:13,marginTop:12},
  welcome:{alignItems:"center",padding:20,marginTop:35},
  welcomeIcon:{fontSize:65},
  welcomeTitle:{color:"#38BDF8",fontSize:19,fontWeight:"bold",textAlign:"center",marginTop:15},
  welcomeText:{color:"#CBD5E1",fontSize:15,textAlign:"center",lineHeight:25,marginTop:12},
  explore:{backgroundColor:"#0756A8",padding:14,borderRadius:12,marginTop:20},
  message:{padding:13,borderRadius:14,marginVertical:6,maxWidth:"92%"},
  userMessage:{backgroundColor:"#0756A8",alignSelf:"flex-end"},
  aiMessage:{backgroundColor:"#142A43",alignSelf:"flex-start"},
  messageSender:{color:"#7DD3FC",fontSize:10,fontWeight:"bold",marginBottom:6},
  messageText:{color:"#FFFFFF",fontSize:15,lineHeight:24},
  speakButton:{color:"#38BDF8",marginTop:10,fontWeight:"bold"},
  loading:{flexDirection:"row",alignItems:"center",padding:12},
  loadingText:{color:"#38BDF8",marginLeft:10},
  tools:{flexDirection:"row",justifyContent:"space-around",padding:8},
  tool:{backgroundColor:"#142A43",padding:10,borderRadius:10,minWidth:48,alignItems:"center"},
  toolText:{color:"#FFFFFF",fontWeight:"bold"},
  inputArea:{flexDirection:"row",paddingHorizontal:12,paddingBottom:8,alignItems:"center"},
  input:{flex:1,backgroundColor:"#142A43",color:"#FFFFFF",borderRadius:14,
    padding:13,maxHeight:110,fontSize:15},
  send:{backgroundColor:"#0756A8",marginLeft:8,width:48,height:48,
    borderRadius:14,alignItems:"center",justifyContent:"center"},
  sendText:{color:"#FFFFFF",fontSize:25},
  footer:{color:"#64748B",textAlign:"center",fontSize:10,padding:7},
  featurePage:{flex:1,padding:13},
  sectionTitle:{color:"#38BDF8",fontSize:20,fontWeight:"bold",marginBottom:12},
  search:{backgroundColor:"#142A43",color:"#FFFFFF",padding:12,borderRadius:10,marginBottom:10},
  category:{backgroundColor:"#142A43",padding:10,borderRadius:10,marginRight:7},
  categoryActive:{backgroundColor:"#0756A8"},
  categoryText:{color:"#FFFFFF",fontSize:12},
  grid:{flexDirection:"row",flexWrap:"wrap",justifyContent:"space-between",paddingVertical:12},
  feature:{width:"48%",backgroundColor:"#142A43",padding:13,borderRadius:12,marginBottom:9,minHeight:67},
  featureNumber:{color:"#38BDF8",fontSize:10},
  featureText:{color:"#FFFFFF",fontSize:14,fontWeight:"bold",marginTop:5},
  backButton:{backgroundColor:"#0756A8",padding:13,borderRadius:12,alignItems:"center"},
  buttonText:{color:"#FFFFFF",fontWeight:"bold"},
  attachment:{flexDirection:"row",alignItems:"center",padding:7},
  preview:{width:65,height:65,borderRadius:10},
  remove:{color:"#F87171",fontSize:19,padding:10},
  fileInfo:{flexDirection:"row",alignItems:"center",backgroundColor:"#142A43",padding:5},
  fileText:{color:"#FFFFFF",flex:1},
  selected:{backgroundColor:"#142A43",padding:8,marginHorizontal:12,
    borderRadius:9,flexDirection:"row",alignItems:"center"},
  selectedText:{color:"#38BDF8",flex:1}
});
