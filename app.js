// ==========================================
// AquaFlow Pro - Apple Intelligent Refill Planner
// Advanced Route planning, Congestion predictive model,
// Weather integration and Gamified eco tracker.
// Target City: Singapore (Default)
// ==========================================

// // --- App State ---
const state = {
  userLocation: { lat: 37.5728, lng: 126.9769 }, // Default to Seoul Gwanghwamun Plaza
  selectedSimulation: 'seoul',
  destination: null, // Selected destination { name, lat, lng }
  maxDistance: 1500, // in meters
  minHygiene: 1, // min hygiene rating (1 to 5)
  selectedBrand: 'all', // Coway, SK Magic, LG, etc.
  sortBy: 'distance', // 'distance', 'hygiene', 'rating'
  transitPreference: 'foot', // 'foot' or 'transit'
  
  // Weather Sim states (Singapore tropical warm default)
  temperature: 31,
  humidity: 75,
  heatwaveInterval: null,

  // Eco Gamification states
  ecoPoints: {
    bottles: 5,
    plastic: 150,
    money: 7500,
    carbon: 500 // Carbon neutral points (₩100 per refill)
  },

  stations: [],
  selectedStation: null,
  map: null,
  tileLayer: null,
  userMarker: null,
  destMarker: null,
  stationMarkers: [],
  routingControl: null,
  customReviews: {},
  
  // Dynamic Crowd Reports & Breakdown status
  crowdReports: {}, 
  brokenStations: {},

  // CJM & UGC integration states
  cjmStep: 1, // 1: Search, 2: Navigate, 3: Refill, 4: Reward/Share
  emotionScore: 50, // 0 to 100
  language: 'ko',
  ownerMode: false,
  ugcVotes: {}, // { stationId: { yes: count, no: count, myVote: 'yes'|'no'|null } }
  vouchers: []
};

// --- Preset Locations & Destination DB ---
const LOCATIONS = {
  singapore: { lat: 1.2847, lng: 103.8610, name: "싱가포르 마리나베이" },
  seoul: { lat: 37.5728, lng: 126.9769, name: "대한민국 서울 광화문광장" },
  paris: { lat: 48.8584, lng: 2.2945, name: "프랑스 파리 (에펠탑)" }
};

const DESTINATIONS = {
  singapore: [
    { id: 'sg-dest-1', name: '머라이언 파크', lat: 1.2868, lng: 103.8545 },
    { id: 'sg-dest-2', name: '가든스 바이 더 베이 (슈퍼트리)', lat: 1.2820, lng: 103.8640 },
    { id: 'sg-dest-3', name: '차이나타운 파고다 스트리트', lat: 1.2825, lng: 103.8432 },
    { id: 'sg-dest-4', name: '오차드로드 아이온 오차드', lat: 1.3040, lng: 103.8320 }
  ],
  seoul: [
    { id: 's-dest-1', name: '경복궁 광화문', lat: 37.5759, lng: 126.9768 },
    { id: 's-dest-2', name: '세종문화회관', lat: 37.5725, lng: 126.9754 },
    { id: 's-dest-3', name: '교보문고 광화문점', lat: 37.5708, lng: 126.9778 }
  ],
  paris: [
    { id: 'p-dest-1', name: '루브르 박물관', lat: 48.8606, lng: 2.3376 },
    { id: 'p-dest-2', name: '에투알 개선문', lat: 48.8738, lng: 2.2950 },
    { id: 'p-dest-3', name: '오르세 미술관', lat: 48.8599, lng: 2.3265 }
  ]
};

// --- Custom Maps Tiles ---
const MAP_TILES = {
  light: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
  dark: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
};
const MAP_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>';

// --- i18n Translation Dictionary ---
const TRANSLATIONS = {
  ko: {
    "app-title": "AquaFlow Pro",
    "owner-mode-switch": "점주 전용 관리 모드",
    "filter-dist-label": "1.0 km 이내",
    "filter-dist-title": "검색 반경 조절",
    "filter-hygiene": "위생 등급",
    "filter-brand": "인증 브랜드",
    "brand-all": "전체보기",
    "grade-1": "1+ 등급",
    "grade-3": "3+ 등급",
    "grade-4": "4+ 등급",
    "grade-5": "5 전용",
    "owner-panel-title": "점주용 실시간 원격 제어",
    "owner-reset-filter": "필터 교체 완료 등록",
    "owner-toggle-status": "기기 운영/점검 전환",
    "owner-temp-label": "실시간 수온 공급 제어:",
    "temp-ice": "얼음",
    "temp-cold": "냉수",
    "temp-ambient": "정수",
    "temp-hot": "온수",
    "wti-label": "수질 신뢰 지수 (WTI)",
    "filter-next-check": "다음 필터 점검",
    "congestion-title": "실시간 대기 혼잡도",
    "queue-time": "예상 대기 시간",
    "refill-duration": "급수 소요 시간",
    "specs-title": "상세 사양 & 안전·접근성",
    "spec-filter": "필터 유형",
    "spec-wheelchair": "휠체어 / 유모차 진입",
    "spec-safety": "야간 조명 / 안전성",
    "spec-pet": "반려동물 식수부",
    "ugc-title": "실시간 상태 교차 검증",
    "ugc-desc": "사용자 제보를 통해 정보가 실시간 업데이트됩니다. 현재 등록된 정보와 일치하나요?",
    "ugc-match": "정보 일치",
    "ugc-mismatch": "정보 불일치",
    "reviews-title": "방문자 리뷰",
    "add-review": "리뷰 추가",
    "reward-modal-title": "에코 인증 및 리워드 적립",
    "reward-modal-subtitle": "텀블러 급수 완료로 락인 리워드가 지급되었습니다.",
    "reward-carbon": "탄소중립포인트",
    "reward-voucher": "지역 화폐 연동 상품권",
    "coupon-expiry": "유효기간: 2026-12-31 | 전국 제휴 제로페이 매장 사용 가능",
    "close-btn": "확인",
    "cjm-step1": "문제 인식",
    "cjm-step2": "탐색 & 이동",
    "cjm-step3": "경험 & 리필",
    "cjm-step4": "만족 & 확산",
    "empty-list": "조건에 부합하는 주변 식수대가 없습니다."
  },
  en: {
    "app-title": "AquaFlow Pro",
    "owner-mode-switch": "Store Owner Mode",
    "filter-dist-label": "Within 1.0 km",
    "filter-dist-title": "Search Radius",
    "filter-hygiene": "Hygiene Grade",
    "filter-brand": "Certified Brand",
    "brand-all": "View All",
    "grade-1": "Grade 1+",
    "grade-3": "Grade 3+",
    "grade-4": "Grade 4+",
    "grade-5": "Grade 5 Only",
    "owner-panel-title": "Owner Remote Control",
    "owner-reset-filter": "Register Filter Replaced",
    "owner-toggle-status": "Toggle Station Status",
    "owner-temp-label": "Water Temp Supplies Control:",
    "temp-ice": "Ice",
    "temp-cold": "Cold",
    "temp-ambient": "Ambient",
    "temp-hot": "Hot",
    "wti-label": "Water Trust Index (WTI)",
    "filter-next-check": "Next Filter Check",
    "congestion-title": "Live Crowd Status",
    "queue-time": "Est. Queue Time",
    "refill-duration": "Dispense Duration",
    "specs-title": "Specifications & Accessibility",
    "spec-filter": "Filter Type",
    "spec-wheelchair": "Wheelchair Access",
    "spec-safety": "Night Safety",
    "spec-pet": "Pet Water Bowl",
    "ugc-title": "Real-time UGC Verification",
    "ugc-desc": "Community-driven status reports. Does this station match the description?",
    "ugc-match": "Matches",
    "ugc-mismatch": "Doesn't Match",
    "reviews-title": "Visitor Reviews",
    "add-review": "Add Review",
    "reward-modal-title": "Eco-Refill Certified",
    "reward-modal-subtitle": "Lock-in eco-savings rewards successfully issued.",
    "reward-carbon": "Carbon Neutral Points",
    "reward-voucher": "Local Currency Voucher",
    "coupon-expiry": "Expiry: 2026-12-31 | Available at ZeroPay partner stores nationwide",
    "close-btn": "Confirm",
    "cjm-step1": "Discovery",
    "cjm-step2": "Navigate",
    "cjm-step3": "Refill",
    "cjm-step4": "Reward & Share",
    "empty-list": "No nearby water stations match your search filters."
  },
  ja: {
    "app-title": "AquaFlow Pro",
    "owner-mode-switch": "オーナー管理モード",
    "filter-dist-label": "1.0 km 以内",
    "filter-dist-title": "検索半径調整",
    "filter-hygiene": "衛生等級",
    "filter-brand": "認証ブランド",
    "brand-all": "すべて表示",
    "grade-1": "1+ 等級",
    "grade-3": "3+ 等級",
    "grade-4": "4+ 等級",
    "grade-5": "5等級 専用",
    "owner-panel-title": "オーナー用リアルタイム制御",
    "owner-reset-filter": "フィルター交換完了登録",
    "owner-toggle-status": "稼働/メンテナンス切り替え",
    "owner-temp-label": "リアルタイム水温供給制御:",
    "temp-ice": "氷水",
    "temp-cold": "冷水",
    "temp-ambient": "浄水",
    "temp-hot": "温水",
    "wti-label": "水質信頼指数 (WTI)",
    "filter-next-check": "次回点検",
    "congestion-title": "リアルタイム混雑度",
    "queue-time": "待ち時間",
    "refill-duration": "給水所要時間",
    "specs-title": "詳細仕様＆安全・アクセス",
    "spec-filter": "フィルタータイプ",
    "spec-wheelchair": "バリアフリー",
    "spec-safety": "夜間照明 / 安全性",
    "spec-pet": "ペット用給水器",
    "ugc-title": "リアルタイムUGC検証",
    "ugc-desc": "ユーザーの通報による情報です。現在の状態と一致していますか？",
    "ugc-match": "一致する",
    "ugc-mismatch": "一致しない",
    "reviews-title": "訪問者レビュー",
    "add-review": "レビューを追加",
    "reward-modal-title": "エコ認証＆リワード獲得",
    "reward-modal-subtitle": "タンブラー給水完了でリワードが支給されました。",
    "reward-carbon": "炭素中立ポイント",
    "reward-voucher": "地域通貨クーポン",
    "coupon-expiry": "有効期限: 2026-12-31 | 全国の加盟店で利用可能",
    "close-btn": "確認",
    "cjm-step1": "問題認識",
    "cjm-step2": "探索と移動",
    "cjm-step3": "水リフィル",
    "cjm-step4": "満足とシェア",
    "empty-list": "条件に一致する周辺の給水器が見つかりません。"
  }
};

// --- Hyperlocal eco-ad campaigns ---
const B2B_ADS = {
  singapore: {
    title: "Green Cafe @ Marina Bay Sands (3 min walk)",
    desc: "Show this screen to get 10% off when ordering in a tumbler!"
  },
  seoul: {
    title: "지구와 나 카페 서울역점 (도보 2분)",
    desc: "모바일 워터 리필 인증 화면 제시 시 텀블러 주문 500원 즉시 할인!"
  },
  paris: {
    title: "Café de Flore Eco-Stop (5 min)",
    desc: "Get a free eco-cookie when refilling with your own cup!"
  }
};

