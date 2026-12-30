### 檔案路徑：data/seed.js

此檔案用途：匯出內建的已驗證原始題庫、筆記與重點翻卡資料。

```js
export const ORIGINAL_QUESTIONS = [
  {
    id: 'q-cv-1',
    subjectId: 'pharmacology',
    source: '舊版內建題庫 (v1)',
    stem: '下列哪一種降壓藥最容易引起「乾咳」的副作用？',
    options: ['A. Amlodipine', 'B. Enalapril (ACEI)', 'C. Losartan (ARB)', 'D. Metoprolol'],
    answer: 1,
    explanation: 'ACEI（如 Enalapril）會抑制 Bradykinin 的分解，導致呼吸道刺激而產生乾咳；ARB 則無此問題。',
    tags: ['心血管', 'ACEI', '副作用']
  },
  {
    id: 'q-ans-1',
    subjectId: 'pharmacology',
    source: '舊版內建題庫 (v1)',
    stem: '下列何者為非選擇性 β 受體拮抗劑（Non-selective beta-blocker）？',
    options: ['A. Atenolol', 'B. Metoprolol', 'C. Propranolol', 'D. Esmolol'],
    answer: 2,
    explanation: 'Propranolol 為非選擇性 β1/β2 阻斷劑，氣喘患者應避免使用。Atenolol/Metoprolol/Esmolol 為 β1 選擇性。',
    tags: ['自律神經', 'Beta-blocker']
  },
  {
    id: 'q-abx-1',
    subjectId: 'pharmacology',
    source: '舊版內建題庫 (v1)',
    stem: 'Vancomycin 的主要抗菌作用機轉為何？',
    options: ['A. 抑制 30S 核糖體', 'B. 抑制 DNA gyrase', 'C. 結合 D-Ala-D-Ala 抑制細胞壁合成', 'D. 抑制葉酸合成'],
    answer: 2,
    explanation: 'Vancomycin 與肽聚醣前驅物 D-Ala-D-Ala 結合，阻止細胞壁聚合，對 MRSA 有效。',
    tags: ['抗生素', '細胞壁']
  },
  {
    id: 'q-spec-1',
    subjectId: 'pharmaceutical-analysis',
    source: '舊版內建題庫 (v1)',
    stem: '在紅外線光譜（IR）中，羰基（C=O）的典型吸收波數大約落在哪個範圍？',
    options: ['A. 3200–3600 cm⁻¹', 'B. 2100–2260 cm⁻¹', 'C. 1650–1780 cm⁻¹', 'D. 600–800 cm⁻¹'],
    answer: 2,
    explanation: 'C=O 雙鍵伸縮振動吸收峰非常強烈，通常出現在 1650–1780 cm⁻¹。',
    tags: ['藥分', 'IR光譜']
  },
  {
    id: 'q-pk-1',
    subjectId: 'biopharmaceutics',
    source: '舊版內建題庫 (v1)',
    stem: '在一次室靜脈注射模式中，若藥物遵循一級排除動力學，其半衰期（t₁/₂）公式為何？',
    options: ['A. 0.693 / k', 'B. k / 0.693', 'C. Vd × k', 'D. CL / Vd'],
    answer: 0,
    explanation: '一級動力學半衰期與初始濃度無關，t₁/₂ = ln(2)/k ≈ 0.693/k。',
    tags: ['藥動學', '半衰期']
  },
  {
    id: 'q-law-1',
    subjectId: 'legacy-law',
    source: '舊版封存 (p4 藥事行政與法規)',
    stem: '依《藥事法》規定，處方藥未經醫師處方，藥局是否得擅自調劑供應？',
    options: ['A. 得視情況供應', 'B. 不得擅自調劑供應', 'C. 僅限週末供應', 'D. 經藥師簽名即可'],
    answer: 1,
    explanation: '依藥事法規定，處方藥須經醫師處方，藥師始得調劑供應，擅自販售將處以罰鍰。',
    tags: ['法規', '藥事法', '封存 p4']
  }
];

export const ORIGINAL_NOTES = [
  {
    id: 'n-cv-1',
    subjectId: 'pharmacology',
    source: '舊版內建筆記 (v1)',
    title: 'ACEI vs ARB 比較與口訣',
    tags: ['心血管', '必考'],
    mnemonic: '口訣：「PRIL 咳不停（ACEI），SARTAN 不會咳（ARB）」。',
    content: '• ACEI 抑制 Angiotensin I 轉為 II，同時抑制 Bradykinin 分解 → 乾咳、血管神經性水腫。\n• ARB 直接拮抗 AT1 受體 → 不累積 Bradykinin，乾咳率極低。\n• 兩者皆具腎保護作用，但懷孕禁用（致畸胎），且須注意高血鉀。'
  },
  {
    id: 'n-abx-1',
    subjectId: 'pharmacology',
    source: '舊版內建筆記 (v1)',
    title: '蛋白質合成抑制劑 30S / 50S 速記',
    tags: ['抗生素', '口訣'],
    mnemonic: '口訣：「Buy AT 30, CELL at 50」→ 30S: Aminoglycosides, Tetracyclines。',
    content: '• 30S 亞基：Aminoglycosides（殺菌）、Tetracyclines（抑菌）。\n• 50S 亞基：Chloramphenicol、Erythromycin（Macrolides）、Clindamycin、Linezolid。'
  },
  {
    id: 'n-pk-1',
    subjectId: 'biopharmaceutics',
    source: '舊版內建筆記 (v1)',
    title: '生藥與藥動學常用常數整理',
    tags: ['藥動學', '計算'],
    mnemonic: '口訣：「CL = k × Vd」，半衰期 4~5 次達穩定濃度（Css）。',
    content: '• 1 個 t₁/₂：50% Css\n• 2 個 t₁/₂：75% Css\n• 3.3 個 t₁/₂：90% Css\n• 4.3 個 t₁/₂：95% Css\n• 5 個 t₁/₂：97% Css'
  }
];

export const ORIGINAL_KEYPOINTS = [
  { id: 'kp-1', subjectId: 'pharmacology', source: '舊版重點翻卡 (v1)', front: 'ACEI 為何會乾咳？', back: '因為抑制 Bradykinin 分解，造成呼吸道累積刺激。' },
  { id: 'kp-2', subjectId: 'pharmacology', source: '舊版重點翻卡 (v1)', front: 'Atropine 過量中毒表現？', back: '散瞳、口乾、皮膚潮紅發熱、排尿困難、譫妄（熱如兔子、紅如甜菜、乾如骨頭）。' },
  { id: 'kp-3', subjectId: 'pharmaceutical-analysis', source: '舊版重點翻卡 (v1)', front: 'HPLC 中「逆相層析（RP-HPLC）」的固定相與動相？', back: '固定相為非極性（如 C18），動相為極性（如水/甲醇/乙腈）。' },
  { id: 'kp-4', subjectId: 'biopharmaceutics', source: '舊版重點翻卡 (v1)', front: '一級動力學達到 90% 穩定血中濃度需要幾個半衰期？', back: '約 3.3 個半衰期（3.32 × t₁/₂）。' }
]; 
