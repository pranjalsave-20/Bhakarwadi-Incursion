import type { Lang } from "./messages";

/** Hindi and Marathi for short labels that the API returns in English. */
const TEXT: Record<string, [string, string]> = {
  "Section": ["हिस्सा", "भाग"], "Marked by": ["किसने जाँचा", "कोणी तपासले"], "Out of": ["कुल", "पैकी"], "Marks": ["अंक", "गुण"],
  "Examiner": ["परीक्षक", "परीक्षक"], "Total": ["कुल अंक", "एकूण गुण"], "Total so far": ["अब तक के अंक", "आतापर्यंतचे गुण"], "tests": ["टेस्ट", "टेस्ट"],
  "Works correctly": ["सही चलता है", "बरोबर चालते"], "Handles load": ["भार संभालता है", "भार पेलते"], "Handles odd input": ["अजीब input संभालता है", "विचित्र input हाताळते"],
  "Adapts to change": ["बदलाव अपनाता है", "बदल स्वीकारते"], "Readable and safe": ["साफ़ और सुरक्षित", "सुवाच्य आणि सुरक्षित"], "Explains the work": ["काम समझाता है", "काम समजावते"],
  "Reads and repairs code": ["कोड पढ़कर सुधारना", "कोड वाचून दुरुस्त करणे"], "Follows a contract": ["तय नियम मानना", "ठरलेले नियम पाळणे"], "Thinks about odd input": ["अजीब input सोचना", "विचित्र input चा विचार"],
  "Writes code that scales": ["बड़े भार वाला कोड लिखना", "मोठ्या भाराचा कोड लिहिणे"], "Handles a change request": ["बदली ज़रूरत संभालना", "बदललेली गरज हाताळणे"],
  "Passed": ["पास", "पास"], "Wrong answer": ["ग़लत जवाब", "चुकीचे उत्तर"], "Crashed": ["क्रैश हुआ", "क्रॅश झाले"], "Too slow": ["बहुत धीमा", "खूप हळू"],
  "Cart without a coupon": ["बिना कूपन का cart", "कूपनशिवाय cart"], "Same product on two lines": ["दो lines में एक प्रोडक्ट", "दोन lines मध्ये एकच प्रॉडक्ट"], "SAVE50 applied": ["SAVE50 लगा", "SAVE50 लागू"],
  "Unknown coupon ignored": ["अनजान कूपन अनदेखा", "अनोळखी कूपन दुर्लक्षित"], "Bulk price starts at 10": ["10 पर थोक छूट शुरू", "10 पासून घाऊक सूट"], "No bulk price at 9": ["9 पर थोक छूट नहीं", "9 ला घाऊक सूट नाही"],
  "Mixed cart with coupon": ["मिला-जुला cart, कूपन सहित", "मिश्र cart, कूपनसह"], "Total never below zero": ["total शून्य से कम नहीं", "total शून्याखाली नाही"], "Line order does not matter": ["lines के क्रम से फ़र्क नहीं", "lines च्या क्रमाने फरक नाही"],
  "Empty cart": ["खाली cart", "रिकामा cart"], "Bad quantity rejected": ["ग़लत quantity नामंज़ूर", "चुकीची quantity नाकारली"], "Order above ₹2 crore": ["₹2 करोड़ से बड़ा order", "₹2 कोटींपेक्षा मोठी order"],
  "Coupon with spaces and lowercase": ["space और छोटे अक्षर वाला कूपन", "space आणि लहान अक्षरांचे कूपन"], "Retry returns first total": ["दोबारा भेजने पर पहला total", "पुन्हा पाठवल्यास पहिला total"], "Requests stay separate": ["हर request अलग", "प्रत्येक request वेगळी"],
  "Missing request ID rejected": ["बिना ID की request नामंज़ूर", "ID नसलेली request नाकारली"], "Failed request not stored": ["असफल request याद नहीं", "अयशस्वी request साठवली नाही"], "2,000 products": ["2,000 प्रोडक्ट", "2,000 प्रॉडक्ट"], "60,000 products": ["60,000 प्रोडक्ट", "60,000 प्रॉडक्ट"],
  "Take a small class with one failing test. Write down the cause before you touch the code.": ["एक फ़ेल होते टेस्ट वाली छोटी class लीजिए। कोड छूने से पहले कारण लिखिए।", "एक फेल होणारी टेस्ट असलेली छोटी class घ्या. कोडला हात लावण्यापूर्वी कारण लिहा."],
  "Turn each sentence of a spec into one test, then code against the tests.": ["नियमों के हर वाक्य का एक टेस्ट बनाइए, फिर कोड लिखिए।", "नियमांतील प्रत्येक वाक्याची एक टेस्ट बनवा, मग कोड लिहा."],
  "For any method, list the empty, zero, huge and untidy inputs first.": ["हर method के लिए पहले खाली, शून्य, बहुत बड़े और बेढंगे input लिखिए।", "प्रत्येक method साठी आधी रिकामे, शून्य, प्रचंड आणि अव्यवस्थित input लिहा."],
  "Rewrite a nested loop with a HashMap, then time both at 60,000 items.": ["nested loop को HashMap से लिखिए, फिर 60,000 items पर दोनों का समय नापिए।", "nested loop HashMap ने लिहा, मग 60,000 items वर दोन्हींचा वेळ मोजा."],
  "Build a tiny idempotent endpoint and retry it with a different body.": ["एक छोटा idempotent endpoint बनाइए और अलग body से दोबारा भेजिए।", "एक छोटा idempotent endpoint बनवा आणि वेगळ्या body ने पुन्हा पाठवा."],
  "Backend developer, payments": ["बैकएंड डेवलपर, पेमेंट", "बॅकएंड डेव्हलपर, पेमेंट"], "QA automation engineer": ["QA ऑटोमेशन इंजीनियर", "QA ऑटोमेशन इंजिनिअर"],
  "API support engineer": ["API सपोर्ट इंजीनियर", "API सपोर्ट इंजिनिअर"], "Platform engineer, data": ["प्लेटफ़ॉर्म इंजीनियर, डेटा", "प्लॅटफॉर्म इंजिनिअर, डेटा"],
};
export const translate = (lang: Lang) => (text: string) => (lang === "en" ? text : TEXT[text]?.[lang === "hi" ? 0 : 1] ?? text);
