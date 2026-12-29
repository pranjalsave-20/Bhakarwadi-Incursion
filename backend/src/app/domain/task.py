"""The validated task catalogue. One paper for now: a broken checkout service."""
from app.config import settings

TASK_DIR = settings.runner_dir / "task"
TASK_ID = "checkout-500"
COVERS = {"java", "debugging", "api", "performance", "edge_cases", "change"}


def source(name: str) -> str:
    return (TASK_DIR / f"{name}.java").read_text(encoding="utf-8")


STARTER = source("Checkout")

LOG = """09:41:07 INFO  POST /checkout cart=1 lines coupon=SAVE50 200 11ms
09:41:12 INFO  POST /checkout cart=3 lines coupon=null
09:41:12 ERROR POST /checkout 500
         java.lang.NullPointerException: "coupon" is null
           at Checkout.total(Checkout.java:28)
09:43:55 WARN  support ticket: bulk discount missing on split lines
09:44:20 WARN  POST /checkout cart=41870 lines 200 6204ms
09:45:02 WARN  finance report: order total is negative (-4000)"""

TEXT = {
    "en": {
        "title": "Checkout is down on your first day",
        "story": "Customers without a coupon get an error at checkout. Support and finance have reported other wrong totals. Read the log, repair the total method, and keep its signature.",
        "rules": [
            "Add up quantity x price for every product. All money is in paise.",
            "The same product can appear on more than one line. Combine those lines first.",
            "If the combined quantity is 10 or more, take 10% off that product.",
            "The coupon SAVE50 takes 5000 paise off. Ignore letter case and outer spaces.",
            "A missing or unknown coupon gives no discount. A total is never below zero.",
            "A quantity of zero or less must throw IllegalArgumentException.",
            "Large carts must stay fast. The log shows one with 41,870 lines.",
        ],
        "change_title": "The requirement just changed",
        "change": "Phones on weak networks send the same payment twice. Add this method to your class. A repeated requestId must return the first total, even if the cart is different. A missing requestId must throw IllegalArgumentException. A failed request must not be remembered.",
        "explain": "In your own words, what was the riskiest bug and how do you know your fix works? Write in any language.",
    },
    "hi": {
        "title": "पहले ही दिन चेकआउट बंद है",
        "story": "जिन ग्राहकों के पास कूपन नहीं है, उन्हें चेकआउट पर error मिल रहा है। सपोर्ट और फ़ाइनेंस ने कुछ और गलत total भी बताए हैं। log पढ़िए, total method ठीक कीजिए और उसका signature वही रखिए।",
        "rules": [
            "हर प्रोडक्ट के लिए quantity x price जोड़िए। सारी रकम पैसे में है।",
            "एक ही प्रोडक्ट कई lines में आ सकता है। पहले उन lines को जोड़िए।",
            "जोड़ी हुई quantity 10 या ज़्यादा हो तो उस प्रोडक्ट पर 10% छूट दीजिए।",
            "SAVE50 कूपन 5000 पैसे कम करता है। छोटे-बड़े अक्षर और आगे-पीछे के space को अनदेखा कीजिए।",
            "कूपन न हो या अनजान हो तो छूट नहीं मिलेगी। total कभी शून्य से कम नहीं होगा।",
            "quantity शून्य या उससे कम हो तो IllegalArgumentException आना चाहिए।",
            "बड़े cart भी तेज़ चलने चाहिए। log में एक cart 41,870 lines का है।",
        ],
        "change_title": "ज़रूरत अभी-अभी बदली है",
        "change": "कमज़ोर नेटवर्क पर फ़ोन एक ही payment दो बार भेज देते हैं। अपनी class में यह method जोड़िए। वही requestId दोबारा आए तो पहला total लौटाइए, चाहे cart अलग हो। requestId न हो तो IllegalArgumentException दीजिए। असफल request को याद नहीं रखना है।",
        "explain": "अपने शब्दों में बताइए: सबसे जोखिम भरा bug कौन सा था, और आपको कैसे पता कि आपका सुधार सही है? किसी भी भाषा में लिखिए।",
    },
    "mr": {
        "title": "पहिल्याच दिवशी चेकआउट बंद आहे",
        "story": "ज्या ग्राहकांकडे कूपन नाही त्यांना चेकआउटला error येतो. सपोर्ट आणि फायनान्सने आणखी काही चुकीचे total कळवले आहेत. log वाचा, total method दुरुस्त करा आणि तिची signature तशीच ठेवा.",
        "rules": [
            "प्रत्येक प्रॉडक्टसाठी quantity x price ची बेरीज करा. सर्व रक्कम पैशांत आहे.",
            "एकच प्रॉडक्ट अनेक lines मध्ये येऊ शकते. आधी त्या lines एकत्र करा.",
            "एकत्र quantity 10 किंवा जास्त असेल तर त्या प्रॉडक्टवर 10% सूट द्या.",
            "SAVE50 कूपन 5000 पैसे कमी करते. अक्षरांचा case आणि बाहेरील space दुर्लक्षित करा.",
            "कूपन नसेल किंवा अनोळखी असेल तर सूट नाही. total कधीही शून्याखाली जात नाही.",
            "quantity शून्य किंवा कमी असेल तर IllegalArgumentException यायला हवी.",
            "मोठे cart सुद्धा वेगाने चालले पाहिजेत. log मध्ये 41,870 lines चा एक cart आहे.",
        ],
        "change_title": "गरज आत्ताच बदलली आहे",
        "change": "कमकुवत नेटवर्कवर फोन एकच payment दोनदा पाठवतात. तुमच्या class मध्ये ही method जोडा. तीच requestId पुन्हा आली तर पहिला total परत द्या, cart वेगळा असला तरी. requestId नसेल तर IllegalArgumentException द्या. अयशस्वी request लक्षात ठेवू नका.",
        "explain": "तुमच्या शब्दांत सांगा: सर्वात धोकादायक bug कोणता होता, आणि तुमची दुरुस्ती बरोबर आहे हे तुम्हाला कसे कळले? कोणत्याही भाषेत लिहा.",
    },
}
CHANGE_SIGNATURE = "public static long charge(String requestId, List<Line> cart, String coupon)"