// --- Target Water Purifiers Database ---
const MOCK_STATIONS = [
  // SINGAPORE STATIONS
  {
    id: 'singapore-1',
    city: 'singapore',
    name: '마리나베이 샌즈 몰 지하 1층 코웨이 워터존',
    address: '10 Bayfront Ave, Singapore 018956',
    lat: 1.2840,
    lng: 103.8595,
    type: '브랜드 제휴 워터 디스펜서',
    isFree: true,
    hygiene: 4.9,
    rating: 4.7,
    operatingHours: '10:00 - 22:00',
    filterType: '코웨이 나노트랩 4단계 필터',
    dispenseType: '냉수 / 얼음 / 온수 가능',
    petBowl: '없음',
    wheelchair: '가능 (엘리베이터 인근)',
    safety: '우수 (가드 상시 순찰 및 CCTV 작동)',
    nearTransit: true,
    baseCongestionHourPattern: { peakStart1: 12, peakEnd1: 14, peakStart2: 18, peakEnd2: 21 },
    brand: 'coway',
    filterInstalledDate: '2026-05-15',
    filterIntervalMonths: 6,
    waterInspectionScore: 98,
    supportedTemps: { ice: true, cold: true, ambient: true, hot: true },
    ugcVotes: { yes: 24, no: 1 },
    reviews: [
      { author: 'Minho K.', date: '2026-07-12', hygiene: 5, rating: 5, text: '코웨이 제품이라 그런지 얼음까지 나오고 물맛도 정말 깔끔합니다.' },
      { author: 'Jane D.', date: '2026-07-09', hygiene: 5, rating: 4, text: 'MBS 내부 명품 매장 근처 수유실 옆에 깔끔하게 관리되고 있습니다.' }
    ]
  },
  {
    id: 'singapore-2',
    city: 'singapore',
    name: '머라이언 파크 야외 공공 식수대',
    address: 'One Fullerton, Singapore 049213',
    lat: 1.2868,
    lng: 103.8545,
    type: 'PUB 공공 급수대',
    isFree: true,
    hygiene: 4.0,
    rating: 3.8,
    operatingHours: '24시간 운영',
    filterType: '3중 카본 액티브 필터 & UV 살균',
    dispenseType: '음용수 & 보틀 겸용',
    petBowl: '있음 (하부 매립 구조)',
    wheelchair: '제한됨 (계단형 보도 블록 우회 필요)',
    safety: '우수 (도로 야간 가로등 광원 밝음)',
    nearTransit: true,
    baseCongestionHourPattern: { peakStart1: 18, peakEnd1: 21, peakStart2: null, peakEnd2: null },
    brand: 'public',
    filterInstalledDate: '2026-03-10',
    filterIntervalMonths: 12,
    waterInspectionScore: 89,
    supportedTemps: { ice: false, cold: false, ambient: true, hot: false },
    ugcVotes: { yes: 10, no: 3 },
    reviews: [
      { author: 'Chandra V.', date: '2026-07-11', hygiene: 4, rating: 4, text: '낮에는 야외에 있어 다소 물이 미지근하지만 필터 검사 주기가 잘 공지되어 있네요.' }
    ]
  },
  {
    id: 'singapore-3',
    city: 'singapore',
    name: '맥스웰 푸드센터 SK매직 친환경 식수대',
    address: '1 Kadayanallur St, Singapore 069184',
    lat: 1.2805,
    lng: 103.8448,
    type: '호커센터 무료 급수대',
    isFree: true,
    hygiene: 4.5,
    rating: 4.1,
    operatingHours: '08:00 - 22:00',
    filterType: 'SK매직 올인원 나노 필터',
    dispenseType: '냉수 전용 (보틀 리필)',
    petBowl: '없음',
    wheelchair: '가능 (푸드센터 평지 슬로프)',
    safety: '우수 (식사 손님으로 야간에도 인적 활발)',
    nearTransit: true,
    baseCongestionHourPattern: { peakStart1: 11, peakEnd1: 14, peakStart2: 17, peakEnd2: 19 },
    brand: 'skmagic',
    filterInstalledDate: '2026-06-01',
    filterIntervalMonths: 4,
    waterInspectionScore: 94,
    supportedTemps: { ice: false, cold: true, ambient: true, hot: false },
    ugcVotes: { yes: 15, no: 2 },
    reviews: [
      { author: 'Seng W.', date: '2026-07-05', hygiene: 3, rating: 4, text: '호커센터 식사 후 텀블러 채우기 딱입니다. 필터 리셋 관리가 잘 되는 것 같음.' }
    ]
  },
  {
    id: 'singapore-4',
    city: 'singapore',
    name: '차이나타운 커뮤니티센터 LG 퓨리케어 디스펜서',
    address: '12 New Bridge Rd, Singapore 059434',
    lat: 1.2825,
    lng: 103.8432,
    type: '커뮤니티센터 워터쿨러',
    isFree: true,
    hygiene: 4.8,
    rating: 4.5,
    operatingHours: '09:00 - 18:00',
    filterType: 'LG 중공사막 정밀 필터',
    dispenseType: '냉온수 겸용 (텀블러 리필 전용)',
    petBowl: '없음',
    wheelchair: '가능 (행정센터 휠체어 전용 경사로 설치)',
    safety: '우수 (센터 내부 로비 배치)',
    nearTransit: false,
    baseCongestionHourPattern: { peakStart1: 9, peakEnd1: 11, peakStart2: null, peakEnd2: null },
    brand: 'lg',
    filterInstalledDate: '2026-06-20',
    filterIntervalMonths: 6,
    waterInspectionScore: 99,
    supportedTemps: { ice: false, cold: true, ambient: true, hot: true },
    ugcVotes: { yes: 18, no: 0 },
    reviews: [
      { author: 'Tan K.', date: '2026-07-02', hygiene: 5, rating: 5, text: 'LG PuriCare 인증 마크가 정수기에 부착되어 있어 가장 안심하고 마십니다.' }
    ]
  },
  // SEOUL STATIONS
  {
    id: 'seoul-1',
    city: 'seoul',
    name: '세종로 공공 식수대',
    address: '서울특별시 종로구 세종대로 172 광화문광장',
    lat: 37.5735,
    lng: 126.9760,
    type: '공공 식수대',
    isFree: true,
    hygiene: 4.5,
    rating: 4.2,
    operatingHours: '09:00 - 21:00',
    filterType: '3단계 복합 필터 시스템 (수질검사 완료)',
    dispenseType: '음용수 전용 가로형 디스펜서',
    petBowl: '있음 (하단 반려견 음용부)',
    wheelchair: '가능 (광장 평지 단차 없음)',
    safety: '우수 (광장 조명 및 항시 경찰 순찰)',
    nearTransit: true,
    baseCongestionHourPattern: { peakStart1: 12, peakEnd1: 14, peakStart2: 18, peakEnd2: 20 },
    brand: 'public',
    filterInstalledDate: '2026-06-01',
    filterIntervalMonths: 6,
    waterInspectionScore: 95,
    supportedTemps: { ice: false, cold: true, ambient: true, hot: false },
    ugcVotes: { yes: 10, no: 1 },
    reviews: [
      { author: '홍길동', date: '2026-07-10', hygiene: 4, rating: 4, text: '광화문 광장 걷다가 목 축이기 정말 좋습니다. 공공 식수대치고 아주 깔끔하네요.' }
    ]
  },
  {
    id: 'seoul-2',
    city: 'seoul',
    name: '교보생명 빌딩 리필존 (Coway)',
    address: '서울특별시 종로구 종로 1 교보빌딩 1층 로비',
    lat: 37.5705,
    lng: 126.9778,
    type: '브랜드 제휴 워터 디스펜서',
    isFree: true,
    hygiene: 4.9,
    rating: 4.8,
    operatingHours: '08:00 - 22:00',
    filterType: '스마트 UV 살균 시스템 (코웨이 인증)',
    dispenseType: '보틀 급수 및 큐브 얼음 제공',
    petBowl: '없음',
    wheelchair: '가능 (빌딩 로비 회전문 연동)',
    safety: '우수 (빌딩 자체 보안요원 상시 근무)',
    nearTransit: true,
    baseCongestionHourPattern: { peakStart1: 12, peakEnd1: 13, peakStart2: 19, peakEnd2: 21 },
    brand: 'coway',
    filterInstalledDate: '2026-07-15',
    filterIntervalMonths: 4,
    waterInspectionScore: 99,
    supportedTemps: { ice: true, cold: true, ambient: true, hot: true },
    ugcVotes: { yes: 25, no: 0 },
    reviews: [
      { author: '김철수', date: '2026-07-12', hygiene: 5, rating: 5, text: '교보문고 들렀다가 물 채워가기 최고입니다. 코웨이 나노 필터라 역시 시원하고 맛있어요.' }
    ]
  },
  {
    id: 'seoul-3',
    city: 'seoul',
    name: '대한민국역사박물관 1층 (SK매직)',
    address: '서울특별시 종로구 세종대로 198',
    lat: 37.5738,
    lng: 126.9786,
    type: '공공기관 제휴 정수기',
    isFree: true,
    hygiene: 4.8,
    rating: 4.6,
    operatingHours: '10:00 - 18:00',
    filterType: '역삼투압 RO & 활성탄 필터 (SK매직 인증)',
    dispenseType: '냉수/온수 지원 (보틀 리필 전용)',
    petBowl: '없음',
    wheelchair: '가능 (박물관 정문 엘리베이터 이동)',
    safety: '우수 (박물관 내부 로비 배치)',
    nearTransit: true,
    baseCongestionHourPattern: { peakStart1: 12, peakEnd1: 14, peakStart2: 16, peakEnd2: 18 },
    brand: 'skmagic',
    filterInstalledDate: '2026-06-20',
    filterIntervalMonths: 6,
    waterInspectionScore: 98,
    supportedTemps: { ice: false, cold: true, ambient: true, hot: true },
    ugcVotes: { yes: 18, no: 1 },
    reviews: [
      { author: '이영희', date: '2026-07-02', hygiene: 5, rating: 5, text: '박물관 전시 관람하고 안전하게 이용했습니다. 위생 상태가 A+ 수준으로 훌륭하네요.' }
    ]
  },
  {
    id: 'seoul-4',
    city: 'seoul',
    name: '세종문화회관 대극장 2층 (LG)',
    address: '서울특별시 종로구 세종대로 175 세종문화회관 대극장 2층',
    lat: 37.5723,
    lng: 126.9754,
    type: '공공기관 제휴 정수기',
    isFree: true,
    hygiene: 4.9,
    rating: 4.9,
    operatingHours: '09:00 - 20:00',
    filterType: 'LG 프리미엄 4단계 필터링 시스템',
    dispenseType: '보틀 충전 및 냉수/얼음 가능',
    petBowl: '없음',
    wheelchair: '가능 (세종문화회관 내 엘리베이터 완비)',
    safety: '우수 (회관 자체 경비팀 상시 대기)',
    nearTransit: true,
    baseCongestionHourPattern: { peakStart1: 14, peakEnd1: 15, peakStart2: 18, peakEnd2: 20 },
    brand: 'lg',
    filterInstalledDate: '2026-05-01',
    filterIntervalMonths: 6,
    waterInspectionScore: 97,
    supportedTemps: { ice: true, cold: true, ambient: true, hot: false },
    ugcVotes: { yes: 30, no: 0 },
    reviews: [
      { author: '최민수', date: '2026-07-18', hygiene: 5, rating: 5, text: '세종문화회관 공연 관람 중에 텀블러 채우기에 이보다 위생적이고 시원한 정수기가 없습니다.' }
    ]
  },
  // PARIS
  {
    id: 'paris-1',
    city: 'paris',
    name: '에펠탑 북쪽 광장 공공 정수 식수대',
    address: 'Avenue de la Bourdonnais, 75007 Paris',
    lat: 48.8575,
    lng: 2.2930,
    type: '공공 식수대',
    isFree: true,
    hygiene: 4.5,
    rating: 4.2,
    operatingHours: '24시간 운영',
    filterType: '활성탄 필터 & UV 살균',
    dispenseType: '보틀 충전 전용',
    petBowl: '없음',
    wheelchair: '가능 (단차 없음)',
    safety: '우수 (가로등 & CCTV 상시 작동)',
    nearTransit: false,
    baseCongestionHourPattern: { peakStart1: 12, peakEnd1: 14, peakStart2: 18, peakEnd2: 20 },
    brand: 'public',
    filterInstalledDate: '2026-02-15',
    filterIntervalMonths: 12,
    waterInspectionScore: 88,
    supportedTemps: { ice: false, cold: false, ambient: true, hot: false },
    ugcVotes: { yes: 8, no: 2 },
    reviews: [
      { author: 'Pierre D.', date: '2026-07-10', hygiene: 5, rating: 4, text: '줄이 좀 길지만 수압이 강하고 물맛이 아주 깨끗합니다.' }
    ]
  }
];

