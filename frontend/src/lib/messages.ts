export type Lang = "en" | "hi" | "mr";
export const LANGS: [Lang, string][] = [["en", "English"], ["hi", "हिन्दी"], ["mr", "मराठी"]];

const en = {
  mine: "My booklets", profile: "My details", profile_note: "These details go on your name slip when you apply. They stay sealed until you agree to share them.", save: "Save", settings: "Settings", sign_out: "Sign out", no_papers: "No new paper is open right now.", st_ready: "Ready to start", st_writing: "In progress", st_marking: "Being marked", st_marked: "Marked",
  papers: "Open papers", apply: "Get my booklet", pay: "lakh a year", minutes: "minutes",
  slip_title: "Fill in your name slip", slip_note: "This slip is torn off and stored in a separate vault. Examiners get only your booklet code.",
  name: "Name", email: "Email", college: "College", tier: "College type", degree: "Degree and year", cgpa: "CGPA",
  well_known: "Well known", other: "Other", unranked: "Unranked", seal: "Tear off and seal",
  ready_title: "Your booklet is ready", ready_1: "The clock runs on the server and starts when you open the paper.",
  ready_2: "Your work saves on its own. If the network drops, keep writing.", ready_3: "No camera and no microphone.",
  ai_yes: "AI tools are allowed. You must be able to explain your work.", ai_no: "AI tools are not allowed for this paper.",
  start: "Open the paper", rules: "Pricing rules", log: "Server log", run: "Run tests", running: "Running", hand_repair: "Hand in repair",
  hand_final: "Hand in booklet", saved: "Saved", saving: "Saving", offline: "Offline. Kept on this device", plain: "Plain editor", rich: "Code editor",
  your_code: "Your code", first_run: "Run the tests to see where the starter code fails.", explain: "Explain your work",
  time_up: "Time is over. Hand in to submit your last saved work.", add_method: "Add this method",
  result_title: "Your marks", pending: "An examiner still has to mark two parts.", skills: "What your work proves", next: "Where this fits",
  practice: "Practise", have: "Proved", missing: "Still to prove", name_ask: "The company is asking for your name", purpose: "Purpose",
  share: "Share for 15 minutes", keep: "Keep my name sealed", shared: "Your name is shared until", revoke: "Stop sharing", declined: "Your name stays sealed.",
  revoked: "You stopped sharing your name.", case_ask: "A reviewer has a question", case_text: "The file you handed in differs from your last saved version. This is not an accusation. Tell the reviewer what happened.",
  send: "Send reply", case_wait: "A reviewer is looking at a difference between your last save and your hand-in.", back: "All papers", switch: "Switch account",
  practice_note: "Suggestions only. Nothing is sent to any company.", confirm_hand: "You cannot return to this section. Hand it in?",
};
type Messages = typeof en;

const hi: Messages = {
  mine: "मेरी कॉपियाँ", profile: "मेरी जानकारी", profile_note: "आवेदन करते समय यही जानकारी नाम पर्ची पर जाती है। आपकी अनुमति तक यह सील रहती है।", save: "सेव कीजिए", settings: "सेटिंग", sign_out: "साइन आउट", no_papers: "अभी कोई नया पेपर खुला नहीं है।", st_ready: "शुरू करने के लिए तैयार", st_writing: "जारी है", st_marking: "जाँच हो रही है", st_marked: "जाँच पूरी",
  papers: "खुले पेपर", apply: "मेरी कॉपी दीजिए", pay: "लाख सालाना", minutes: "मिनट",
  slip_title: "अपनी नाम पर्ची भरिए", slip_note: "यह पर्ची फाड़कर अलग तिजोरी में रखी जाती है। जाँचने वाले को सिर्फ़ कॉपी का कोड मिलता है।",
  name: "नाम", email: "ईमेल", college: "कॉलेज", tier: "कॉलेज का प्रकार", degree: "डिग्री और वर्ष", cgpa: "CGPA",
  well_known: "जाना-माना", other: "अन्य", unranked: "बिना रैंक", seal: "फाड़कर सील कीजिए",
  ready_title: "आपकी कॉपी तैयार है", ready_1: "घड़ी सर्वर पर चलती है और पेपर खोलते ही शुरू होती है।",
  ready_2: "आपका काम अपने आप सेव होता है। नेटवर्क जाए तो भी लिखते रहिए।", ready_3: "कैमरा और माइक की ज़रूरत नहीं।",
  ai_yes: "AI टूल इस्तेमाल कर सकते हैं। पर अपना काम समझाना होगा।", ai_no: "इस पेपर में AI टूल की अनुमति नहीं है।",
  start: "पेपर खोलिए", rules: "कीमत के नियम", log: "सर्वर log", run: "टेस्ट चलाइए", running: "चल रहा है", hand_repair: "सुधार जमा कीजिए",
  hand_final: "कॉपी जमा कीजिए", saved: "सेव हुआ", saving: "सेव हो रहा है", offline: "ऑफ़लाइन। इसी फ़ोन पर रखा है", plain: "सादा एडिटर", rich: "कोड एडिटर",
  your_code: "आपका कोड", first_run: "टेस्ट चलाकर देखिए कि शुरुआती कोड कहाँ अटकता है।", explain: "अपना काम समझाइए",
  time_up: "समय पूरा हुआ। जमा करने पर आपका आख़िरी सेव किया काम जाएगा।", add_method: "यह method जोड़िए",
  result_title: "आपके अंक", pending: "दो हिस्से अभी परीक्षक को जाँचने हैं।", skills: "आपके काम से क्या साबित हुआ", next: "यह कहाँ काम आएगा",
  practice: "अभ्यास", have: "साबित", missing: "साबित करना बाक़ी", name_ask: "कंपनी आपका नाम जानना चाहती है", purpose: "कारण",
  share: "15 मिनट के लिए बताइए", keep: "नाम सील रहने दीजिए", shared: "आपका नाम इस समय तक दिखेगा", revoke: "नाम दिखाना बंद कीजिए", declined: "आपका नाम सील है।",
  revoked: "आपने नाम दिखाना बंद कर दिया।", case_ask: "समीक्षक का एक सवाल है", case_text: "जमा की गई फ़ाइल आपके आख़िरी सेव से अलग है। यह आरोप नहीं है। बताइए क्या हुआ था।",
  send: "जवाब भेजिए", case_wait: "समीक्षक आपके आख़िरी सेव और जमा कॉपी का अंतर देख रहे हैं।", back: "सारे पेपर", switch: "खाता बदलिए",
  practice_note: "ये सिर्फ़ सुझाव हैं। किसी कंपनी को कुछ नहीं भेजा जाता।", confirm_hand: "इस हिस्से में वापस नहीं आ सकेंगे। जमा करें?",
};