TEST_LABELS = {
    "no_coupon": "Cart without a coupon", "merge_lines": "Same product on two lines", "coupon": "SAVE50 applied",
    "unknown_coupon": "Unknown coupon ignored", "bulk_at_ten": "Bulk price starts at 10", "no_bulk_at_nine": "No bulk price at 9",
    "mixed_cart": "Mixed cart with coupon", "coupon_floor": "Total never below zero", "order_free": "Line order does not matter",
    "empty_cart": "Empty cart", "bad_quantity": "Bad quantity rejected", "large_order": "Order above ₹2 crore",
    "messy_coupon": "Coupon with spaces and lowercase", "retry_same_total": "Retry returns first total",
    "separate_requests": "Requests stay separate", "missing_request_id": "Missing request ID rejected",
    "failed_not_remembered": "Failed request not stored", "cart_2k": "2,000 products", "cart_60k": "60,000 products",
}

# Skill DNA: each skill points to the exact tests that prove it.
SKILL_EVIDENCE = {
    "Reads and repairs code": ["no_coupon", "merge_lines", "coupon_floor", "order_free"],
    "Follows a contract": ["coupon", "unknown_coupon", "bulk_at_ten", "no_bulk_at_nine", "mixed_cart"],
    "Thinks about odd input": ["empty_cart", "bad_quantity", "large_order", "messy_coupon"],
    "Writes code that scales": ["cart_2k", "cart_60k"],
    "Handles a change request": ["retry_same_total", "separate_requests", "missing_request_id", "failed_not_remembered"],
}
PRACTICE = {
    "Reads and repairs code": "Take a small class with one failing test. Write down the cause before you touch the code.",
    "Follows a contract": "Turn each sentence of a spec into one test, then code against the tests.",
    "Thinks about odd input": "For any method, list the empty, zero, huge and untidy inputs first.",
    "Writes code that scales": "Rewrite a nested loop with a HashMap, then time both at 60,000 items.",
    "Handles a change request": "Build a tiny idempotent endpoint and retry it with a different body.",
}
ROLES = [
    {"title": "Backend developer, payments", "needs": ["Reads and repairs code", "Handles a change request", "Thinks about odd input"]},
    {"title": "QA automation engineer", "needs": ["Follows a contract", "Thinks about odd input"]},
    {"title": "API support engineer", "needs": ["Reads and repairs code", "Follows a contract"]},
    {"title": "Platform engineer, data", "needs": ["Writes code that scales", "Reads and repairs code"]},
]
QUESTIONS = {
    "merge_lines": "Two carts hold the same SKU but your code treats them as different. Why might that happen in Java?",
    "large_order": "What happens in your code when a total goes above 2,147,483,647 paise?",
    "messy_coupon": "A customer types ' save50 '. Walk me through what your code does.",
    "cart_60k": "How many comparisons does your merge step make for 60,000 products?",
    "retry_same_total": "The phone sends the same payment twice. Which line stops a second charge?",
    "missing_request_id": "What does your map store if requestId is null?",
    "bad_quantity": "Should a quantity of -3 reduce the bill? Where do you stop it?",
}
DEFAULT_QUESTIONS = [
    "Your request map never forgets anything. How would you limit its size?",
    "Two servers receive the same retry. What has to change?",
]