// --- Initialize App ---
document.addEventListener('DOMContentLoaded', () => {
  try {
    loadCustomReviews();
    loadEcoDashboard();
    initMap();
    setupEventListeners();
    syncCityDestinations();
    updateSearch();
    setLanguage(state.language);
    updateCJM(1);
    updateCoolingAlert();
    startUGCTicker();
    updateWelcomeRewardBar();
  } catch (error) {
    console.error("AquaFlow Pro 초기화 실패 (지도 라이브러리 로드 대기):", error);
  } finally {
    // 런타임 에러 발생 여부와 상관없이 로딩 배너를 안전하게 제거
    setTimeout(() => {
      const overlay = document.getElementById('loading-overlay');
      if (overlay) overlay.classList.add('hidden');
    }, 800);
  }
});

// --- LocalStorage Integration ---
function loadCustomReviews() {
  const saved = localStorage.getItem('aquaflow_custom_reviews');
  try {
    if (saved) state.customReviews = JSON.parse(saved);
  } catch (e) {
    console.error("Failed to parse custom reviews:", e);
    state.customReviews = {};
  }
}

function saveCustomReviews() {
  localStorage.setItem('aquaflow_custom_reviews', JSON.stringify(state.customReviews));
}

function loadEcoDashboard() {
  const saved = localStorage.getItem('aquaflow_eco_points');
  try {
    if (saved) {
      state.ecoPoints = JSON.parse(saved);
      if (!state.ecoPoints.carbon) state.ecoPoints.carbon = 500;
    } else {
      state.ecoPoints = { bottles: 5, plastic: 150, money: 7500, carbon: 500 }; 
    }
  } catch (e) {
    console.error("Failed to parse eco dashboard:", e);
    state.ecoPoints = { bottles: 5, plastic: 150, money: 7500, carbon: 500 };
  }

  // Load vouchers from localStorage
  const savedVouchers = localStorage.getItem('aquaflow_vouchers');
  try {
    if (savedVouchers) {
      state.vouchers = JSON.parse(savedVouchers);
    } else {
      state.vouchers = [];
    }
  } catch (e) {
    console.error("Failed to parse eco vouchers:", e);
    state.vouchers = [];
  }

  updateEcoDashboardUI();
}

function saveEcoDashboard() {
  localStorage.setItem('aquaflow_eco_points', JSON.stringify(state.ecoPoints));
  updateEcoDashboardUI();
}

function updateEcoDashboardUI() {
  // Update mini dashboard elements (header)
  const ecoBottles = document.getElementById('eco-bottles');
  if (ecoBottles) ecoBottles.textContent = `${state.ecoPoints.bottles}개`;
  const ecoPlastic = document.getElementById('eco-plastic');
  if (ecoPlastic) ecoPlastic.textContent = `${state.ecoPoints.plastic}g`;
  const ecoMoney = document.getElementById('eco-money');
  if (ecoMoney) ecoMoney.textContent = `₩${state.ecoPoints.money.toLocaleString()}`;

  // Update full screen eco view tab elements
  const ecoTabBottles = document.getElementById('eco-tab-bottles');
  if (ecoTabBottles) ecoTabBottles.textContent = `${state.ecoPoints.bottles}개`;
  const ecoTabPlastic = document.getElementById('eco-tab-plastic');
  if (ecoTabPlastic) ecoTabPlastic.textContent = `${state.ecoPoints.plastic}g`;
  const ecoTabCarbon = document.getElementById('eco-tab-carbon');
  if (ecoTabCarbon) ecoTabCarbon.textContent = `${state.ecoPoints.carbon}원`;
  const ecoTabMoney = document.getElementById('eco-tab-money');
  if (ecoTabMoney) ecoTabMoney.textContent = `₩${state.ecoPoints.money.toLocaleString()}`;

  updateWelcomeRewardBar();
}

// --- Map Initialization ---
function initMap() {
  const initialLoc = LOCATIONS[state.selectedSimulation];
  state.userLocation = { lat: initialLoc.lat, lng: initialLoc.lng };

  state.map = L.map('map', {
    zoomControl: false
  }).setView([state.userLocation.lat, state.userLocation.lng], 15);

  L.control.zoom({
    position: 'bottomright'
  }).addTo(state.map);

  const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
  const getTileUrl = () => darkQuery.matches ? MAP_TILES.dark : MAP_TILES.light;

  state.tileLayer = L.tileLayer(getTileUrl(), {
    maxZoom: 19,
    attribution: MAP_ATTRIBUTION
  }).addTo(state.map);

  // Safe Media Query Listener for older browsers / webviews
  if (darkQuery.addEventListener) {
    darkQuery.addEventListener('change', () => {
      state.tileLayer.setUrl(getTileUrl());
    });
  } else if (darkQuery.addListener) {
    darkQuery.addListener(() => {
      state.tileLayer.setUrl(getTileUrl());
    });
  }

  updateUserMarker();
}

// --- User Location & Destination Markers ---
function updateUserMarker() {
  if (state.userMarker) {
    state.map.removeLayer(state.userMarker);
  }

  const userIcon = L.divIcon({
    className: 'custom-marker-user',
    iconSize: [18, 18],
    iconAnchor: [9, 9]
  });

  state.userMarker = L.marker([state.userLocation.lat, state.userLocation.lng], {
    icon: userIcon,
    zIndexOffset: 1000
  })
  .addTo(state.map)
  .bindPopup("나의 현재 위치");
}

