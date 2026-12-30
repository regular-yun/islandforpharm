export const PALETTE = {
  deepSea: 0x397F91, oceanTeal: 0x65B8B3, shallowSea: 0xA5DCD2, waterHL: 0xD7F2E9,
  grass: 0x8FCB83, deepGrass: 0x5D9E69, sand: 0xE9D6AA, rock: 0x89969A,
  cloud: 0xF5F8F4, pharmBlue: 0x79A9D6, pharmPurple: 0xA99AD1,
  warnOrange: 0xF2A36F, gold: 0xE9BF65,
  lavender: 0xC9BFE6, techBlue: 0x5E9CD3, silverBlue: 0x9CB8C9,
  coolGray: 0xB8C7CE, olive: 0x7A9A65, warmBrown: 0x8C6239,
  amber: 0xD98B3A, cream: 0xF7E8BD, mint: 0x95D5B2, lakeBlue: 0x5AA9B8,
  softPink: 0xF2B5C4, marble: 0xF0EEE9, terracotta: 0xB85D43, wood: 0xA47551
};

export const CLUSTERS = [
  { id: 'pharma-medchem', name: '藥理與藥化群島', en: 'Pharmacology & Medicinal Chemistry', center: { x: -20, z: -15 }, color: '#5D9E69' },
  { id: 'analysis-natural', name: '藥分與天然藥物群島', en: 'Analysis & Natural Products', center: { x: 20, z: -13 }, color: '#397F91' },
  { id: 'pharmaceutics-pk', name: '藥劑與生物藥劑群島', en: 'Pharmaceutics & Biopharmaceutics', center: { x: -18.5, z: 14.5 }, color: '#7b6aa8' },
  { id: 'adventure-utility', name: '藥學冒險與輔助群島', en: 'Adventure & Utility Archipelago', center: { x: 22, z: 15 }, color: '#c97d49' }
];

export const PLAZA_CONFIG = {
  id: 'plaza', name: '中央航海廣場', englishName: 'Central Navigation Plaza',
  x: 0, z: 0, size: 4.1,
  desc: '整座藥學島的世界導航中心，連結四大群島聚落與海上航線，可檢視總學習進度、每日一題與個人等級。'
};

