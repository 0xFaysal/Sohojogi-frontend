// Bangladesh geographic data for cascading address dropdowns
// Structure: Division → District → Thana/Upazila → Post Office

const bangladeshGeo = {
    divisions: [
        {value: "dhaka", label: "ঢাকা (Dhaka)"},
        {value: "chittagong", label: "চট্টগ্রাম (Chittagong)"},
        {value: "rajshahi", label: "রাজশাহী (Rajshahi)"},
        {value: "khulna", label: "খুলনা (Khulna)"},
        {value: "barisal", label: "বরিশাল (Barisal)"},
        {value: "sylhet", label: "সিলেট (Sylhet)"},
        {value: "rangpur", label: "রংপুর (Rangpur)"},
        {value: "mymensingh", label: "ময়মনসিংহ (Mymensingh)"},
    ],

    districts: {
        dhaka: [
            {value: "dhaka", label: "ঢাকা (Dhaka)"},
            {value: "gazipur", label: "গাজীপুর (Gazipur)"},
            {value: "narayanganj", label: "নারায়ণগঞ্জ (Narayanganj)"},
            {value: "tangail", label: "টাঙ্গাইল (Tangail)"},
            {value: "kishoreganj", label: "কিশোরগঞ্জ (Kishoreganj)"},
            {value: "manikganj", label: "মানিকগঞ্জ (Manikganj)"},
            {value: "munshiganj", label: "মুন্সীগঞ্জ (Munshiganj)"},
            {value: "narsingdi", label: "নরসিংদী (Narsingdi)"},
            {value: "faridpur", label: "ফরিদপুর (Faridpur)"},
            {value: "gopalganj", label: "গোপালগঞ্জ (Gopalganj)"},
            {value: "madaripur", label: "মাদারীপুর (Madaripur)"},
            {value: "rajbari", label: "রাজবাড়ী (Rajbari)"},
            {value: "shariatpur", label: "শরীয়তপুর (Shariatpur)"},
        ],
        chittagong: [
            {value: "chittagong", label: "চট্টগ্রাম (Chittagong)"},
            {value: "comilla", label: "কুমিল্লা (Comilla)"},
            {value: "coxsbazar", label: "কক্সবাজার (Cox's Bazar)"},
            {value: "brahmanbaria", label: "ব্রাহ্মণবাড়িয়া (Brahmanbaria)"},
            {value: "chandpur", label: "চাঁদপুর (Chandpur)"},
            {value: "feni", label: "ফেনী (Feni)"},
            {value: "lakshmipur", label: "লক্ষ্মীপুর (Lakshmipur)"},
            {value: "noakhali", label: "নোয়াখালী (Noakhali)"},
            {value: "rangamati", label: "রাঙামাটি (Rangamati)"},
            {value: "bandarban", label: "বান্দরবান (Bandarban)"},
            {value: "khagrachhari", label: "খাগড়াছড়ি (Khagrachhari)"},
        ],
        rajshahi: [
            {value: "rajshahi", label: "রাজশাহী (Rajshahi)"},
            {value: "bogra", label: "বগুড়া (Bogra)"},
            {value: "pabna", label: "পাবনা (Pabna)"},
            {value: "natore", label: "নাটোর (Natore)"},
            {value: "naogaon", label: "নওগাঁ (Naogaon)"},
            {value: "nawabganj", label: "নবাবগঞ্জ (Nawabganj)"},
            {value: "sirajganj", label: "সিরাজগঞ্জ (Sirajganj)"},
            {value: "joypurhat", label: "জয়পুরহাট (Joypurhat)"},
        ],
        khulna: [
            {value: "khulna", label: "খুলনা (Khulna)"},
            {value: "jessore", label: "যশোর (Jessore)"},
            {value: "satkhira", label: "সাতক্ষীরা (Satkhira)"},
            {value: "bagerhat", label: "বাগেরহাট (Bagerhat)"},
            {value: "chuadanga", label: "চুয়াডাঙ্গা (Chuadanga)"},
            {value: "jhenaidah", label: "ঝিনাইদহ (Jhenaidah)"},
            {value: "kushtia", label: "কুষ্টিয়া (Kushtia)"},
            {value: "magura", label: "মাগুরা (Magura)"},
            {value: "meherpur", label: "মেহেরপুর (Meherpur)"},
            {value: "narail", label: "নড়াইল (Narail)"},
        ],
        barisal: [
            {value: "barisal", label: "বরিশাল (Barisal)"},
            {value: "bhola", label: "ভোলা (Bhola)"},
            {value: "jhalokathi", label: "ঝালকাঠি (Jhalokathi)"},
            {value: "patuakhali", label: "পটুয়াখালী (Patuakhali)"},
            {value: "pirojpur", label: "পিরোজপুর (Pirojpur)"},
            {value: "barguna", label: "বরগুনা (Barguna)"},
        ],
        sylhet: [
            {value: "sylhet", label: "সিলেট (Sylhet)"},
            {value: "habiganj", label: "হবিগঞ্জ (Habiganj)"},
            {value: "moulvibazar", label: "মৌলভীবাজার (Moulvibazar)"},
            {value: "sunamganj", label: "সুনামগঞ্জ (Sunamganj)"},
        ],
        rangpur: [
            {value: "rangpur", label: "রংপুর (Rangpur)"},
            {value: "dinajpur", label: "দিনাজপুর (Dinajpur)"},
            {value: "gaibandha", label: "গাইবান্ধা (Gaibandha)"},
            {value: "kurigram", label: "কুড়িগ্রাম (Kurigram)"},
            {value: "lalmonirhat", label: "লালমনিরহাট (Lalmonirhat)"},
            {value: "nilphamari", label: "নীলফামারী (Nilphamari)"},
            {value: "panchagarh", label: "পঞ্চগড় (Panchagarh)"},
            {value: "thakurgaon", label: "ঠাকুরগাঁও (Thakurgaon)"},
        ],
        mymensingh: [
            {value: "mymensingh", label: "ময়মনসিংহ (Mymensingh)"},
            {value: "jamalpur", label: "জামালপুর (Jamalpur)"},
            {value: "netrokona", label: "নেত্রকোনা (Netrokona)"},
            {value: "sherpur", label: "শেরপুর (Sherpur)"},
        ],
    },

    thanas: {
        // Dhaka District
        dhaka: [
            {value: "dhanmondi", label: "ধানমন্ডি (Dhanmondi)"},
            {value: "gulshan", label: "গুলশান (Gulshan)"},
            {value: "mirpur", label: "মিরপুর (Mirpur)"},
            {value: "mohammadpur", label: "মোহাম্মদপুর (Mohammadpur)"},
            {value: "uttara", label: "উত্তরা (Uttara)"},
            {value: "banani", label: "বনানী (Banani)"},
            {value: "motijheel", label: "মতিঝিল (Motijheel)"},
            {value: "tejgaon", label: "তেজগাঁও (Tejgaon)"},
            {value: "badda", label: "বাড্ডা (Badda)"},
            {value: "khilgaon", label: "খিলগাঁও (Khilgaon)"},
            {value: "lalbagh", label: "লালবাগ (Lalbagh)"},
            {value: "wari", label: "ওয়ারী (Wari)"},
            {value: "ramna", label: "রমনা (Ramna)"},
            {value: "cantonment", label: "ক্যান্টনমেন্ট (Cantonment)"},
            {value: "demra", label: "ডেমরা (Demra)"},
            {value: "jatrabari", label: "যাত্রাবাড়ী (Jatrabari)"},
            {value: "kadamtali", label: "কদমতলী (Kadamtali)"},
            {value: "keraniganj", label: "কেরানীগঞ্জ (Keraniganj)"},
            {value: "savar", label: "সাভার (Savar)"},
            {value: "dhamrai", label: "ধামরাই (Dhamrai)"},
            {value: "dohar", label: "দোহার (Dohar)"},
            {value: "nawabganj", label: "নবাবগঞ্জ (Nawabganj)"},
        ],
        gazipur: [
            {value: "gazipur_sadar", label: "গাজীপুর সদর (Gazipur Sadar)"},
            {value: "kaliakair", label: "কালিয়াকৈর (Kaliakair)"},
            {value: "kaliganj", label: "কালীগঞ্জ (Kaliganj)"},
            {value: "kapasia", label: "কাপাসিয়া (Kapasia)"},
            {value: "sreepur", label: "শ্রীপুর (Sreepur)"},
            {value: "tongi", label: "টঙ্গী (Tongi)"},
        ],
        narayanganj: [
            {
                value: "narayanganj_sadar",
                label: "নারায়ণগঞ্জ সদর (Narayanganj Sadar)",
            },
            {value: "araihazar", label: "আড়াইহাজার (Araihazar)"},
            {value: "bandar", label: "বন্দর (Bandar)"},
            {value: "rupganj", label: "রূপগঞ্জ (Rupganj)"},
            {value: "sonargaon", label: "সোনারগাঁও (Sonargaon)"},
        ],
        // Chittagong District
        chittagong: [
            {
                value: "chittagong_sadar",
                label: "চট্টগ্রাম সদর (Chittagong Sadar)",
            },
            {value: "panchlaish", label: "পাঁচলাইশ (Panchlaish)"},
            {value: "kotwali", label: "কোতোয়ালী (Kotwali)"},
            {value: "pahartali", label: "পাহাড়তলী (Pahartali)"},
            {value: "halishahar", label: "হালিশহর (Halishahar)"},
            {value: "bakalia", label: "বাকলিয়া (Bakalia)"},
            {value: "bayezid", label: "বায়েজীদ (Bayezid)"},
            {value: "patiya", label: "পটিয়া (Patiya)"},
            {value: "sitakunda", label: "সীতাকুণ্ড (Sitakunda)"},
            {value: "hathazari", label: "হাটহাজারী (Hathazari)"},
        ],
        comilla: [
            {value: "comilla_sadar", label: "কুমিল্লা সদর (Comilla Sadar)"},
            {value: "debidwar", label: "দেবিদ্বার (Debidwar)"},
            {value: "laksam", label: "লাকসাম (Laksam)"},
            {value: "daudkandi", label: "দাউদকান্দি (Daudkandi)"},
            {value: "chandina", label: "চান্দিনা (Chandina)"},
        ],
        coxsbazar: [
            {
                value: "coxsbazar_sadar",
                label: "কক্সবাজার সদর (Cox's Bazar Sadar)",
            },
            {value: "ramu", label: "রামু (Ramu)"},
            {value: "teknaf", label: "টেকনাফ (Teknaf)"},
            {value: "ukhia", label: "উখিয়া (Ukhia)"},
            {value: "maheshkhali", label: "মহেশখালী (Maheshkhali)"},
        ],
        // Rajshahi District
        rajshahi: [
            {value: "rajshahi_sadar", label: "রাজশাহী সদর (Rajshahi Sadar)"},
            {value: "boalia", label: "বোয়ালিয়া (Boalia)"},
            {value: "paba", label: "পবা (Paba)"},
            {value: "godagari", label: "গোদাগাড়ী (Godagari)"},
            {value: "tanore", label: "তানোর (Tanore)"},
            {value: "bagmara", label: "বাগমারা (Bagmara)"},
        ],
        // Khulna District
        khulna: [
            {value: "khulna_sadar", label: "খুলনা সদর (Khulna Sadar)"},
            {value: "dumuria", label: "ডুমুরিয়া (Dumuria)"},
            {value: "phultala", label: "ফুলতলা (Phultala)"},
            {value: "dighalia", label: "দিঘলিয়া (Dighalia)"},
            {value: "batiaghata", label: "বটিয়াঘাটা (Batiaghata)"},
            {value: "dakop", label: "দাকোপ (Dakop)"},
            {value: "koyra", label: "কয়রা (Koyra)"},
            {value: "paikgachha", label: "পাইকগাছা (Paikgachha)"},
            {value: "terokhada", label: "তেরখাদা (Terokhada)"},
        ],
        // Barisal District
        barisal: [
            {value: "barisal_sadar", label: "বরিশাল সদর (Barisal Sadar)"},
            {value: "bakerganj", label: "বাকেরগঞ্জ (Bakerganj)"},
            {value: "babuganj", label: "বাবুগঞ্জ (Babuganj)"},
            {value: "banaripara", label: "বানারীপাড়া (Banaripara)"},
            {value: "gournadi", label: "গৌরনদী (Gournadi)"},
            {value: "agailjhara", label: "আগৈলঝাড়া (Agailjhara)"},
            {value: "hizla", label: "হিজলা (Hizla)"},
            {value: "mehendiganj", label: "মেহেন্দিগঞ্জ (Mehendiganj)"},
            {value: "muladi", label: "মুলাদী (Muladi)"},
            {value: "wazirpur", label: "উজিরপুর (Wazirpur)"},
        ],
        // Sylhet District
        sylhet: [
            {value: "sylhet_sadar", label: "সিলেট সদর (Sylhet Sadar)"},
            {value: "beanibazar", label: "বিয়ানীবাজার (Beanibazar)"},
            {value: "bishwanath", label: "বিশ্বনাথ (Bishwanath)"},
            {value: "companiganj", label: "কোম্পানীগঞ্জ (Companiganj)"},
            {value: "fenchuganj", label: "ফেঞ্চুগঞ্জ (Fenchuganj)"},
            {value: "golapganj", label: "গোলাপগঞ্জ (Golapganj)"},
            {value: "gowainghat", label: "গোয়াইনঘাট (Gowainghat)"},
            {value: "jaintiapur", label: "জৈন্তাপুর (Jaintiapur)"},
            {value: "kanaighat", label: "কানাইঘাট (Kanaighat)"},
            {value: "south_surma", label: "দক্ষিণ সুরমা (South Surma)"},
        ],
        // Rangpur District
        rangpur: [
            {value: "rangpur_sadar", label: "রংপুর সদর (Rangpur Sadar)"},
            {value: "badarganj", label: "বদরগঞ্জ (Badarganj)"},
            {value: "gangachara", label: "গঙ্গাচড়া (Gangachara)"},
            {value: "kaunia", label: "কাউনিয়া (Kaunia)"},
            {value: "mithapukur", label: "মিঠাপুকুর (Mithapukur)"},
            {value: "pirgachha", label: "পীরগাছা (Pirgachha)"},
            {value: "pirganj", label: "পীরগঞ্জ (Pirganj)"},
            {value: "taraganj", label: "তারাগঞ্জ (Taraganj)"},
        ],
        // Mymensingh District
        mymensingh: [
            {
                value: "mymensingh_sadar",
                label: "ময়মনসিংহ সদর (Mymensingh Sadar)",
            },
            {value: "bhaluka", label: "ভালুকা (Bhaluka)"},
            {value: "fulbaria", label: "ফুলবাড়িয়া (Fulbaria)"},
            {value: "gafargaon", label: "গফরগাঁও (Gafargaon)"},
            {value: "haluaghat", label: "হালুয়াঘাট (Haluaghat)"},
            {value: "ishwarganj", label: "ঈশ্বরগঞ্জ (Ishwarganj)"},
            {value: "muktagachha", label: "মুক্তাগাছা (Muktagachha)"},
            {value: "nandail", label: "নান্দাইল (Nandail)"},
            {value: "trishal", label: "ত্রিশাল (Trishal)"},
        ],
    },

    postOffices: {
        // Dhaka Thanas
        dhanmondi: [
            {value: "dhanmondi_po", label: "ধানমন্ডি (Dhanmondi - 1205)"},
            {value: "new_market_po", label: "নিউমার্কেট (New Market - 1205)"},
        ],
        gulshan: [
            {value: "gulshan_po", label: "গুলশান (Gulshan - 1212)"},
            {value: "baridhara_po", label: "বারিধারা (Baridhara - 1212)"},
        ],
        mirpur: [
            {value: "mirpur_po", label: "মিরপুর (Mirpur - 1216)"},
            {value: "pallabi_po", label: "পল্লবী (Pallabi - 1216)"},
            {value: "shah_ali_po", label: "শাহ আলী (Shah Ali - 1217)"},
        ],
        mohammadpur: [
            {
                value: "mohammadpur_po",
                label: "মোহাম্মদপুর (Mohammadpur - 1207)",
            },
            {value: "lalmatia_po", label: "লালমাটিয়া (Lalmatia - 1207)"},
        ],
        uttara: [
            {value: "uttara_po", label: "উত্তরা (Uttara - 1230)"},
            {value: "azampur_po", label: "আজমপুর (Azampur - 1230)"},
        ],
        banani: [{value: "banani_po", label: "বনানী (Banani - 1213)"}],
        motijheel: [
            {value: "motijheel_po", label: "মতিঝিল (Motijheel - 1000)"},
            {value: "dilkusha_po", label: "দিলকুশা (Dilkusha - 1000)"},
        ],
        tejgaon: [
            {value: "tejgaon_po", label: "তেজগাঁও (Tejgaon - 1215)"},
            {value: "farmgate_po", label: "ফার্মগেট (Farmgate - 1215)"},
        ],
        badda: [{value: "badda_po", label: "বাড্ডা (Badda - 1212)"}],
        khilgaon: [{value: "khilgaon_po", label: "খিলগাঁও (Khilgaon - 1219)"}],
        lalbagh: [{value: "lalbagh_po", label: "লালবাগ (Lalbagh - 1211)"}],
        wari: [{value: "wari_po", label: "ওয়ারী (Wari - 1203)"}],
        ramna: [{value: "ramna_po", label: "রমনা (Ramna - 1000)"}],
        cantonment: [
            {
                value: "cantonment_po",
                label: "ক্যান্টনমেন্ট (Cantonment - 1206)",
            },
        ],
        demra: [{value: "demra_po", label: "ডেমরা (Demra - 1360)"}],
        jatrabari: [
            {value: "jatrabari_po", label: "যাত্রাবাড়ী (Jatrabari - 1204)"},
        ],
        kadamtali: [
            {value: "kadamtali_po", label: "কদমতলী (Kadamtali - 1362)"},
        ],
        keraniganj: [
            {value: "keraniganj_po", label: "কেরানীগঞ্জ (Keraniganj - 1310)"},
        ],
        savar: [
            {value: "savar_po", label: "সাভার (Savar - 1340)"},
            {value: "ashulia_po", label: "আশুলিয়া (Ashulia - 1349)"},
        ],
        dhamrai: [{value: "dhamrai_po", label: "ধামরাই (Dhamrai - 1350)"}],
        dohar: [{value: "dohar_po", label: "দোহার (Dohar - 1330)"}],
        nawabganj: [
            {value: "nawabganj_dhaka_po", label: "নবাবগঞ্জ (Nawabganj - 1320)"},
        ],
        // Gazipur Thanas
        gazipur_sadar: [
            {
                value: "gazipur_sadar_po",
                label: "গাজীপুর সদর (Gazipur Sadar - 1700)",
            },
        ],
        kaliakair: [
            {value: "kaliakair_po", label: "কালিয়াকৈর (Kaliakair - 1750)"},
        ],
        kaliganj: [
            {value: "kaliganj_gazipur_po", label: "কালীগঞ্জ (Kaliganj - 1720)"},
        ],
        kapasia: [{value: "kapasia_po", label: "কাপাসিয়া (Kapasia - 1730)"}],
        sreepur: [{value: "sreepur_po", label: "শ্রীপুর (Sreepur - 1740)"}],
        tongi: [{value: "tongi_po", label: "টঙ্গী (Tongi - 1710)"}],
        // Chittagong Thanas
        chittagong_sadar: [
            {
                value: "chittagong_sadar_po",
                label: "চট্টগ্রাম সদর (Chittagong Sadar - 4000)",
            },
        ],
        panchlaish: [
            {value: "panchlaish_po", label: "পাঁচলাইশ (Panchlaish - 4203)"},
        ],
        kotwali: [
            {value: "kotwali_ctg_po", label: "কোতোয়ালী (Kotwali - 4000)"},
        ],
        pahartali: [
            {value: "pahartali_po", label: "পাহাড়তলী (Pahartali - 4202)"},
        ],
        halishahar: [
            {value: "halishahar_po", label: "হালিশহর (Halishahar - 4216)"},
        ],
        // Sylhet Thanas
        sylhet_sadar: [
            {
                value: "sylhet_sadar_po",
                label: "সিলেট সদর (Sylhet Sadar - 3100)",
            },
        ],
        // Rangpur Thanas
        rangpur_sadar: [
            {
                value: "rangpur_sadar_po",
                label: "রংপুর সদর (Rangpur Sadar - 5400)",
            },
        ],
        // Rajshahi Thanas
        rajshahi_sadar: [
            {
                value: "rajshahi_sadar_po",
                label: "রাজশাহী সদর (Rajshahi Sadar - 6000)",
            },
        ],
        boalia: [{value: "boalia_po", label: "বোয়ালিয়া (Boalia - 6000)"}],
        // Khulna Thanas
        khulna_sadar: [
            {
                value: "khulna_sadar_po",
                label: "খুলনা সদর (Khulna Sadar - 9000)",
            },
        ],
        // Barisal Thanas
        barisal_sadar: [
            {
                value: "barisal_sadar_po",
                label: "বরিশাল সদর (Barisal Sadar - 8200)",
            },
        ],
        // Mymensingh Thanas
        mymensingh_sadar: [
            {
                value: "mymensingh_sadar_po",
                label: "ময়মনসিংহ সদর (Mymensingh Sadar - 2200)",
            },
        ],
    },
};

export function getDivisions() {
    return bangladeshGeo.divisions;
}

export function getDistricts(divisionValue) {
    return bangladeshGeo.districts[divisionValue] || [];
}

export function getThanas(districtValue) {
    return bangladeshGeo.thanas[districtValue] || [];
}

export function getPostOffices(thanaValue) {
    return bangladeshGeo.postOffices[thanaValue] || [];
}

export default bangladeshGeo;