function updateDestinationMarker() {
  if (state.destMarker) {
    state.map.removeLayer(state.destMarker);
    state.destMarker = null;
  }

  if (!state.destination) return;

  const destIcon = L.divIcon({
    className: 'custom-marker-destination-node',
    html: `<i class="fa-solid fa-flag-checkered" style="color: var(--apple-red); font-size: 1.2rem; filter: drop-shadow(0 2px 5px rgba(0,0,0,0.3));"></i>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12]
  });

  state.destMarker = L.marker([state.destination.lat, state.destination.lng], {
    icon: destIcon,
    zIndexOffset: 900
  })
  .addTo(state.map)
  .bindPopup(`목적지: ${state.destination.name}`)
  .openPopup();
}

// --- Dynamic Destination Selector sync based on active city ---
function syncCityDestinations() {
  const destSelect = document.getElementById('destination-select');
  destSelect.innerHTML = '<option value="">선택 안 함 (목적지 없음)</option>';

  const currentCity = state.selectedSimulation === 'real' ? 'singapore' : state.selectedSimulation;
  const list = DESTINATIONS[currentCity] || [];
  list.forEach(d => {
    destSelect.innerHTML += `<option value="${d.id}">${d.name}</option>`;
  });

  state.destination = null;
  updateDestinationMarker();
}

// --- Distance helper ---
function getDistance(lat1, lon1, lat2, lon2) {
  const R = 6371e3;
  const φ1 = lat1 * Math.PI/180;
  const φ2 = lat2 * Math.PI/180;
  const Δφ = (lat2-lat1) * Math.PI/180;
  const Δλ = (lon2-lon1) * Math.PI/180;

  const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ/2) * Math.sin(Δλ/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

  return R * c;
}

// --- Congestion State Generator (Time-based Prediction & Crowd Override) ---
function getCongestionStatus(st) {
  if (state.crowdReports[st.id]) {
    const rep = state.crowdReports[st.id];
    if (rep === 'low') return { label: '낮음', class: 'green', queueMin: 0, fillSec: 30 };
    if (rep === 'mid') return { label: '보통', class: 'orange', queueMin: 2, fillSec: 45 };
    if (rep === 'high') return { label: '높음', class: 'red', queueMin: 6, fillSec: 60 };
  }

  const now = new Date();
  const hr = now.getHours();
  const pattern = st.baseCongestionHourPattern || { peakStart1: null, peakEnd1: null, peakStart2: null, peakEnd2: null };

  const inRange = (val, start, end) => {
    if (start === null || end === null) return false;
    return val >= start && val < end;
  };

  const isPeak = inRange(hr, pattern.peakStart1, pattern.peakEnd1) ||
                 inRange(hr, pattern.peakStart2, pattern.peakEnd2);

  if (isPeak) {
    return { label: '높음', class: 'red', queueMin: 5, fillSec: 60 };
  } else {
    return { label: '보통', class: 'orange', queueMin: 1, fillSec: 40 };
  }
}

// --- Refill Core Search updates ---
function updateSearch() {
  state.stationMarkers.forEach(m => state.map.removeLayer(m));
  state.stationMarkers = [];

  const activeCity = state.selectedSimulation === 'real' ? null : state.selectedSimulation;

  state.stations = MOCK_STATIONS
    .filter(st => {
      if (activeCity && st.city !== activeCity) return false;

      // Brand certified filter
      if (state.selectedBrand !== 'all' && st.brand !== state.selectedBrand) return false;

      st.distance = getDistance(state.userLocation.lat, state.userLocation.lng, st.lat, st.lng);

      const custom = state.customReviews[st.id] || [];
      const allReviews = [...custom, ...st.reviews];
      if (custom.length > 0) {
        st.cachedRating = parseFloat((allReviews.reduce((acc, rv) => acc + rv.rating, 0) / allReviews.length).toFixed(1));
        st.cachedHygiene = parseFloat((allReviews.reduce((acc, rv) => acc + rv.hygiene, 0) / allReviews.length).toFixed(1));
        st.cachedReviewsCount = allReviews.length;
      } else {
        st.cachedRating = st.rating;
        st.cachedHygiene = st.hygiene;
        st.cachedReviewsCount = st.reviews.length;
      }

      st.isBroken = state.brokenStations[st.id] || false;

      if (st.distance > state.maxDistance) return false;
      if (st.cachedHygiene < state.minHygiene) return false;

      return true;
    });

  const transitWeight = state.transitPreference === 'transit' ? 0.4 : 1.0;

  if (state.sortBy === 'distance') {
    state.stations.sort((a, b) => {
      const distA = a.distance * (a.nearTransit ? transitWeight : 1.0);
      const distB = b.distance * (b.nearTransit ? transitWeight : 1.0);
      return distA - distB;
    });
  } else if (state.sortBy === 'hygiene') {
    state.stations.sort((a, b) => calculateWTI(b) - calculateWTI(a));
  } else if (state.sortBy === 'rating') {
    state.stations.sort((a, b) => b.cachedRating - a.cachedRating);
  }

  state.stations.forEach(st => {
    const isSelected = state.selectedStation && state.selectedStation.id === st.id;
    const isBroken = st.isBroken;
    const wti = calculateWTI(st);

    let markerClass = `custom-marker-station ${isSelected ? 'selected' : ''}`;
    if (isBroken) markerClass += ' broken';

    // Premium styling: Color based on WTI score
    let iconColor = 'var(--apple-blue)';
    if (isBroken) iconColor = 'var(--text-tertiary)';
    else if (wti >= 85) iconColor = 'var(--apple-green)';
    else if (wti >= 60) iconColor = 'var(--apple-orange)';
    else iconColor = 'var(--apple-red)';

    const markerHtml = `<i class="fa-solid ${isBroken ? 'fa-ban' : 'fa-droplet'}" style="color: ${iconColor};"></i>`;
    const stationIcon = L.divIcon({
      className: markerClass,
      html: markerHtml,
      iconSize: [32, 32],
      iconAnchor: [16, 16]
    });

    const marker = L.marker([st.lat, st.lng], { icon: stationIcon })
      .addTo(state.map)
      .on('click', () => selectStation(st));

    state.stationMarkers.push(marker);
  });

  renderSidebarList();

  // Update 3km Boundary Counter Badge
  update3kmStationCount();
}

function update3kmStationCount() {
  const activeCity = state.selectedSimulation === 'real' ? null : state.selectedSimulation;
  const validStations3km = MOCK_STATIONS.filter(st => {
    if (activeCity && st.city !== activeCity) return false;
    const dist = getDistance(state.userLocation.lat, state.userLocation.lng, st.lat, st.lng);
    const isBroken = state.brokenStations[st.id] || false;
    return dist <= 3000 && !isBroken;
  });

  const count = validStations3km.length;
  const headerBadge = document.getElementById('header-3km-count');
  const sidebarLabel = document.getElementById('sidebar-3km-count');

  if (headerBadge) {
    headerBadge.textContent = `3km 내 ${count}개`;
  }
  if (sidebarLabel) {
    sidebarLabel.innerHTML = `<i class="fa-solid fa-location-crosshairs"></i> 반경 3km 내 정수기: <strong>${count}개</strong>`;
  }
}

// --- Render Sidebar ---
function renderSidebarList() {
  const container = document.getElementById('station-list-container');
  container.innerHTML = '';

  if (state.stations.length === 0) {
    container.innerHTML = `
      <div class="empty-list">
        <i class="fa-solid fa-info-circle"></i>
        <p>조건에 부합하는 주변 식수대가 없습니다.</p>
      </div>
    `;
    return;
  }

  state.stations.forEach(st => {
    const isSelected = state.selectedStation && state.selectedStation.id === st.id;
    const isBroken = st.isBroken;
    const distanceText = st.distance < 1000 ? `${Math.round(st.distance)}m` : `${(st.distance / 1000).toFixed(1)}km`;
    const congest = getCongestionStatus(st);

    const card = document.createElement('div');
    card.className = `station-card ${isSelected ? 'active' : ''} ${isBroken ? 'broken' : ''}`;
    card.innerHTML = `
      <div class="card-header">
        <h3 class="card-title">${st.name} ${isBroken ? '(고장/중단)' : ''}</h3>
        <span class="card-dist">${distanceText}</span>
      </div>
      <div class="card-meta">
        <span class="badge-sm badge-hygiene"><i class="fa-solid fa-shield-check"></i> 위생 ${st.cachedHygiene.toFixed(1)}</span>
        <span class="badge-sm badge-rating"><i class="fa-solid fa-star"></i> 평점 ${st.cachedRating.toFixed(1)}</span>
        ${!isBroken ? `<span class="badge-sm badge-congest-${congest.class}"><i class="fa-solid fa-users"></i> 대기 ${congest.label}</span>` : ''}
      </div>
      <div class="card-footer">
        <span><i class="fa-solid fa-clock"></i> ${st.operatingHours}</span>
        <span class="ios-badge ${st.isFree ? 'accent-badge' : ''}">${st.isFree ? '무료' : '유료'}</span>
      </div>
    `;

    card.addEventListener('click', () => {
      selectStation(st);
      state.map.setView([st.lat, st.lng], 16);
      
      const panel = document.getElementById('station-list-panel');
      const toggleBtn = document.getElementById('btn-toggle-list');
      if (panel && toggleBtn && window.innerWidth <= 768) {
        panel.classList.remove('open');
        toggleBtn.innerHTML = `<i class="fa-solid fa-list-ul"></i>`;
      }
      
      // Automatically transition back to Map view to show pins and sheet
      switchView('view-map');
    });

    container.appendChild(card);
  });
}

// --- Select Station Detail Drawer ---
function selectStation(st) {
  state.selectedStation = st;
  updateSearch();

  const welcomeBoard = document.getElementById('welcome-eco-board');
  if (welcomeBoard) {
    welcomeBoard.classList.add('hidden');
  }

  document.getElementById('sheet-station-type').textContent = st.type;
  
  const freeBadge = document.getElementById('sheet-station-free');
  if (st.isFree) {
    freeBadge.textContent = state.language === 'ko' ? '무료' : (state.language === 'en' ? 'Free' : '無料');
    freeBadge.className = 'ios-badge accent-badge';
  } else {
    freeBadge.textContent = state.language === 'ko' ? '유료' : (state.language === 'en' ? 'Paid' : '有料');
    freeBadge.className = 'ios-badge';
  }

  const brokenBadge = document.getElementById('sheet-station-status');
  if (st.isBroken) {
    brokenBadge.classList.remove('hidden');
    freeBadge.classList.add('hidden');
  } else {
    brokenBadge.classList.add('hidden');
    freeBadge.classList.remove('hidden');
  }

  document.getElementById('sheet-station-name').textContent = st.name;
  document.getElementById('sheet-station-address').innerHTML = `<i class="fa-solid fa-location-dot" style="color: var(--apple-red); margin-right: 0.25rem;"></i> ${st.address}`;
  document.getElementById('sheet-hygiene-rating').textContent = st.cachedHygiene.toFixed(1);
  document.getElementById('sheet-user-rating').textContent = `${st.cachedRating.toFixed(1)} (${st.cachedReviewsCount})`;
  document.getElementById('sheet-operating-hours').textContent = st.operatingHours;
  
  document.getElementById('sheet-filter-type').textContent = st.filterType;
  document.getElementById('sheet-wheelchair-access').innerHTML = `<i class="fa-solid fa-wheelchair"></i> ${st.wheelchair || '정보 없음'}`;
  document.getElementById('sheet-safety-info').innerHTML = `<i class="fa-solid fa-lightbulb"></i> ${st.safety || '보통'}`;
  document.getElementById('sheet-pet-friendly').textContent = st.petBowl;

  const congest = getCongestionStatus(st);
  const congestBadge = document.getElementById('sheet-congestion-badge');
  congestBadge.textContent = state.language === 'ko' ? congest.label : (state.language === 'en' ? (congest.label === '낮음' ? 'Low' : (congest.label === '보통' ? 'Moderate' : 'High')) : (congest.label === '낮음' ? '空き' : (congest.label === '보통' ? '普通' : '混雑')));
  congestBadge.className = `congest-badge ${congest.class}`;

  document.getElementById('sheet-queue-time').textContent = congest.label === '낮음' ? (state.language === 'ko' ? '없음' : 'None') : `${congest.queueMin}${state.language === 'ko' ? '분' : (state.language === 'en' ? ' min' : '분')}`;
  document.getElementById('sheet-refill-duration').textContent = `${congest.fillSec}${state.language === 'ko' ? '초' : (state.language === 'en' ? ' sec' : '秒')}`;

  // WTI Calculation & Display
  const wti = calculateWTI(st);
  document.getElementById('sheet-wti-score').textContent = `${wti}%`;
  
  const wtiProgress = document.getElementById('sheet-wti-progress');
  wtiProgress.style.width = `${wti}%`;
  if (wti >= 85) {
    wtiProgress.style.background = 'linear-gradient(90deg, var(--apple-blue), var(--apple-green))';
    document.getElementById('sheet-wti-score').style.color = 'var(--apple-green)';
  } else if (wti >= 60) {
    wtiProgress.style.background = 'var(--apple-orange)';
    document.getElementById('sheet-wti-score').style.color = 'var(--apple-orange)';
  } else {
    wtiProgress.style.background = 'var(--apple-red)';
    document.getElementById('sheet-wti-score').style.color = 'var(--apple-red)';
  }

  // Filter D-day
  const filterDate = new Date(st.filterInstalledDate || '2026-06-01');
  const now = new Date();
  const diffTime = Math.abs(now - filterDate);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  const totalLifespanDays = (st.filterIntervalMonths || 6) * 30;
  const dday = Math.max(0, totalLifespanDays - diffDays);
  document.getElementById('sheet-filter-dday').textContent = `D-${dday}`;
  
  const filterStatusEl = document.getElementById('sheet-filter-status-text');
  if (dday > 30) {
    filterStatusEl.textContent = state.language === 'ko' ? "필터 양호" : (state.language === 'en' ? "Good" : "良好");
    filterStatusEl.style.color = 'var(--apple-green)';
  } else if (dday > 0) {
    filterStatusEl.textContent = state.language === 'ko' ? "교체 예정" : (state.language === 'en' ? "Replace Soon" : "交換予定");
    filterStatusEl.style.color = 'var(--apple-orange)';
  } else {
    filterStatusEl.textContent = state.language === 'ko' ? "기간 만료" : (state.language === 'en' ? "Expired" : "期限切れ");
    filterStatusEl.style.color = 'var(--apple-red)';
  }

  // Supported Temps list injection
  const temps = [];
  if (st.supportedTemps && st.supportedTemps.ice) temps.push(state.language === 'ko' ? '얼음' : (state.language === 'en' ? 'Ice' : '氷水'));
  if (st.supportedTemps && st.supportedTemps.cold) temps.push(state.language === 'ko' ? '냉수' : (state.language === 'en' ? 'Cold' : '冷水'));
  if (st.supportedTemps && st.supportedTemps.ambient) temps.push(state.language === 'ko' ? '정수' : (state.language === 'en' ? 'Ambient' : '浄水'));
  if (st.supportedTemps && st.supportedTemps.hot) temps.push(state.language === 'ko' ? '온수' : (state.language === 'en' ? 'Hot' : '温水'));
  
  const tempLabel = state.language === 'ko' ? '제공 온도' : (state.language === 'en' ? 'Available Temp' : '供給温度');
  const tempValText = temps.join(', ') || (state.language === 'ko' ? '없음' : 'None');
  
  let tempItem = document.getElementById('sheet-temp-item');
  if (!tempItem) {
    const listGroup = document.querySelector('.detail-section .ios-list-group');
    if (listGroup) {
      tempItem = document.createElement('div');
      tempItem.className = 'list-item';
      tempItem.id = 'sheet-temp-item';
      listGroup.appendChild(tempItem);
    }
  }
  if (tempItem) {
    tempItem.innerHTML = `<span class="list-label">${tempLabel}</span><span class="list-val">${tempValText}</span>`;
  }

  // Brand Certificate badges
  const brandBadgeContainer = document.getElementById('sheet-brand-badge-container');
  brandBadgeContainer.innerHTML = '';
  const brand = st.brand || 'public';
  let brandHtml = '';
  if (brand === 'coway') {
    brandHtml = `<span class="brand-cert-badge coway"><i class="fa-solid fa-certificate"></i> Coway Care Certified</span>`;
  } else if (brand === 'skmagic') {
    brandHtml = `<span class="brand-cert-badge skmagic"><i class="fa-solid fa-certificate"></i> SK매직 Eco Clean</span>`;
  } else if (brand === 'lg') {
    brandHtml = `<span class="brand-cert-badge lg"><i class="fa-solid fa-certificate"></i> LG PuriCare Verified</span>`;
  } else {
    brandHtml = `<span class="brand-cert-badge public"><i class="fa-solid fa-circle-check"></i> Public Inspected</span>`;
  }
  brandBadgeContainer.innerHTML = brandHtml;

  // Hyperlocal Ads display
  const ad = B2B_ADS[st.city] || B2B_ADS['seoul'];
  document.getElementById('ad-title').textContent = ad.title;
  document.getElementById('ad-desc').textContent = ad.desc;

  // UGC Vote Counts
  if (!state.ugcVotes[st.id]) {
    state.ugcVotes[st.id] = st.ugcVotes || { yes: 10, no: 1 };
  }
  const vote = state.ugcVotes[st.id];
  document.getElementById('ugc-yes-count').textContent = vote.yes;
  document.getElementById('ugc-no-count').textContent = vote.no;

  const voteBtnYes = document.getElementById('btn-ugc-yes');
  const voteBtnNo = document.getElementById('btn-ugc-no');
  voteBtnYes.className = 'btn-ugc-vote btn-ugc-yes';
  voteBtnNo.className = 'btn-ugc-vote btn-ugc-no';
  
  if (vote.myVote === 'yes') {
    voteBtnYes.classList.add('voted-yes');
  } else if (vote.myVote === 'no') {
    voteBtnNo.classList.add('voted-no');
  }

  // Populate Owner control panel
  populateOwnerControls(st);

  // Update CJM step details
  if (state.cjmStep === 1) {
    let emotionBonus = wti > 90 ? 15 : (wti < 70 ? -15 : 5);
    let statusMsg = state.language === 'ko' 
      ? `문제 인식: [${st.name}] 정수기 상세 스펙 및 위생 신뢰 지수(${wti}%) 확인 완료` 
      : `Discovery: [${st.name}] checked. WTI is ${wti}%.`;
    updateCJM(1, emotionBonus, statusMsg);
  }

  const altBanner = document.getElementById('alternative-banner');
  if (congest.label === '높음' && !st.isBroken) {
    const altStation = state.stations.find(alt => alt.id !== st.id && getCongestionStatus(alt).label !== '높음');
    if (altStation) {
      altBanner.classList.remove('hidden');
      document.getElementById('btn-apply-alternative').onclick = () => selectStation(altStation);
    } else {
      altBanner.classList.add('hidden');
    }
  } else {
    altBanner.classList.add('hidden');
  }

  cancelRoute();
  renderReviewsList(st);
  closeReviewForm();
  highlightCongestReportButtons(st.id);

  document.getElementById('bottom-sheet').classList.add('open');
}

function highlightCongestReportButtons(stId) {
  const currentReport = state.crowdReports[stId] || '';
  document.querySelectorAll('.btn-report-congest').forEach(btn => {
    const val = btn.getAttribute('data-congest');
    if (val === currentReport) {
      btn.style.background = 'var(--apple-blue)';
      btn.style.color = '#ffffff';
    } else {
      btn.style.background = '';
      btn.style.color = '';
    }
  });
}

function renderReviewsList(st) {
  const container = document.getElementById('reviews-list-container');
  container.innerHTML = '';
  const custom = state.customReviews[st.id] || [];
  const allReviews = [...custom, ...st.reviews];

  if (allReviews.length === 0) {
    container.innerHTML = `<p style="font-size: 0.78rem; text-align: center; color: var(--text-secondary); padding: 1rem 0;">작성된 리뷰가 없습니다.</p>`;
    return;
  }

  allReviews.forEach(rv => {
    const reviewItem = document.createElement('div');
    reviewItem.className = 'review-item';
    let starsHtml = '';
    for (let i = 1; i <= 5; i++) {
      starsHtml += i <= rv.rating ? `<i class="fa-solid fa-star"></i>` : `<i class="fa-regular fa-star"></i>`;
    }
    reviewItem.innerHTML = `
      <div class="review-user-info">
        <span class="review-author">${rv.author} <small style="color: var(--text-secondary); font-weight: 500;">(위생: ${rv.hygiene}점)</small></span>
        <span class="review-stars">${starsHtml}</span>
      </div>
      <p class="review-text">${rv.text}</p>
    `;
    container.appendChild(reviewItem);
  });
}

function setupEventListeners() {
  const locSelect = document.getElementById('location-select');
  locSelect.addEventListener('change', (e) => {
    const val = e.target.value;
    state.selectedSimulation = val;
    cancelRoute();
    syncCityDestinations();

    if (val === 'real') {
      if (navigator.geolocation) {
        document.getElementById('loading-overlay').classList.remove('hidden');
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            state.userLocation = { lat: pos.coords.latitude, lng: pos.coords.longitude };
            state.map.setView([state.userLocation.lat, state.userLocation.lng], 15);
            updateUserMarker();
            updateSearch();
            document.getElementById('loading-overlay').classList.add('hidden');
          },
          (err) => {
            alert("GPS 신호를 획득할 수 없습니다.");
            locSelect.value = 'singapore';
            locSelect.dispatchEvent(new Event('change'));
            document.getElementById('loading-overlay').classList.add('hidden');
          }
        );
      }
    } else {
      const coords = LOCATIONS[val];
      state.userLocation = { lat: coords.lat, lng: coords.lng };
      state.map.setView([state.userLocation.lat, state.userLocation.lng], 15);
      updateUserMarker();
      updateSearch();
    }
  });

  const destSelect = document.getElementById('destination-select');
  destSelect.addEventListener('change', (e) => {
    const val = e.target.value;
    cancelRoute();

    if (!val) {
      state.destination = null;
      updateDestinationMarker();
      return;
    }

    const currentCity = state.selectedSimulation === 'real' ? 'singapore' : state.selectedSimulation;
    const destList = DESTINATIONS[currentCity] || [];
    state.destination = destList.find(d => d.id === val);
    
    updateDestinationMarker();
    
    if (state.destination) {
      const bounds = L.latLngBounds([
        [state.userLocation.lat, state.userLocation.lng],
        [state.destination.lat, state.destination.lng]
      ]);
      state.map.fitBounds(bounds, { padding: [80, 80] });
    }
  });

  const transitBtns = document.querySelectorAll('#transit-preference .segment-mini');
  transitBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      transitBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.transitPreference = btn.getAttribute('data-value');
      cancelRoute();
      updateSearch();
    });
  });

  const distRange = document.getElementById('distance-range');
  const distVal = document.getElementById('distance-value');
  const distLabel = document.getElementById('filter-dist-label');
  const distPill = document.getElementById('filter-dist-pill');

  distRange.addEventListener('input', (e) => {
    const meters = parseInt(e.target.value);
    state.maxDistance = meters;
    const formatted = meters >= 1000 ? `${(meters / 1000).toFixed(1)} km` : `${meters} m`;
    distVal.textContent = formatted;
    distLabel.textContent = `${formatted} 이내`;
    if (meters !== 1500) distPill.classList.add('active');
    else distPill.classList.remove('active');
    updateSearch();
  });

  const hygieneBtns = document.querySelectorAll('.star-option');
  const hygienePill = document.getElementById('filter-hygiene-pill');
  hygieneBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      hygieneBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.minHygiene = parseInt(btn.getAttribute('data-value'));
      if (state.minHygiene > 1) hygienePill.classList.add('active');
      else hygienePill.classList.remove('active');
      updateSearch();
    });
  });

  document.getElementById('sort-distance').addEventListener('click', (e) => { toggleActiveSort(e.target); state.sortBy = 'distance'; updateSearch(); });
  document.getElementById('sort-hygiene').addEventListener('click', (e) => { toggleActiveSort(e.target); state.sortBy = 'hygiene'; updateSearch(); });
  document.getElementById('sort-rating').addEventListener('click', (e) => { toggleActiveSort(e.target); state.sortBy = 'rating'; updateSearch(); });

  function toggleActiveSort(activeBtn) {
    document.querySelectorAll('.segment').forEach(btn => btn.classList.remove('active'));
    activeBtn.classList.add('active');
  }

  document.getElementById('btn-my-location').addEventListener('click', () => {
    state.map.setView([state.userLocation.lat, state.userLocation.lng], 15);
    updateUserMarker();
  });

  const listBtn = document.getElementById('btn-toggle-list');
  const listPanel = document.getElementById('station-list-panel');
  if (listBtn && listPanel) {
    listBtn.addEventListener('click', () => {
      listPanel.classList.toggle('open');
      const isOpen = listPanel.classList.contains('open');
      listBtn.innerHTML = isOpen ? `<i class="fa-solid fa-xmark"></i>` : `<i class="fa-solid fa-list-ul"></i>`;
    });
  }

  document.getElementById('close-sheet-btn').addEventListener('click', () => {
    document.getElementById('bottom-sheet').classList.remove('open');
    const welcomeBoard = document.getElementById('welcome-eco-board');
    if (welcomeBoard) {
      welcomeBoard.classList.remove('hidden');
    }
    state.selectedStation = null;
    cancelRoute();
    updateSearch();
  });

  document.getElementById('btn-find-route').addEventListener('click', startRouting);
  document.getElementById('btn-cancel-route').addEventListener('click', cancelRoute);

  document.getElementById('btn-refill-complete').addEventListener('click', completeRefill);

  document.querySelectorAll('.btn-report-congest').forEach(btn => {
    btn.addEventListener('click', () => {
      const type = btn.getAttribute('data-congest');
      const stId = state.selectedStation.id;
      state.crowdReports[stId] = type;
      alert(`📢 실시간 혼잡도 제보가 수신되어 주변 랭킹 시스템에 반영되었습니다. (제보된 혼잡도: ${type === 'low' ? '쾌적' : type === 'mid' ? '보통' : '혼잡'})`);
      selectStation(state.selectedStation);
    });
  });

  document.getElementById('btn-report-breakdown').addEventListener('click', () => {
    const stId = state.selectedStation.id;
    state.brokenStations[stId] = true;
    alert("⚠️ 정수기 고장/중단 신고가 접수되었습니다. 다른 여행객들의 안전한 계획을 위해 해당 식수대는 일시 비활성화 처리됩니다.");
    document.getElementById('bottom-sheet').classList.remove('open');
    state.selectedStation = null;
    cancelRoute();
    updateSearch();
  });

  const miniWeather = document.getElementById('weather-mini-trigger');
  const weatherDialog = document.getElementById('weather-panel-dialog');
  const closeWeather = document.getElementById('btn-close-weather');

  miniWeather.addEventListener('click', () => {
    weatherDialog.classList.toggle('hidden');
  });

  closeWeather.addEventListener('click', (e) => {
    e.stopPropagation(); // Stop event bubbling to Leaflet Map click triggers
    weatherDialog.classList.add('hidden');
  });

  const tempSlider = document.getElementById('temp-slider');
  const tempVal = document.getElementById('temp-val');
  const miniTemp = document.getElementById('mini-temp');
  const heatwaveBanner = document.getElementById('heatwave-banner');

  tempSlider.addEventListener('input', (e) => {
    const t = parseInt(e.target.value);
    state.temperature = t;
    tempVal.textContent = `${t}°C`;
    miniTemp.textContent = `${t}°C`;

    updateCoolingAlert();

    if (t >= 33) {
      heatwaveBanner.classList.remove('hidden');
      triggerHeatwaveReminder();
    } else {
      heatwaveBanner.classList.add('hidden');
      clearHeatwaveReminder();
    }
  });

  const humSlider = document.getElementById('humidity-slider');
  const humVal = document.getElementById('humidity-val');
  humSlider.addEventListener('input', (e) => {
    const h = parseInt(e.target.value);
    state.humidity = h;
    humVal.textContent = `${h}%`;
  });

  const addRevBtn = document.getElementById('btn-add-review');
  const revForm = document.getElementById('review-form');
  const cancelRevBtn = document.getElementById('btn-cancel-review');

  addRevBtn.addEventListener('click', () => {
    revForm.classList.remove('hidden');
    addRevBtn.classList.add('hidden');
  });
  cancelRevBtn.addEventListener('click', closeReviewForm);
  setupStarsSelection('hygiene-input');
  setupStarsSelection('rating-input');
  registerStrategicEventListeners();
}

function closeReviewForm() {
  document.getElementById('review-form').classList.add('hidden');
  document.getElementById('btn-add-review').classList.remove('hidden');
  resetStars('hygiene-input');
  resetStars('rating-input');
  document.getElementById('review-text').value = '';
}

function triggerHeatwaveReminder() {
  if (state.heatwaveInterval) return;
  alert("🥵 기온이 33°C 이상의 극심한 폭염 상태입니다. 급수대 경로 상 그늘진 길을 선호해 주시고, 30분 주기로 수분을 섭취해 탈수를 예방하세요!");
  state.heatwaveInterval = setInterval(() => {
    alert("📢 [AquaFlow 폭염 건강 수칙] 야외 도보 시간이 길어지고 있습니다. 근처 정수기를 경유해 충분히 수분을 보충하세요.");
  }, 60000);
}

function clearHeatwaveReminder() {
  if (state.heatwaveInterval) {
    clearInterval(state.heatwaveInterval);
    state.heatwaveInterval = null;
  }
}

function startRouting() {
  if (!state.selectedStation) return;

  const startCoords = L.latLng(state.userLocation.lat, state.userLocation.lng);
  const refillCoords = L.latLng(state.selectedStation.lat, state.selectedStation.lng);
  
  const waypoints = [startCoords, refillCoords];
  if (state.destination) {
    waypoints.push(L.latLng(state.destination.lat, state.destination.lng));
  }

  if (state.routingControl) {
    state.map.removeControl(state.routingControl);
  }

  const routeBtn = document.getElementById('btn-find-route');
  routeBtn.disabled = true;
  routeBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> 최적 동선 산출 중...`;

  state.routingControl = L.Routing.control({
    waypoints: waypoints,
    router: L.Routing.osrmv1({
      serviceUrl: 'https://router.project-osrm.org/route/v1',
      profile: 'foot'
    }),
    lineOptions: {
      styles: [{ color: '#007aff', weight: 6, opacity: 0.85 }]
    },
    addWaypoints: false,
    draggableWaypoints: false,
    fitSelectedRoutes: true,
    showAlternatives: false,
    createMarker: function() { return null; }
  }).addTo(state.map);

  state.routingControl.on('routesfound', function(e) {
    const routes = e.routes;
    const summary = routes[0].summary;

    const timeMins = Math.ceil(summary.totalTime / 60);
    const distMeters = Math.round(summary.totalDistance);

    routeBtn.classList.add('hidden');
    const routeInfoBox = document.getElementById('route-info');
    routeInfoBox.classList.remove('hidden');

    document.getElementById('route-time').textContent = `${timeMins}분`;
    document.getElementById('route-distance').textContent = distMeters >= 1000 
      ? `${(distMeters / 1000).toFixed(1)}km` 
      : `${distMeters}m`;

    const viaTag = document.getElementById('route-via-station');
    viaTag.textContent = state.destination ? "정수기 경유 목적지행" : "식수대 직행";

    // Update CJM step and calculate emotional response based on distance & congestion
    let emotionChange = 10;
    let statusMsg = "";
    
    const congest = getCongestionStatus(state.selectedStation);
    if (congest.label === '높음') {
      emotionChange = -15; // stress from congestion
      statusMsg = state.language === 'ko' 
        ? "탐색 & 이동: 목적지가 매우 혼잡합니다. 우회 안내를 참고하세요!" 
        : "Navigate: Destination highly congested. Consider alternative routing.";
    } else if (distMeters > 1000) {
      emotionChange = -5; // stress from distance
      statusMsg = state.language === 'ko' 
        ? `탐색 & 이동: 도보 거리가 다소 멉니다 (${distMeters}m). 그늘길로 안전하게 이동하세요.` 
        : `Navigate: Walking distance is long (${distMeters}m). Follow shaded pathways.`;
    } else {
      statusMsg = state.language === 'ko' 
        ? "탐색 & 이동: 최적의 도보 탐색 완료! 기분 좋은 리필을 향해 출발" 
        : "Navigate: Optimal route found! Let's go to clean station.";
    }
    updateCJM(2, emotionChange, statusMsg);
  });

  state.routingControl.on('routingerror', function(err) {
    console.error("OSRM multirouting error: ", err);
    drawFallbackMultiLines(waypoints);
  });
}

function drawFallbackMultiLines(waypoints) {
  cancelRoute();
  
  state.routingControl = L.polyline(waypoints, {
    color: '#ff3b30',
    weight: 4,
    dashArray: '8, 8',
    opacity: 0.8
  }).addTo(state.map);

  state.map.fitBounds(state.routingControl.getBounds(), { padding: [50, 50] });

  let totalDistance = 0;
  for (let i = 0; i < waypoints.length - 1; i++) {
    totalDistance += getDistance(waypoints[i].lat, waypoints[i].lng, waypoints[i + 1].lat, waypoints[i + 1].lng);
  }
  const timeMins = Math.ceil(totalDistance / 80);

  document.getElementById('btn-find-route').classList.add('hidden');
  const routeInfoBox = document.getElementById('route-info');
  routeInfoBox.classList.remove('hidden');

  document.getElementById('route-time').textContent = `약 ${timeMins}분`;
  document.getElementById('route-distance').textContent = `${Math.round(totalDistance)}m (직선)`;
  document.getElementById('route-via-station').textContent = state.destination ? "우회 경유 경로" : "직선 경로";
}

function cancelRoute() {
  if (state.routingControl) {
    state.map.removeLayer(state.routingControl);
    state.routingControl = null;
  }

  const routeBtn = document.getElementById('btn-find-route');
  routeBtn.disabled = false;
  routeBtn.className = 'apple-btn btn-blue';
  routeBtn.innerHTML = `<i class="fa-solid fa-map-location-dot"></i> 목적지 경유 도보 탐색 시작`;

  document.getElementById('route-info').classList.add('hidden');
}

// ==========================================
// Strategic Update: Helper Functions
// ==========================================

// --- Star Rating Helpers (Bug Fixes) ---
function setupStarsSelection(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  
  const stars = container.querySelectorAll('i');
  stars.forEach((star, index) => {
    star.addEventListener('click', () => {
      stars.forEach((s, idx) => {
        if (idx <= index) {
          s.className = 'fa-solid fa-star';
        } else {
          s.className = 'fa-regular fa-star';
        }
      });
      container.setAttribute('data-rating', index + 1);
    });
  });
}

function resetStars(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  
  const stars = container.querySelectorAll('i');
  stars.forEach(s => {
    s.className = 'fa-regular fa-star';
  });
  container.removeAttribute('data-rating');
}

// --- Multi-language Translation Engine (i18n) ---
function setLanguage(lang) {
  state.language = lang;
  
  const dict = TRANSLATIONS[lang] || TRANSLATIONS['ko'];
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (dict[key]) {
      el.innerHTML = dict[key];
    }
  });

  const reviewText = document.getElementById('review-text');
  if (reviewText) {
    if (lang === 'en') reviewText.placeholder = "Write your feedback on water pressure, hygiene, etc.";
    else if (lang === 'ja') reviewText.placeholder = "水圧、清潔感など、他の旅行者に役立つフィードバックを記入してください。";
    else reviewText.placeholder = "식수대의 수압, 청결도 등 유용한 피드백을 적어주세요.";
  }

  update3kmStationCount();
  updateSearch();
  updateCJM(state.cjmStep, 0);
  updateCoolingAlert();
  startUGCTicker();
  
  if (state.selectedStation) {
    selectStation(state.selectedStation);
  }
}