const mr: Messages = {
  mine: "माझ्या उत्तरपत्रिका", profile: "माझी माहिती", profile_note: "अर्ज करताना हीच माहिती नावाच्या चिठ्ठीवर जाते. तुम्ही परवानगी देईपर्यंत ती सील राहते.", save: "सेव्ह करा", settings: "सेटिंग्ज", sign_out: "साइन आउट", no_papers: "सध्या कोणताही नवीन पेपर खुला नाही.", st_ready: "सुरू करण्यासाठी तयार", st_writing: "चालू आहे", st_marking: "तपासणी सुरू आहे", st_marked: "तपासणी झाली",
  papers: "खुले पेपर", apply: "माझी उत्तरपत्रिका द्या", pay: "लाख वार्षिक", minutes: "मिनिटे",
  slip_title: "नावाची चिठ्ठी भरा", slip_note: "ही चिठ्ठी फाडून वेगळ्या तिजोरीत ठेवली जाते. तपासणाऱ्याला फक्त उत्तरपत्रिकेचा कोड मिळतो.",
  name: "नाव", email: "ईमेल", college: "कॉलेज", tier: "कॉलेजचा प्रकार", degree: "पदवी आणि वर्ष", cgpa: "CGPA",
  well_known: "नामांकित", other: "इतर", unranked: "क्रमवारी नसलेले", seal: "फाडून सील करा",
  ready_title: "तुमची उत्तरपत्रिका तयार आहे", ready_1: "घड्याळ सर्व्हरवर चालते आणि पेपर उघडताच सुरू होते.",
  ready_2: "तुमचे काम आपोआप सेव्ह होते. नेटवर्क गेले तरी लिहीत राहा.", ready_3: "कॅमेरा किंवा माइक लागत नाही.",
  ai_yes: "AI साधने वापरू शकता. पण तुमचे काम समजावता आले पाहिजे.", ai_no: "या पेपरमध्ये AI साधनांना परवानगी नाही.",
  start: "पेपर उघडा", rules: "किमतीचे नियम", log: "सर्व्हर log", run: "टेस्ट चालवा", running: "चालू आहे", hand_repair: "दुरुस्ती जमा करा",
  hand_final: "उत्तरपत्रिका जमा करा", saved: "सेव्ह झाले", saving: "सेव्ह होत आहे", offline: "ऑफलाइन. याच फोनवर ठेवले आहे", plain: "साधा एडिटर", rich: "कोड एडिटर",
  your_code: "तुमचा कोड", first_run: "टेस्ट चालवा आणि सुरुवातीचा कोड कुठे अडतो ते पाहा.", explain: "तुमचे काम समजावा",
  time_up: "वेळ संपली. जमा केल्यावर शेवटचे सेव्ह केलेले काम जाईल.", add_method: "ही method जोडा",
  result_title: "तुमचे गुण", pending: "दोन भाग परीक्षकाने अजून तपासायचे आहेत.", skills: "तुमच्या कामातून काय सिद्ध झाले", next: "हे कुठे उपयोगी पडेल",
  practice: "सराव", have: "सिद्ध", missing: "सिद्ध करायचे", name_ask: "कंपनी तुमचे नाव विचारत आहे", purpose: "कारण",
  share: "15 मिनिटांसाठी सांगा", keep: "नाव सील राहू द्या", shared: "तुमचे नाव या वेळेपर्यंत दिसेल", revoke: "नाव दाखवणे थांबवा", declined: "तुमचे नाव सील आहे.",
  revoked: "तुम्ही नाव दाखवणे थांबवले.", case_ask: "समीक्षकाचा एक प्रश्न आहे", case_text: "जमा केलेली फाइल शेवटच्या सेव्हपेक्षा वेगळी आहे. हा आरोप नाही. काय झाले ते सांगा.",
  send: "उत्तर पाठवा", case_wait: "समीक्षक शेवटचे सेव्ह आणि जमा केलेली फाइल यांतील फरक पाहत आहेत.", back: "सर्व पेपर", switch: "खाते बदला",
  practice_note: "हे फक्त सल्ले आहेत. कोणत्याही कंपनीला काही पाठवले जात नाही.", confirm_hand: "या भागात परत येता येणार नाही. जमा करायचे?",
};

export const MESSAGES: Record<Lang, Messages> = { en, hi, mr };
export type MessageKey = keyof Messages;