export const ISLANDS = [
  {
    id: 'pharmacology', name: '藥理學島', englishName: 'Pharmacology Island',
    clusterId: 'pharma-medchem', kind: 'subject', subjectId: 'pharmacology',
    position: { x: -25.2, z: -10.8 }, size: 4.7,
    themeColor: '#5D9E69', topColor: 0x8FCB83, rimColor: 0x5D9E69, icon: '💊',
    desc: '探討藥物作用機轉、人體系統、受體生理與臨床治療。島上有圓頂生理研究中心、旋轉 DNA 雙螺旋、Y 型受體與巨型膠囊地標。'
  },
  {
    id: 'medicinal-chemistry', name: '藥物化學島', englishName: 'Medicinal Chemistry Island',
    clusterId: 'pharma-medchem', kind: 'subject', subjectId: 'medicinal-chemistry',
    position: { x: -14.6, z: -19.2 }, size: 4.4,
    themeColor: '#7b6aa8', topColor: 0xB8B1DC, rimColor: 0x79A9D6, icon: '⚗️',
    desc: '聚焦藥物分子結構、苯環骨架、SAR 與藥物合成。島上有科技藍紫實驗室、水晶尖柱、旋轉苯環與球棍分子模型。'
  },
  {
    id: 'pharmaceutical-analysis', name: '藥物分析島', englishName: 'Pharmaceutical Analysis Island',
    clusterId: 'analysis-natural', kind: 'subject', subjectId: 'pharmaceutical-analysis',
    position: { x: 13.0, z: -19.6 }, size: 4.3,
    themeColor: '#5B8EA8', topColor: 0xB8CFD9, rimColor: 0x79A9D6, icon: '🔬',
    desc: '涵蓋藥物檢驗、光譜層析分析與品質控制。島上有 HPLC 層析塔、分析天平、滴定管與光譜曲線展示板。'
  },
  {
    id: 'pharmacognosy', name: '生藥學島', englishName: 'Pharmacognosy Island',
    clusterId: 'analysis-natural', kind: 'subject', subjectId: 'pharmacognosy',
    position: { x: 25.8, z: -14.8 }, size: 4.5,
    themeColor: '#698B56', topColor: 0x8FCB83, rimColor: 0x7A9A65, icon: '🌿',
    desc: '研究天然藥物、藥用植物基原與活性成分。島上有透明拱形玻璃植物溫室、標本木框板、木質花圃與田野顯微鏡。'
  },
  {
    id: 'tcm', name: '中藥學島', englishName: 'Traditional Chinese Medicine Island',
    clusterId: 'analysis-natural', kind: 'subject', subjectId: 'tcm',
    position: { x: 20.6, z: -4.4 }, size: 4.6,
    themeColor: '#A66D3B', topColor: 0xA8C089, rimColor: 0x8C6239, icon: '🏮',
    desc: '探索中藥材、炮製學與傳統藥房文化。島上有雙層飛簷中式亭台、黃銅把手百子櫃、大石藥缽研杵與竹製曬藥架。'
  },
  {
    id: 'pharmaceutics', name: '藥劑學島', englishName: 'Pharmaceutics Island',
    clusterId: 'pharmaceutics-pk', kind: 'subject', subjectId: 'pharmaceutics',
    position: { x: -24.0, z: 10.6 }, size: 4.6,
    themeColor: '#56A38C', topColor: 0xC8E6C9, rimColor: 0xE9D6AA, icon: '🏭',
    desc: '專攻藥物製劑技術、劑型設計與藥品製造。島上有奶油黃製藥工廠、動態壓錠機、軟膏管與分層乳劑玻璃罐。'
  },
  {
    id: 'biopharmaceutics', name: '生物藥劑學島', englishName: 'Biopharmaceutics Island',
    clusterId: 'pharmaceutics-pk', kind: 'subject', subjectId: 'biopharmaceutics',
    position: { x: -13.2, z: 18.8 }, size: 4.5,
    themeColor: '#4A96A8', topColor: 0x9AD1CC, rimColor: 0xA99AD1, icon: '📈',
    desc: '解析 ADME 吸收分布代謝排泄與藥物動力學。島上有盤繞消化道模型、血管循環拱門、3D Cp-t 曲線立體碑與細胞膜。'
  },
  {
    id: 'mistake-review', name: '錯題複習島', englishName: 'Mistake Review Island',
    clusterId: 'adventure-utility', kind: 'utility', utilityId: 'mistake-review',
    position: { x: 11.4, z: 10.2 }, size: 3.25,
    themeColor: '#d96b43', topColor: 0xF5D0B5, rimColor: 0xF2A36F, icon: '📝',
    desc: '自動收錄作答錯誤題目，支援依科目篩選、檢視重複錯誤次數、重新作答與標記已掌握。'
  },
  {
    id: 'mock-exam', name: '模擬考試島', englishName: 'Mock Exam Island',
    clusterId: 'adventure-utility', kind: 'utility', utilityId: 'mock-exam',
    position: { x: 21.4, z: 8.6 }, size: 3.5,
    themeColor: '#c99738', topColor: 0xF3E2B3, rimColor: 0xE9BF65, icon: '⏱️',
    unlockReq: { type: 'answered', count: 3, label: '累計作答達 3 題解鎖' },
    desc: '提供自訂考試範圍（含封存 legacy-law）、設定題數、倒數計時、自動計分與歷次模考紀錄。'
  },
  {
    id: 'encyclopedia', name: '藥學知識百科島', englishName: 'Pharmacy Encyclopedia Island',
    clusterId: 'adventure-utility', kind: 'utility', utilityId: 'encyclopedia',
    position: { x: 31.6, z: 10.6 }, size: 3.6,
    themeColor: '#4E7FA8', topColor: 0xC6DDF0, rimColor: 0x79A9D6, icon: '📚',
    desc: '集中查詢藥學名詞、既有結構化筆記、重點翻卡與封存藥事法規資料，並標示資料來源與支援新增條目。'
  },
  {
    id: 'analytics', name: '學習統計島', englishName: 'Learning Analytics Island',
    clusterId: 'adventure-utility', kind: 'utility', utilityId: 'analytics',
    position: { x: 12.2, z: 20.6 }, size: 3.3,
    themeColor: '#397F91', topColor: 0xB8DCE3, rimColor: 0x397F91, icon: '📊',
    desc: '100% 讀取真實使用者紀錄，呈現各科長條圖、近 7 天作答趨勢、28 天熱力圖與弱點科目分析。'
  },
  {
    id: 'achievement', name: '學習成就島', englishName: 'Achievement Island',
    clusterId: 'adventure-utility', kind: 'utility', utilityId: 'achievement',
    position: { x: 23.4, z: 20.6 }, size: 3.4,
    themeColor: '#c99738', topColor: 0xF7E8BD, rimColor: 0xE9BF65, icon: '🏆',
    unlockReq: { type: 'answered', count: 1, label: '完成第 1 題作答解鎖' },
    desc: '榮譽殿堂展示真實達成的學習里程碑、連續天數與特殊徽章。'
  },
  {
    id: 'relaxation', name: '休息放鬆島', englishName: 'Relaxation Island',
    clusterId: 'adventure-utility', kind: 'utility', utilityId: 'relaxation',
    position: { x: 32.8, z: 21.6 }, size: 3.3,
    themeColor: '#6BA368', topColor: 0xAED9A7, rimColor: 0x8FCB83, icon: '🍵',
    desc: '提供番茄鐘專注計時、4-4-6 呼吸放鬆圓球與合成海浪白噪音，不影響主要答題進度。'
  }
];

export const BRIDGES = [
  ['pharmacology', 'medicinal-chemistry'],
  ['pharmaceutical-analysis', 'pharmacognosy'],
  ['pharmacognosy', 'tcm'],
  ['pharmaceutical-analysis', 'tcm'],
  ['pharmaceutics', 'biopharmaceutics'],
  ['mistake-review', 'mock-exam'],
  ['mock-exam', 'encyclopedia'],
  ['mistake-review', 'analytics'],
  ['analytics', 'achievement'],
  ['achievement', 'relaxation'],
  ['mock-exam', 'achievement']
];

export const SUBJECT_LABELS = {
  'pharmacology': '藥理學',
  'medicinal-chemistry': '藥物化學',
  'pharmaceutical-analysis': '藥物分析',
  'pharmacognosy': '生藥學',
  'tcm': '中藥學',
  'pharmaceutics': '藥劑學',
  'biopharmaceutics': '生物藥劑學',
  'legacy-law': '藥事法規（舊版封存 p4）'
};