// --- CJM Engine ---
function updateCJM(step, emotionDiff = 0, statusMsg = null) {
  state.cjmStep = step;
  state.emotionScore = Math.max(0, Math.min(100, state.emotionScore + emotionDiff));
  
  document.querySelectorAll('.cjm-step').forEach((el, index) => {
    const stepNum = index + 1;
    el.classList.remove('active', 'completed');
    if (stepNum === step) {
      el.classList.add('active');
    } else if (stepNum < step) {
      el.classList.add('completed');
    }
  });

  const statusDesc = document.getElementById('cjm-status-desc');
  if (statusMsg) {
    statusDesc.textContent = statusMsg;
  } else {
    const msgs = {
      1: "문제 인식: 주변 위생적인 리필 존 및 정수 필터 상태 검색 중",
      2: "탐색 & 이동: 실시간 길안내 도보 경로 탐색 및 리필 스테이션 이동 중",
      3: "경험 & 리필: 정수 필터 위생 인증 확인 후 안심 텀블러 급수 수행",
      4: "만족 & 확산: 탄소 절감량 실시간 리포트 확인 및 지역 화폐 보상 획득 완료!"
    };
    statusDesc.textContent = state.language === 'ko' ? msgs[step] : (state.language === 'en' ? getEnglishCJMMsg(step) : getJapaneseCJMMsg(step));
  }

  const emojiEl = document.getElementById('cjm-emotion-emoji');
  const scoreEl = document.getElementById('cjm-emotion-score');
  
  scoreEl.textContent = state.emotionScore;
  
  if (state.emotionScore >= 80) {
    emojiEl.textContent = '🟢';
  } else if (state.emotionScore >= 50) {
    emojiEl.textContent = '🟡';
  } else {
    emojiEl.textContent = '🔴';
  }
}

function getEnglishCJMMsg(step) {
  const msgs = {
    1: "Discovery: Finding clean water stations & checking filter status",
    2: "Navigate: Walking to the selected station with live route guidance",
    3: "Refill: Refilling tumbler securely after verifying hygiene & filter logs",
    4: "Reward & Share: Check carbon savings & get local currency cashback!"
  };
  return msgs[step];
}

function getJapaneseCJMMsg(step) {
  const msgs = {
    1: "問題認識: 周辺の衛生的な給水器とフィルター点検状態を検索中",
    2: "探索と移動: リアルタイム徒歩ルート案内で給水スポットへ移動中",
    3: "水リフィル: フィルター安全性を確認後、マイボトルに安全給水中",
    4: "満足とシェア: エコ削減量を確認し、地域通貨リワードを獲得完了！"
  };
  return msgs[step];
}

// --- Water Trust Index (WTI) Calculator ---
function calculateWTI(st) {
  const filterDate = new Date(st.filterInstalledDate || '2026-06-01');
  const now = new Date();
  const diffTime = Math.abs(now - filterDate);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  const totalLifespanDays = (st.filterIntervalMonths || 6) * 30;
  
  let ageFactor = Math.max(0, 1 - (diffDays / totalLifespanDays));
  const inspectionScore = st.waterInspectionScore || 95;
  
  const votes = state.ugcVotes[st.id] || st.ugcVotes || { yes: 10, no: 1 };
  const totalVotes = votes.yes + votes.no;
  const voteRatio = totalVotes > 0 ? (votes.yes / totalVotes) : 1.0;
  
  let wti = Math.round((ageFactor * 40) + (inspectionScore * 0.3) + (voteRatio * 30));
  wti = Math.max(0, Math.min(100, wti));
  
  if (state.brokenStations[st.id] || st.isBroken) {
    wti = 0;
  }
  
  return wti;
}

// --- UGC real-time community verification vote ---
function voteUGC(type) {
  if (!state.selectedStation) return;
  const st = state.selectedStation;
  
  if (!state.ugcVotes[st.id]) {
    state.ugcVotes[st.id] = st.ugcVotes || { yes: 10, no: 1 };
  }
  
  const vote = state.ugcVotes[st.id];
  
  if (vote.myVote === type) {
    vote[type]--;
    vote.myVote = null;
  } else {
    if (vote.myVote) {
      vote[vote.myVote]--;
    }
    vote[type]++;
    vote.myVote = type;
    
    const msg = type === 'yes' 
      ? (state.language === 'ko' ? "교차 검증 완료: 수자원 정보 신뢰도 상승!" : "Community Verification: Water trust verified!")
      : (state.language === 'ko' ? "제보 등록: 불일치 신고가 접수되어 조율 중" : "Report registered: Info mismatch flag raised.");
    updateCJM(state.cjmStep, type === 'yes' ? 8 : -8, msg);
  }
  
  updateSearch();
  selectStation(st);
}

// --- Store Owner Controls ---
// --- Store Owner Controls ---
function toggleOwnerMode(active) {
  state.ownerMode = active;
  const adminPanel = document.getElementById('owner-admin-panel');
  const ownerTabItem = document.getElementById('tab-item-owner');
  
  if (active) {
    adminPanel.classList.remove('hidden');
    if (ownerTabItem) {
      ownerTabItem.classList.remove('hidden');
    }
    alert("🛠️ 점주 관리 모드가 활성화되었습니다. 하단의 '점주' 탭을 통해서도 원격 제어가 가능합니다.");
    if (state.selectedStation) {
      populateOwnerControls(state.selectedStation);
    }
    populateOwnerTabControls();
  } else {
    adminPanel.classList.add('hidden');
    if (ownerTabItem) {
      ownerTabItem.classList.add('hidden');
    }
    // Switch away from owner view if we are on it
    const activeTab = document.querySelector('.tab-bar .tab-item.active');
    if (activeTab && activeTab.getAttribute('data-view') === 'view-owner') {
      switchView('view-map');
    }
  }
  updateSearch();
}

function populateOwnerControls(st) {
  const adminPanel = document.getElementById('owner-admin-panel');
  if (!state.ownerMode || !st) {
    adminPanel.classList.add('hidden');
    return;
  }
  adminPanel.classList.remove('hidden');
  
  document.getElementById('temp-opt-ice').checked = st.supportedTemps.ice;
  document.getElementById('temp-opt-cold').checked = st.supportedTemps.cold;
  document.getElementById('temp-opt-ambient').checked = st.supportedTemps.ambient;
  document.getElementById('temp-opt-hot').checked = st.supportedTemps.hot;
}

function ownerResetFilter() {
  if (!state.selectedStation) return;
  const st = state.selectedStation;
  
  const todayStr = new Date().toISOString().split('T')[0];
  st.filterInstalledDate = todayStr;
  
  alert(`✅ [${st.name}] 정수기 브랜드 필터 교체 및 위생 인증 마크 갱신 완료! 수질 신뢰 지수(WTI)가 즉시 복구되었습니다.`);
  
  updateCJM(state.cjmStep, 15, "점주 실시간 정화: 필터 인증 마크 100% 갱신 완료");
  updateSearch();
  selectStation(st);
}

function ownerToggleStatus() {
  if (!state.selectedStation) return;
  const st = state.selectedStation;
  
  const currentStatus = state.brokenStations[st.id] || false;
  state.brokenStations[st.id] = !currentStatus;
  st.isBroken = !currentStatus;
  
  alert(`📢 [${st.name}] 기기 가동 상태가 ${st.isBroken ? '점검 중(일시 정지)' : '정상 가동'} 상태로 전환되었습니다.`);
  
  updateSearch();
  
  if (st.isBroken) {
    document.getElementById('bottom-sheet').classList.remove('open');
    state.selectedStation = null;
    cancelRoute();
  } else {
    selectStation(st);
  }
}

function bindOwnerCheckboxListeners() {
  ['ice', 'cold', 'ambient', 'hot'].forEach(temp => {
    const el = document.getElementById(`temp-opt-${temp}`);
    if (el) {
      el.addEventListener('change', (e) => {
        if (!state.selectedStation) return;
        state.selectedStation.supportedTemps[temp] = e.target.checked;
        selectStation(state.selectedStation);
      });
    }
  });
}

// --- Eco Tumbler Refill & Local Currency Vouchers ---
function completeRefill() {
  if (!state.selectedStation) return;
  
  state.ecoPoints.bottles += 1;
  state.ecoPoints.plastic += 30;
  state.ecoPoints.money += 1500;
  state.ecoPoints.carbon += 100;
  saveEcoDashboard();
  
  const rewardLocalVoucher = document.getElementById('reward-local-voucher');
  const rewardCouponTitle = document.getElementById('reward-coupon-title');
  const rewardCouponBarcode = document.getElementById('reward-coupon-barcode');
  
  let title = "";
  let amountText = "";
  let codeStr = "";
  
  if (state.selectedStation.city === 'seoul') {
    rewardLocalVoucher.textContent = "+1,500원";
    rewardCouponTitle.textContent = "서울사랑 모바일 상품권";
    codeStr = "SE-" + Math.floor(1000 + Math.random() * 9000) + "-9381-0492";
    rewardCouponBarcode.textContent = codeStr;
    title = "서울사랑 모바일 상품권";
    amountText = "₩1,500";
  } else if (state.selectedStation.city === 'singapore') {
    rewardLocalVoucher.textContent = "+$1.50 SGD";
    rewardCouponTitle.textContent = "Singapore CDC Voucher";
    codeStr = "SG-" + Math.floor(1000 + Math.random() * 9000) + "-7381-1928";
    rewardCouponBarcode.textContent = codeStr;
    title = "Singapore CDC Voucher";
    amountText = "$1.50 SGD";
  } else {
    rewardLocalVoucher.textContent = "+1.50 EUR";
    rewardCouponTitle.textContent = "Paris IDF Eco-Voucher";
    codeStr = "FR-" + Math.floor(1000 + Math.random() * 9000) + "-1192-3819";
    rewardCouponBarcode.textContent = codeStr;
    title = "Paris IDF Eco-Voucher";
    amountText = "1.50 EUR";
  }
  
  if (!state.vouchers) state.vouchers = [];
  state.vouchers.push({
    title: title,
    amount: amountText,
    barcode: codeStr
  });
  
  // Save vouchers to localStorage
  localStorage.setItem('aquaflow_vouchers', JSON.stringify(state.vouchers));
  
  const rewardModal = document.getElementById('reward-modal');
  rewardModal.classList.remove('hidden');
  
  updateCJM(3, 25, state.language === 'ko' 
    ? "경험 & 리필: 텀블러 급수 완료! 물맛 및 수온 만족도 100% 달성" 
    : "Refill: Dispense complete! Hydration achieved successfully.");
  
  const board = document.getElementById('eco-dashboard');
  if (board) {
    board.style.transform = 'scale(1.05)';
    setTimeout(() => board.style.transform = '', 300);
  }
}

function closeRewardModal() {
  document.getElementById('reward-modal').classList.add('hidden');
  updateCJM(4, 5, state.language === 'ko' 
    ? "만족 & 확산: 에코 세이빙 포인트 적립 완료! 리뷰를 작성해 경험을 전파하세요." 
    : "Reward & Share: Savings registered! Share reviews to spread the eco-initiative.");
}

// --- B2B Hyperlocal Ad interaction ---
function clickB2BAd() {
  if (!state.selectedStation) return;
  const ad = B2B_ADS[state.selectedStation.city] || B2B_ADS['seoul'];
  alert(`🎟️ [${ad.title}] 에코 제휴 혜택\n\n텀블러 지참 시 할인이 적용되는 모바일 쿠폰이 발급되었습니다. 매장 결제 시 AquaFlow 화면을 보여주세요!`);
}

// --- Tab-based view switcher ---
function switchView(viewId) {
  document.querySelectorAll('.view-panel').forEach(panel => {
    panel.classList.remove('active');
  });
  const activePanel = document.getElementById(viewId);
  if (activePanel) {
    activePanel.classList.add('active');
  }

  document.querySelectorAll('.tab-bar .tab-item').forEach(btn => {
    btn.classList.remove('active');
    if (btn.getAttribute('data-view') === viewId) {
      btn.classList.add('active');
    }
  });

  if (viewId === 'view-map') {
    setTimeout(() => {
      if (state.map) {
        state.map.invalidateSize();
      }
    }, 100);
  } else if (viewId === 'view-list') {
    renderSidebarList(); // Refresh list view
  } else if (viewId === 'view-eco') {
    updateEcoDashboardUI();
    renderVouchersList();
  } else if (viewId === 'view-owner') {
    populateOwnerTabControls();
  }
}

function renderVouchersList() {
  const container = document.getElementById('vouchers-list-container');
  if (!container) return;
  
  if (!state.vouchers || state.vouchers.length === 0) {
    container.innerHTML = `
      <div class="empty-vouchers">
        <i class="fa-solid fa-ticket-simple"></i>
        <p>아직 발행된 쿠폰이 없습니다. 첫 텀블러 급수를 진행하세요!</p>
      </div>
    `;
    return;
  }
  
  container.innerHTML = '';
  state.vouchers.forEach(v => {
    const card = document.createElement('div');
    card.className = 'voucher-ticket';
    card.innerHTML = `
      <div class="voucher-left">
        <span class="v-title">${v.title}</span>
        <span class="v-code">${v.barcode}</span>
      </div>
      <span class="v-amount">${v.amount}</span>
    `;
    container.appendChild(card);
  });
}

function populateOwnerTabControls() {
  const stationSelect = document.getElementById('owner-station-select');
  if (!stationSelect) return;
  
  stationSelect.innerHTML = '<option value="">선택 안 함 (대상 기기 없음)</option>';
  
  // Fill with brand purifier stations
  const brandPurifiers = MOCK_STATIONS.filter(st => st.brand && st.brand !== 'public');
  brandPurifiers.forEach(st => {
    const selectedText = state.selectedStation && state.selectedStation.id === st.id ? 'selected' : '';
    stationSelect.innerHTML += `<option value="${st.id}" ${selectedText}>[${st.brand.toUpperCase()}] ${st.name}</option>`;
  });
  
  const selectedId = stationSelect.value;
  const controlBox = document.getElementById('owner-selected-control-box');
  
  if (selectedId) {
    controlBox.classList.remove('hidden');
    const st = MOCK_STATIONS.find(x => x.id === selectedId);
    
    // update label text
    document.getElementById('owner-summary-name').textContent = st.name;
    document.getElementById('owner-summary-address').textContent = st.address;
    
    const wti = calculateWTI(st);
    document.getElementById('owner-summary-wti').textContent = `WTI: ${wti}%`;
    document.getElementById('owner-summary-status').textContent = st.isBroken ? '점검중' : '정상운영';
    document.getElementById('owner-summary-status').className = st.isBroken ? 'badge-sm badge-congest-red' : 'badge-sm badge-congest-green';
    
    // Set checkboxes
    document.getElementById('tab-owner-temp-ice').checked = st.supportedTemps.ice;
    document.getElementById('tab-owner-temp-cold').checked = st.supportedTemps.cold;
    document.getElementById('tab-owner-temp-ambient').checked = st.supportedTemps.ambient;
    document.getElementById('tab-owner-temp-hot').checked = st.supportedTemps.hot;
  } else {
    controlBox.classList.add('hidden');
  }
}

function setupOwnerTabListeners() {
  const stationSelect = document.getElementById('owner-station-select');
  if (stationSelect) {
    stationSelect.addEventListener('change', (e) => {
      const val = e.target.value;
      if (val) {
        const st = MOCK_STATIONS.find(x => x.id === val);
        state.selectedStation = st;
      }
      populateOwnerTabControls();
    });
  }

  const resetFilterBtn = document.getElementById('tab-owner-reset-filter');
  if (resetFilterBtn) {
    resetFilterBtn.addEventListener('click', () => {
      ownerResetFilter();
      populateOwnerTabControls();
    });
  }

  const toggleStatusBtn = document.getElementById('tab-owner-toggle-status');
  if (toggleStatusBtn) {
    toggleStatusBtn.addEventListener('click', () => {
      ownerToggleStatus();
      populateOwnerTabControls();
    });
  }

  ['ice', 'cold', 'ambient', 'hot'].forEach(temp => {
    const el = document.getElementById(`tab-owner-temp-${temp}`);
    if (el) {
      el.addEventListener('change', (e) => {
        const valSelect = document.getElementById('owner-station-select').value;
        if (!valSelect) return;
        const st = MOCK_STATIONS.find(x => x.id === valSelect);
        st.supportedTemps[temp] = e.target.checked;
        if (state.selectedStation && state.selectedStation.id === st.id) {
          selectStation(st);
        } else {
          updateSearch();
        }
      });
    }
  });
}

// --- Event Register ---
function registerStrategicEventListeners() {
  // Mobile Tab switching bindings
  document.querySelectorAll('.tab-bar .tab-item').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetView = btn.getAttribute('data-view');
      switchView(targetView);
    });
  });

  setupOwnerTabListeners();

  const langSelect = document.getElementById('language-select');
  if (langSelect) {
    langSelect.addEventListener('change', (e) => {
      setLanguage(e.target.value);
    });
  }

  const ownerToggle = document.getElementById('owner-mode-toggle');
  if (ownerToggle) {
    ownerToggle.addEventListener('change', (e) => {
      toggleOwnerMode(e.target.checked);
    });
  }

  document.querySelectorAll('.brand-option').forEach(btn => {
    btn.addEventListener('click', (e) => {
      document.querySelectorAll('.brand-option').forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
      state.selectedBrand = e.target.getAttribute('data-value');
      
      const filterBrandPill = document.getElementById('filter-brand-pill');
      if (state.selectedBrand !== 'all') {
        filterBrandPill.classList.add('active');
      } else {
        filterBrandPill.classList.remove('active');
      }
      
      updateSearch();
    });
  });

  const voteBtnYes = document.getElementById('btn-ugc-yes');
  if (voteBtnYes) {
    voteBtnYes.addEventListener('click', () => voteUGC('yes'));
  }
  const voteBtnNo = document.getElementById('btn-ugc-no');
  if (voteBtnNo) {
    voteBtnNo.addEventListener('click', () => voteUGC('no'));
  }

  const resetFilterBtn = document.getElementById('btn-owner-reset-filter');
  if (resetFilterBtn) {
    resetFilterBtn.addEventListener('click', ownerResetFilter);
  }
  const toggleStatusBtn = document.getElementById('btn-owner-toggle-status');
  if (toggleStatusBtn) {
    toggleStatusBtn.addEventListener('click', ownerToggleStatus);
  }
  bindOwnerCheckboxListeners();

  const closeRewardBtn = document.getElementById('btn-close-reward-modal');
  if (closeRewardBtn) {
    closeRewardBtn.addEventListener('click', closeRewardModal);
  }

  const adBanner = document.getElementById('b2b-ad-banner');
  if (adBanner) {
    adBanner.addEventListener('click', clickB2BAd);
  }
}

// --- Live Safety & Eco-Dashboard Widgets ---
function updateCoolingAlert() {
  const t = state.temperature;
  const alertCard = document.getElementById('cooling-alert-card');
  const alertTitle = document.getElementById('cooling-alert-title');
  const alertDesc = document.getElementById('cooling-alert-desc');
  
  if (!alertCard) return;
  
  if (t >= 33) {
    alertCard.className = "cooling-alert-card warning-heat";
    alertCard.querySelector('.alert-icon').className = "fa-solid fa-temperature-high alert-icon";
    alertTitle.textContent = state.language === 'ko' ? `⚠️ 기온 ${t}°C 극심한 폭염 경보` : `⚠️ Extremely Hot: ${t}°C`;
    alertDesc.textContent = state.language === 'ko' 
      ? "30분 주기로 그늘 쿨링 스테이션에서 시원한 물을 드세요!" 
      : "Hydrate at shaded cooling stations immediately!";
  } else if (t >= 30) {
    alertCard.className = "cooling-alert-card warning-heat";
    alertCard.querySelector('.alert-icon').className = "fa-solid fa-sun alert-icon";
    alertTitle.textContent = state.language === 'ko' ? `☀️ 현재 기온 ${t}°C - 더운 날씨` : `☀️ Hot weather: ${t}°C`;
    alertDesc.textContent = state.language === 'ko'
      ? "수분 보충 권장: 가장 가까운 교보빌딩 리필존을 경유하세요."
      : "Refill recommended: Kyobo Life Refill Zone is nearby.";
  } else {
    alertCard.className = "cooling-alert-card";
    alertCard.querySelector('.alert-icon').className = "fa-solid fa-droplet alert-icon";
    alertTitle.textContent = state.language === 'ko' ? `💧 현재 기온 ${t}°C - 온화한 날씨` : `💧 Mild Weather: ${t}°C`;
    alertDesc.textContent = state.language === 'ko'
      ? "쾌적한 온도입니다. 텀블러와 함께 에코 리필에 동참하세요!"
      : "Pleasant day! Bring your tumbler to save carbon points.";
  }
}

const MOCK_TICKERS = {
  ko: [
    "2분 전: '세종문화회관 2층' 이용 원활 (대기 줄 없음)",
    "5분 전: '교보생명 빌딩' 수질 필터 세척 및 점검 완료",
    "8분 전: '대한민국역사박물관' 실시간 수온 냉수 정상 가동 중",
    "10분 전: '세종로 공공 식수대' 수질 적합 판정 완료",
    "15분 전: '교보생명 빌딩' 텀블러 급수 시 보너스 CP 적립"
  ],
  en: [
    "2m ago: 'Sejong Center 2nd Fl' dispenser queue is clear",
    "5m ago: 'Kyobo Life Building' filter check completed",
    "8m ago: 'Museum of History' ice dispenser working well",
    "12m ago: 'Sejong-ro Public' WTI score checked: Safe"
  ],
  ja: [
    "2分前:「世宗文化会館」待ち時間ゼロ、快適に利用中",
    "5分前:「教保生命ビル」水質試験適合、冷水供給良好",
    "8分前:「歴史博物館」フィルター交換完了で水量十分"
  ]
};

let tickerIndex = 0;
let tickerInterval = null;

function startUGCTicker() {
  if (tickerInterval) clearInterval(tickerInterval);
  
  const tickerText = document.getElementById('live-ticker-text');
  if (!tickerText) return;

  const list = MOCK_TICKERS[state.language] || MOCK_TICKERS['ko'];
  tickerText.textContent = list[tickerIndex % list.length];

  tickerInterval = setInterval(() => {
    const listCurrent = MOCK_TICKERS[state.language] || MOCK_TICKERS['ko'];
    tickerIndex = (tickerIndex + 1) % listCurrent.length;
    
    tickerText.style.opacity = 0;
    setTimeout(() => {
      tickerText.textContent = listCurrent[tickerIndex];
      tickerText.style.opacity = 1;
    }, 300);
  }, 5000);
}

function updateWelcomeRewardBar() {
  const ratioText = document.getElementById('reward-bar-ratio');
  const progressBar = document.getElementById('reward-bar-progress');
  
  if (!ratioText || !progressBar) return;
  
  const carbon = state.ecoPoints.carbon;
  const nextLevelPoints = 1000;
  const percent = Math.min(100, Math.round((carbon / nextLevelPoints) * 100));
  
  ratioText.textContent = `${carbon.toLocaleString()} / ${nextLevelPoints.toLocaleString()} CP`;
  progressBar.style.width = `${percent}%`;
  
  const remaining = Math.max(0, nextLevelPoints - carbon);
  const descEl = document.querySelector('.reward-desc-mini strong');
  if (descEl) {
    descEl.textContent = `${remaining.toLocaleString()} 포인트`;
  }
}
