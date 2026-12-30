import { CLUSTERS, PLAZA_CONFIG, ISLANDS, SUBJECT_LABELS } from '../data/world.js';
import { ORIGINAL_QUESTIONS, ORIGINAL_NOTES, ORIGINAL_KEYPOINTS } from '../data/seed.js';
import { World3D } from '../world/engine.js';

const DB_KEY_V1 = 'pharmacy_island_3d_db_v1';
const DB_KEY_V2 = 'pharmacy_archipelago_db_v2';
const RECEPTOR_NOTES_KEY = 'pharm_receptor_boat_notes_v1';
const LIBRARY_VAULT_URL = 'https://drive.google.com/drive/folders/15Q5e21vBvY5PXb6f2FgerIgzdDvHVvJC?usp=drive_link';

const RECEPTOR_TOPICS = [
  {
    id: 't01', badge: 'α', num: '01',
    title: 'α受體：中樞α₂致效劑與α阻斷劑',
    category: '腎上腺素受體',
    drugs: 'Clonidine · Prazosin · Labetalol / Carvedilol',
    keyNotes: [
      'Clonidine：活化中樞 α₂ 受體 → 交感輸出↓ → 降血壓（Reserpine 為儲存耗竭、Phenoxybenzamine 為 α 阻斷劑，勿混淆）。',
      'Prazosin：選擇性 α₁ 阻斷劑；可用於嗜鉻細胞瘤；可能引起反射性心搏過速。',
      'Labetalol、Carvedilol：同時阻斷 α 與 β 受體（Metoprolol、Atenolol 為 β₁ 選擇性，Propranolol 為非選擇性 β）。'
    ]
  },
  {
    id: 't02', badge: 'β', num: '02',
    title: 'β受體阻斷劑 (β-blockers)',
    category: '腎上腺素受體',
    drugs: 'Propranolol · Atenolol · Metoprolol · Sotalol',
    keyNotes: [
      'β₁ 阻斷：心跳↓、收縮力↓、耗氧↓、腎素分泌↓ → 降壓、抗心絞痛、抗心律不整（第 II 類）。',
      'β₂ 阻斷（Propranolol 為非選擇性）：支氣管收縮 → 氣喘、COPD 禁用。',
      'Propranolol：可通過血腦障壁；治療甲亢之震顫與心悸；預防心肌梗塞後突發心律不整；抑制 renin 分泌。',
      'Atenolol 減慢心搏，不會造成反射性心搏過速；與硝酸鹽併用可抵銷其反射性心搏過速。',
      'Sotalol：第 III 類（鉀通道阻斷）兼具 β 阻斷作用。'
    ]
  },
  {
    id: 't03', badge: 'RAAS', num: '03',
    title: 'ACE 抑制劑、ARB 與 Renin 抑制劑',
    category: '腎素-血管收縮素系統',
    drugs: 'Captopril · Enalapril · Losartan · Aliskiren',
    keyNotes: [
      'ACEI (-pril)：AgI → AgII↓、抑制 Kininase II → bradykinin↑；醛固酮分泌↓、減少前後負荷。',
      '副作用：乾咳、血管性水腫、高血鉀、腎功能傷害、低血壓；孕婦禁用。',
      '糖尿病合併高血壓首選 ACEI（腎保護、降低心血管死亡率）；也用於心衰竭。',
      'ARB (-sartan)：Losartan 為 AT₁ 受體競爭性拮抗劑，副作用比 ACEI 輕（無乾咳）。',
      'Aliskiren：直接抑制腎素 (renin)，減少 AgI 形成。'
    ]
  },
  {
    id: 't04', badge: 'CCB', num: '04',
    title: '鈣離子通道阻斷劑 (CCB)',
    category: '鈣離子通道',
    drugs: 'Verapamil · Diltiazem · Nifedipine · Nimodipine',
    keyNotes: [
      'Verapamil、Diltiazem：作用於心臟 L-type 通道，用於抗心律不整（第 IV 類）。',
      'Nifedipine、Amlodipine (dihydropyridines)：以血管擴張降壓。',
      'Nimodipine：腦血管選擇性高 → 蜘蛛膜下腔出血。',
      'Phenobarbital 誘導肝酶 → 加速 Verapamil 代謝、藥效降低。'
    ]
  },
  {
    id: 't05', badge: 'Na/K', num: '05',
    title: '抗心律不整藥物：Na⁺/K⁺ 通道阻斷劑',
    category: '鈉、鉀離子通道',
    drugs: 'Quinidine · Procainamide · Phenytoin · Flecainide · Amiodarone',
    keyNotes: [
      '第 I 類（Na⁺ 通道）：IA Quinidine、Procainamide；IB Lidocaine、Phenytoin、Mexiletine；IC Flecainide。',
      '第 III 類（K⁺ 通道）：Amiodarone、Sotalol、Bretylium、Dofetilide。',
      'Quinidine：金雞納中毒（耳鳴、視力模糊、頭痛、昏眩）。',
      'Procainamide：長期使用 → 類紅斑性狼瘡 (SLE)。',
      'Amiodarone：含碘 → 甲狀腺功能異常；角膜沉積、皮膚色素沉積；便祕；用於室性心搏過速合併左心室受損。',
      'Phenytoin：毛地黃引起的心室心律不整。'
    ]
  },
  {
    id: 't06', badge: 'A₁', num: '06',
    title: 'Adenosine (A₁受體) 與上心室心搏過速',
    category: '腺苷 Adenosine 受體',
    drugs: 'Adenosine（內生性物質，靜脈快速注射）',
    keyNotes: [
      'Adenosine：內生性物質，靜脈注射用於急性上心室心搏過速 (PSVT) 首選。',
      '活化 A₁ 受體 → 活化 K⁺ 通道（過極化）、抑制 Ca²⁺ 流入 → 抑制竇房結自主性與房室結傳導。',
      'Diltiazem 阻斷 Ca²⁺ 通道，對心房心律不整較佳；Amiodarone 為室性心搏過速首選。'
    ]
  },
  {
    id: 't07', badge: 'HF', num: '07',
    title: '強心藥與心臟衰竭治療',
    category: 'Na⁺/K⁺ ATPase、PDE₃',
    drugs: 'Digoxin · Milrinone · ACEI · β-blocker',
    keyNotes: [
      '毛地黃 (Digoxin)：抑制心肌細胞膜 Na⁺-K⁺ ATPase → 增加收縮力；治療劑量範圍狹窄；中毒可用 Lidocaine/Phenytoin。',
      'Milrinone：選擇性 PDE₃ 抑制劑 → cAMP↑ → Ca²⁺↑ → 增加收縮力 + 擴張血管；急性心衰竭；長期使用可引發心律不整。',
      '慢性心衰竭：ACEI 為重症與長期極佳藥物；利尿劑降前負荷；β 阻斷劑輔助。'
    ]
  },
  {
    id: 't08', badge: 'NO', num: '08',
    title: '抗心絞痛：硝酸鹽類 (Nitroglycerin)',
    category: '一氧化氮 / 硝酸鹽',
    drugs: 'Nitroglycerin 有機硝酸鹽',
    keyNotes: [
      'Nitroglycerin：主要用於緩解心絞痛。',
      '舌下含服或貼片：高脂溶性，經黏膜吸收，避開肝臟首渡效應。',
      '高劑量 → 周邊阻力↓ → 反射性心搏過速 → 常與 β 阻斷劑合併使用。'
    ]
  },
  {
    id: 't09', badge: 'Other', num: '09',
    title: '其他降血壓藥：血管擴張劑與高血壓危象',
    category: '血管擴張與降壓危象',
    drugs: 'Nitroprusside · Minoxidil · Hydralazine · Diazoxide',
    keyNotes: [
      'Sodium nitroprusside：高血壓危象，作用最短、半衰期很短；過量水解為 cyanide → 中毒；須避光。',
      'Minoxidil：降壓 + 局部促進毛髮生長；長期服用副作用多毛症。',
      'Diazoxide 注射可治療高血壓危象。'
    ]
  },
  {
    id: 't10', badge: 'Plt', num: '10',
    title: '抗血小板藥物',
    category: '抗血小板',
    drugs: 'Aspirin · Clopidogrel / Ticlopidine · Dipyridamole',
    keyNotes: [
      'Aspirin：不可逆乙醯化 COX-1 → 抑制 thromboxane A2 合成（低劑量 80~120 mg/日）。',
      'Clopidogrel、Ticlopidine：阻斷血小板 ADP 受體。',
      'Dipyridamole：抑制磷酸雙酯酶 (PDE)。',
      'Dicumarol 為抗凝血劑，不是血小板凝集抑制劑。'
    ]
  },
  {
    id: 't11', badge: 'Coag', num: '11',
    title: '抗凝血、促凝血與溶栓藥物',
    category: '凝血因子',
    drugs: 'Warfarin · Heparin · Argatroban · Alteplase · ε-aminocaproic acid',
    keyNotes: [
      'Warfarin / Dicumarol：阻斷 Vit. K 還原 → 抑制凝血因子 II、VII、IX、X；口服，起效慢（2~4 天）；中毒以 Vitamin K 解毒。',
      'Heparin：增強 antithrombin III 活性（注射）。',
      'Argatroban：合成 L-arginine 衍生物；連續靜脈滴注，監測 aPTT。',
      'ε-aminocaproic acid：抑制胞漿素原活化 → 凝血劑（止血）。',
      'Alteplase：重組醣蛋白，活化已與血栓結合的 plasminogen → 溶解纖維蛋白。'
    ]
  },
  {
    id: 't12', badge: 'Lipid', num: '12',
    title: '降血脂藥物',
    category: 'HMG-CoA、LPL 等',
    drugs: 'Statins · Niacin · Fibrates · 膽酸結合劑 · Ezetimibe',
    keyNotes: [
      'Statins：競爭性抑制 HMG-CoA 還原酶 → 主要降 LDL-C。',
      'Niacin：降 TG 與膽固醇，提升 HDL 效果最強。',
      'Fibrates (Gemfibrozil、Fenofibrate)：增加 lipoprotein lipase → 降 VLDL/TG。',
      '膽酸結合劑 (Colestipol、Cholestyramine)：減少脂溶性維生素 A、D、E、K 吸收。',
      'Ezetimibe：抑制小腸膽固醇吸收，降 LDL-C 但不增加 HDL。'
    ]
  },
  {
    id: 't13', badge: 'EPO', num: '13',
    title: '貧血治療藥物：EPO 與 Darbepoetin',
    category: '紅血球生成素',
    drugs: 'Erythropoietin · Darbepoetin',
    keyNotes: [
      'EPO：缺氧時腎臟分泌；可用於尿毒症或化學治療之再生不良性貧血；SC 或 IV，口服無效。',
      'Darbepoetin：DNA 重組蛋白質，半衰期較 EPO 長、起效較慢；副作用包括高血壓。'
    ]
  },
  {
    id: 't14', badge: '5HT', num: '14',
    title: '體重控制藥物：Lorcaserin',
    category: '5-HT₂C 受體',
    drugs: 'Lorcaserin',
    keyNotes: [
      'Lorcaserin：5-HT₂C 受體活化劑，作用於下視丘飽食中樞 → 抑制食慾。',
      '不是 serotonin reuptake 抑制劑；主要由肝臟代謝，代謝物經尿液排除。'
    ]
  }
];

const RECEPTOR_QUESTIONS = [
  { id: 'q1', topicId: 't01', origNum: 1, year: '101專高一', stem: 'Clonidine降血壓的作用是經由活化中樞神經何種腎上腺素受體？', options: { A: 'α₁', B: 'α₂', C: 'β₁', D: 'β₂' }, answer: ['B'], explanation: 'Clonidine的降壓是經由活化中樞α₂受體而來。' },
  { id: 'q4', topicId: 't01', origNum: 4, year: '101專普一', stem: '下列何者為中樞性之α₂受體致效劑，可用於降血壓？', options: { A: 'clonidine', B: 'reserpine', C: 'propranolol', D: 'phenoxybenzamine' }, answer: ['A'], explanation: '(A) Clonidine為中樞性α₂受體的致效劑，具有降壓效果；(B)抑制腎上腺素吸收；(C)β阻斷劑；(D)α阻斷劑。' },
  { id: 'q38', topicId: 't01', origNum: 38, year: '105專高二', stem: '下列何種降血壓藥物的藥理作用機轉，與活化中樞神經α₂受體進而減少交感神經活性有關？', options: { A: 'Clonidine', B: 'Prazosin', C: 'Propranolol', D: 'Nifedipine' }, answer: ['A'], explanation: '(B) Prazosin屬α₁受體阻斷劑；(C) Propranolol為非選擇性β阻斷劑；(D) Nifedipine為鈣離子阻斷劑。' },
  { id: 'q43', topicId: 't01', origNum: 43, year: '106專高二補', stem: '下列何種降血壓藥物可同時阻斷α及β腎上腺素受體？', options: { A: 'Metoprolol', B: 'Atenolol', C: 'Propranolol', D: 'Labetalol' }, answer: ['D'], explanation: 'Labetalol是屬於拮抗α與β受體之非選擇性受體拮抗劑，Carvedilol也被歸類於其中。' },

  { id: 'q24', topicId: 't02', origNum: 24, year: '102專高二', stem: '高血壓患者服用某降血壓藥後，隨即引起氣喘(asthma)發作，請問該降血壓藥最可能為下列何者？', options: { A: 'β腎上腺素受體阻斷劑(β-blockers)', B: '血管張力素受體阻斷劑(angiotensin receptor blockers)', C: '鈣離子通道阻斷劑(calcium channel blockers)', D: '鉀離子通道阻斷劑(potassium channel blockers)' }, answer: ['A'], explanation: 'β腎上腺素受體阻斷劑，會抑制β₁與β₂，當β₂被抑制後，會引發氣喘(asthma)。' },
  { id: 'q32', topicId: 't02', origNum: 32, year: '104專高二', stem: '下列何者是propranolol的禁忌症？', options: { A: '偏頭痛', B: '高血壓', C: '慢性阻塞性肺病', D: '甲狀腺功能亢進' }, answer: ['C'], explanation: 'Propranolol為非專一性的β-抑制劑，同時抑制β₁、β₂，故長期使用會拮抗支氣管平滑肌的β₂受體，而使支氣管收縮，故慢性阻塞性肺病及氣喘患者禁用。' },
  { id: 'q37', topicId: 't02', origNum: 37, year: '105專高二', stem: '患有氣喘的患者不適用下列何種降血壓藥物？', options: { A: 'Methyldopa', B: 'Prazosin', C: 'Nifedipine', D: 'Propranolol' }, answer: ['D'], explanation: 'Propranolol為非選擇性β阻斷劑，若β₂被阻斷會使支氣管收縮，不適用於氣喘病患。' },
  { id: 'q62', topicId: 't02', origNum: 62, year: '110專高二', stem: 'Propranolol治療甲狀腺亢奮引起之震顫及心悸，但病人有下列何種疾病時，不宜使用？', options: { A: '高血壓', B: '心搏過速', C: '氣喘', D: '偏頭痛' }, answer: ['C'], explanation: 'Propranolol會阻斷交感神經β₂受體，使支氣管收縮，誘發氣喘發作。' },
  { id: 'q72', topicId: 't02', origNum: 72, year: '112專高三', stem: '下列有關Propranolol特性和作用之敘述，何者錯誤？', options: { A: '可通過血腦障壁(blood-brain barrier)', B: '治療急性甲狀腺功能亢進(acute hyperthyroidism)', C: '可引起血糖上升', D: '抑制腎素(renin)分泌' }, answer: ['C'], explanation: 'Propranolol會拮抗β₂受體，抑制升糖素及減少肝醣分解，使血糖降低。' },
  { id: 'q53', topicId: 't02', origNum: 53, year: '109專高一', stem: '有關抗高血壓藥物的敘述，下列何者錯誤？', options: { A: 'Prazosin可用於嗜鉻性細胞瘤引起的高血壓', B: '氣喘病人可以使用propranolol來治療高血壓', C: '長期服用minoxidil的副作用為多毛症', D: '注射diazoxide可以用來治療高血壓危象' }, answer: ['B'], explanation: 'Propranolol會拮抗β₂受體，造成支氣管收縮，氣喘病人禁用。' },
  { id: 'q55', topicId: 't02', origNum: 55, year: '109專高一', stem: 'Beta腎上腺素受體拮抗劑用於治療心絞痛的藥理作用，不包括下列何者？', options: { A: '降低心肌收縮力及心跳速率，而減少心肌氧氣需求量', B: '不適合用於變異性心絞痛(variant angina)，可能加重該症狀', C: '延長舒張灌流時間，增加心內膜下缺血區之供氧', D: '縮短心臟射血時間，減少心肌耗氧' }, answer: ['D'], explanation: 'Beta腎上腺素受體拮抗劑可減弱心收縮力、減慢心跳、心輸出量減少，以減少心肌耗氧。(D)縮短心臟射血時間，會增加心肌耗氧量。' },
  { id: 'q67', topicId: 't02', origNum: 67, year: '111專高一', stem: '下列抗高血壓治療藥物，何者不會產生心搏過速之副作用？', options: { A: 'Amlodipine', B: 'Atenolol', C: 'Prazosin', D: 'Hydralazine' }, answer: ['B'], explanation: 'Atenolol為β₁受體拮抗劑，會減低心搏速率。' },
  { id: 'q69', topicId: 't02', origNum: 69, year: '112專高一', stem: '有機硝酸鹽用於治療及預防穩定型心絞痛，劑量大時會導致周邊阻力減少，引發反射性心跳加快，因此常與下列哪類藥物合併使用來避免心絞痛惡化？', options: { A: 'Alpha腎上腺素受體拮抗劑', B: '鈣離子通道阻斷劑', C: '鈉離子通道阻斷劑', D: 'Beta腎上腺素受體拮抗劑' }, answer: ['D'], explanation: 'Beta腎上腺素受體拮抗劑作用之機轉在於減少交感神經對心肌之興奮，因而降低心肌收縮力及心跳速率，減少心臟工作負荷。' },
  { id: 'q23', topicId: 't02', origNum: 23, year: '102專高二', stem: '預防心肌梗塞後所產生的突發性心律不整，下列何種藥物最適宜？', options: { A: 'amiodarone', B: 'propranolol', C: 'dofetilide', D: 'verapamil' }, answer: ['B'], explanation: 'Propranolol可預防心肌梗塞後突發的心律不整。' },
  { id: 'q41', topicId: 't02', origNum: 41, year: '106專高二', stem: '下列抗心律不整藥物，何者可以降低動作電位第四期的去極化，而減少竇房結的自主性？', options: { A: 'quinidine', B: 'sotalol', C: 'amiodarone', D: 'propranolol' }, answer: ['D'], explanation: 'Propranolol可抑制第4相之去極化作用，又具有細胞膜穩定作用，因此可抑制心肌細胞之自主性，尤其是抑制竇房結的自主性。' },
  { id: 'q44', topicId: 't02', origNum: 44, year: '107專高一', stem: '下列何者屬於Class III抗心律不整藥物兼具有β-blocker作用？', options: { A: 'Metoprolol', B: 'Sotalol', C: 'Verapamil', D: 'Digoxin' }, answer: ['B'], explanation: '【補充解析】Sotalol為第III類（鉀通道阻斷）抗心律不整藥物，同時具有β阻斷作用；Metoprolol為第II類，Verapamil為第IV類。' },
  { id: 'q48', topicId: 't02', origNum: 48, year: '108專高一', stem: 'beta腎上腺素受體拮抗劑用於治療心律不整，主要的藥理機轉為何？', options: { A: '減慢房室傳導速度，抑制心肌細胞之自主興奮性', B: '延長動作電位期間，不影響耗氧', C: '抑制竇房結鈉管道活化，減少放電', D: '活化鉀管道，降低心肌收縮力' }, answer: ['A'], explanation: '【補充解析】β阻斷劑（第II類）阻斷心臟β₁受體，減慢房室傳導速度並降低竇房結與心肌細胞的自主性。' },

  { id: 'q11', topicId: 't03', origNum: 11, year: '101專高二', stem: '血管收縮素轉換酶(ACE)抑制劑可用於治療心臟衰竭，下列何者不是ACE抑制劑之副作用？', options: { A: '腎臟功能不足', B: '持續性乾咳', C: '血管性水腫', D: '低血鉀' }, answer: ['D'], explanation: 'ACE抑制劑的副作用有低血壓、乾咳、腎功能傷害、水腫，並會減少鉀的流失，造成高血鉀。（原書誤植為「高血壓」，已更正為「低血壓」）' },
  { id: 'q15', topicId: 't03', origNum: 15, year: '101專普二', stem: '乾咳是下列何種降血壓藥物常見的副作用？', options: { A: 'captopril', B: 'furosemide', C: 'prazosin', D: 'losartan' }, answer: ['A'], explanation: 'Captopril降血壓藥的副作用為乾咳。' },
  { id: 'q25', topicId: 't03', origNum: 25, year: '103專高一', stem: '乾咳(dry cough)是下列何種降血壓藥物的常見副作用？', options: { A: '利尿劑(diuretics)', B: '腎上腺素α₁受體阻斷劑(α₁-blockers)', C: '鈣離子通道阻斷劑(calcium-channel blockers)', D: '血管張力素轉化酶抑制劑(angiotensin-converting enzyme inhibitors)' }, answer: ['D'], explanation: '血管收縮素轉化酶抑制劑例如：Captopril、Enalapril有乾咳的副作用。' },
  { id: 'q49', topicId: 't03', origNum: 49, year: '108專高一', stem: '血管緊縮素轉換酶抑制劑(ACEI)的降血壓作用機制，包括下列哪一項？', options: { A: '減少angiotensinogen的代謝，降低全身血管阻力', B: '直接抑制AT₁受體，產生血管放鬆作用', C: '抑制angiotensin II及bradykinin代謝', D: '減少aldosterone分泌，導致利尿，降低心臟前負荷' }, answer: ['D'], explanation: 'ACEI抑制ACE酶，使AgI無法轉變成AgII，因而使血管阻力減低。此類藥物血管擴張機轉則是抑制Kininase II，抑制bradykinin（緩動素）的分解而使血管擴張。' },
  { id: 'q52', topicId: 't03', origNum: 52, year: '108專高二', stem: '下列何種降血壓藥物，禁止用於孕婦？', options: { A: 'captopril', B: 'clonidine', C: 'nifedipine', D: 'hydralazine' }, answer: ['A'], explanation: 'Captopril是抑制Kininase II，抑制bradykinin的分解而使血管擴張，bradykinin會使子宮血管收縮，造成胎兒發育遲緩。' },
  { id: 'q54', topicId: 't03', origNum: 54, year: '109專高一', stem: '下列藥物中，何者較適合用於患有糖尿病的高血壓患者？', options: { A: 'Captopril', B: 'Propranolol', C: 'Phentolamine', D: 'Aliskiren' }, answer: ['A'], explanation: 'Captopril為血管收縮素轉換酶抑制劑，可以降低心血管疾病與發生心肌梗塞後的死亡率，此外對腎臟有保護作用，是罹患糖尿病的高血壓患者首選藥物。' },
  { id: 'q58', topicId: 't03', origNum: 58, year: '109專高二', stem: '下列降血壓藥，何者常見的副作用為咳嗽？', options: { A: 'Captopril', B: 'Furosemide', C: 'Prazosin', D: 'Carvedilol' }, answer: ['A'], explanation: '【補充解析】Captopril為ACE抑制劑，抑制bradykinin分解，常見副作用為乾咳。' },
  { id: 'q66', topicId: 't03', origNum: 66, year: '111專高一', stem: '血管緊縮素轉換酶抑制劑用於治療充血性心衰竭病人，其作用機轉為何？', options: { A: '增加血中腎素活性，但不影響心臟纖維化', B: '減少腎素產生，進而減少心臟纖維化', C: '減少周邊血管阻抗，促進利尿來降低心臟後負荷', D: '減少醛固酮(aldosterone)分泌，可降低心臟前負荷' }, answer: ['D'], explanation: '血管緊縮素轉換酶抑制劑抑制ACE酶，使血管收縮素I無法轉變成血管收縮素II，因而減少醛固酮(aldosterone)分泌。' },
  { id: 'q19', topicId: 't03', origNum: 19, year: '102專高一', stem: '下列降血壓藥物何者為血管收縮素(angiotensin II)受體的阻斷劑？', options: { A: 'nifedipine', B: 'aliskiren', C: 'propranolol', D: 'losartan' }, answer: ['D'], explanation: 'Losartan為Angiotensin II受體拮抗劑，拮抗AgII的作用，用於降壓。' },
  { id: 'q27', topicId: 't03', origNum: 27, year: '103專高二', stem: '下列何者是屬於血管收縮素第一型受體之競爭性拮抗劑？', options: { A: 'Captopril', B: 'Dobutamine', C: 'Losartan', D: 'Milrinone' }, answer: ['C'], explanation: 'Losartan是血管收縮素第一型受體(AT₁ receptor)的競爭性拮抗劑，可選擇性的抑制小動脈平滑肌上的AT₁ receptor，阻斷血管收縮素II作用，臨床降壓用途效果佳，且副作用較ACEI輕。' },
  { id: 'q68', topicId: 't03', origNum: 68, year: '111專高二', stem: '下列何者為Losartan降血壓的作用機制？', options: { A: '血管收縮素轉換酶抑制劑(ACE inhibitor)', B: '血管收縮素II受體拮抗劑(angiotensin II receptor antagonist)', C: '血管收縮素I受體拮抗劑(angiotensin I receptor antagonist)', D: 'Beta腎上腺素受體抑制劑' }, answer: ['B'], explanation: '其機轉為拮抗血管收縮素II作用在AT₁受體，達到降血壓效果。' },
  { id: 'q63', topicId: 't03', origNum: 63, year: '110專高二', stem: '抗高血壓藥物Aliskiren的藥理作用為何？', options: { A: '直接抑制血管內皮受體', B: '直接抑制腎素活性', C: '抑制心房利鈉胜肽代謝', D: '抑制血管緊縮素受體' }, answer: ['B'], explanation: 'Aliskiren直接抑制血中腎素(renin)轉化血管收縮素原轉換成血管收縮素I(AgI)的作用，降低血管收縮素I的形成，即可抑制血管收縮素II(AgII)，達到降血壓作用。' },

  { id: 'q8', topicId: 't04', origNum: 8, year: '101專普一', stem: '下列何種鈣離子通道阻斷劑適用在蜘蛛膜下腔出血的患者？', options: { A: 'verapamil', B: 'diltiazem', C: 'nimodipine', D: 'nifedipine' }, answer: ['C'], explanation: '【補充解析】Nimodipine對腦血管選擇性高，可用於蜘蛛膜下腔出血，預防腦血管痙攣。' },
  { id: 'q17', topicId: 't04', origNum: 17, year: '101專普二', stem: '下列抗心律不整藥物，何者是經由阻斷鈣離子通道？', options: { A: 'lidocaine', B: 'quinidine', C: 'verapamil', D: 'phenytoin' }, answer: ['C'], explanation: 'Verapamil屬於鈣離子通道阻斷劑，用於抗心律不整；(A)(B)(D)為鈉離子通道阻斷劑。' },
  { id: 'q22', topicId: 't04', origNum: 22, year: '102專高二', stem: '下列何藥會加強verapamil之代謝，而降低其藥效？', options: { A: 'phenobarbital', B: 'erythromycin', C: 'cimetidine', D: 'ketoconazole' }, answer: ['A'], explanation: 'Phenobarbital刺激肝臟微粒體酶的增生，加速Verapamil的代謝，而使Verapamil降低藥效。' },

  { id: 'q16', topicId: 't05', origNum: 16, year: '101專普二', stem: 'phenytoin是屬於抗心律不整藥物中的哪一類？', options: { A: '第I類', B: '第II類', C: '第III類', D: '第IV類' }, answer: ['A'], explanation: 'Phenytoin屬於抗心律不整藥物的第I類。' },
  { id: 'q3', topicId: 't05', origNum: 3, year: '101專高一', stem: '病患使用下列何種抗心律不整藥物時，較易產生視力模糊、耳鳴、頭痛與昏眩的副作用？', options: { A: 'Amiodarone', B: 'Metoprolol', C: 'Adenosine', D: 'Quinidine' }, answer: ['D'], explanation: '抗心律不整藥物會引發耳鳴、頭暈症狀的藥物為Quinidine，因其為金雞納中毒症狀。' },
  { id: 'q42', topicId: 't05', origNum: 42, year: '106專高二補', stem: '長期使用下列何種抗心律不整藥物後，部分患者會產生類紅斑性狼瘡症狀？', options: { A: 'Tocainide', B: 'Lidocaine', C: 'Mexiletine', D: 'Procainamide' }, answer: ['D'], explanation: 'Procainamide是由局部麻醉劑procaine衍生而來，作用機轉則與Quinidine相同，抑制鈉通道提高電位閾值，治療心室心律不整，若長期使用會引發類似全身性紅斑性狼瘡(SLE)症狀。' },
  { id: 'q45', topicId: 't05', origNum: 45, year: '107專高二', stem: 'Flecainide可用於治療具威脅生命之心室心律不整，但也容易引發致命的心律不整，主要原因為何？', options: { A: '過度抑制鈣離子管道，導致房室傳導阻斷(A-V block)', B: '過度抑制鉀離子管道，導致心室期外收縮', C: '過度抑制鈉離子管道，導致心傳導過慢', D: '過度抑制鈉鈣離子交換，導致心室期外收縮' }, answer: ['C'], explanation: '【補充解析】Flecainide為第IC類鈉離子通道阻斷劑，過度抑制鈉通道會使心臟傳導明顯減慢，反而誘發致命的心律不整。' },
  { id: 'q47', topicId: 't05', origNum: 47, year: '108專高一', stem: '下列何者為治療毛地黃中毒時，引發心室纖維顫動的首選藥物？', options: { A: 'phenytoin', B: 'nitroglycerin', C: 'hydralazine', D: 'nifedipine' }, answer: ['A'], explanation: 'Phenytoin常用來治療癲癇發作，及毛地黃引起的心室纖維顫動。' },
  { id: 'q65', topicId: 't05', origNum: 65, year: '111專高一', stem: '下列藥物和作用機轉之配對，何者錯誤？', options: { A: 'Procainamide：阻斷鉀離子通道', B: 'Bretylium：阻斷鉀離子通道', C: 'Propranolol：阻斷腎上腺素beta受體', D: 'Quinidine：阻斷鈉離子通道' }, answer: ['A'], explanation: 'Procainamide屬於鈉離子通道阻斷劑。' },
  { id: 'q56', topicId: 't05', origNum: 56, year: '109專高二', stem: '下列抗心律不整的藥物，何者會延長動作電位的間期，且甲狀腺機能異常者需小心使用？', options: { A: 'Amiodarone', B: 'Verapamil', C: 'Propranolol', D: 'Quinidine' }, answer: ['A'], explanation: 'Amiodarone因為藥物含有碘離子，故會干擾人體的甲狀腺功能。' },
  { id: 'q57', topicId: 't05', origNum: 57, year: '109專高二', stem: 'Amiodarone為治療心室心搏過速，合併左心室功能受損之首選用藥，下列何者不是長期使用此藥後的副作用？', options: { A: '甲狀腺功能異常', B: '皮膚色素沉積', C: '腹瀉', D: '角膜有黃棕色沉積物' }, answer: ['C'], explanation: 'Amiodarone會造成便祕。' },

  { id: 'q33', topicId: 't06', origNum: 33, year: '104專高二', stem: '下列抗心律不整藥物，何者是急性上心室心律不整之首選藥物？', options: { A: 'Diltiazem', B: 'Adenosine', C: 'Amiodarone', D: 'Quinidine' }, answer: ['B'], explanation: '(A) Diltiazem為Ca²⁺通道阻斷劑，治療心房心律不整比心室心律不整更佳；(C) Amiodarone為第III類抗心律不整藥物，是治心室心搏過速合併左心室受損的最佳藥物；(B) Adenosine可加速K⁺流至細胞外造成過極化現象，並阻斷Ca²⁺流入細胞內，降低竇房結的自主性及抑制房室結的傳導速度，臨床上靜脈注射用於急性上心室心律不整（心搏過速）的首選用藥。' },
  { id: 'q36', topicId: 't06', origNum: 36, year: '105專高二', stem: '下列何者是治療陣發性心室上心搏過速(PSVT)的首選藥物？', options: { A: 'Adenosine', B: 'Lidocaine', C: 'Mexiletine', D: 'Flecainide' }, answer: ['A'], explanation: '【補充解析】Adenosine靜脈快速注射可抑制房室結傳導，為急性上心室心搏過速（含PSVT）的首選用藥。' },
  { id: 'q51', topicId: 't06', origNum: 51, year: '108專高二', stem: '靜脈注射adenosine可治療急性上心室(supraventricular)心律不整，主要作用機制為何？', options: { A: '活化A₁受體，抑制鈣離子通道，同時活化鉀離子通道', B: '抑制A₁受體，活化鉀離子通道，同時活化鈉鉀幫浦', C: '活化A₂受體，活化鈣離子通道，同時活化鉀離子通道', D: '抑制A₂受體，抑制鈣離子通道，同時活化鉀離子通道' }, answer: ['A'], explanation: '【補充解析】Adenosine活化心臟A₁受體，活化鉀通道使細胞過極化，並抑制鈣通道，進而抑制竇房結與房室結。' },
  { id: 'q73', topicId: 't06', origNum: 73, year: '112專高三', stem: '下列抗心律不整藥物中，何者為人體內生性物質，經靜脈方式給與高劑量時，可以有效治療心室上心搏過速(supraventricular tachycardias)？', options: { A: 'dronedarone', B: 'adenosine', C: 'sotalol', D: 'lidocaine' }, answer: ['B'], explanation: '(A)(C)為K⁺阻斷劑類抗心律不整藥物；(D)為鈉離子通道阻斷劑類抗心律不整藥物。' },

  { id: 'q29', topicId: 't07', origNum: 29, year: '103專高二', stem: '有關毛地黃(digitalis)的作用，下列敘述何者錯誤？', options: { A: '增加心肌收縮力，用於治療心臟衰竭', B: '治療劑量範圍狹窄', C: '興奮心肌之Na⁺-K⁺ pump達到強心作用', D: '中毒時可給予lidocaine改善心律不整' }, answer: ['C'], explanation: '毛地黃的作用為抑制心肌細胞膜上的Na⁺-K⁺ ATPase，即鈉—鉀幫浦(Na⁺-K⁺ pump)，故答案(C)興奮心肌之Na⁺-K⁺ pump為錯誤。' },
  { id: 'q35', topicId: 't07', origNum: 35, year: '105專高一', stem: '下列何者為治療鬱血性心臟衰竭(CHF)首選藥物，但有心室纖維顫動之副作用？', options: { A: 'Digoxin', B: 'Dobutamine', C: 'Dopamine', D: 'Quinidine' }, answer: ['A'], explanation: '【補充解析】Digoxin為強心配醣體，可增加心肌收縮力；治療窗狹窄，中毒時可引發心室心律不整（含心室纖維顫動）。' },
  { id: 'q7', topicId: 't07', origNum: 7, year: '101專普一', stem: '下列何種藥物可用來治療急性心衰竭？', options: { A: '磷酸二脂酶(PDE)抑制劑', B: 'β受體拮抗劑', C: 'β₂受體拮抗劑', D: 'β₂受體作用劑' }, answer: ['A'], explanation: '急性心衰竭可用PDE抑制劑，其他拮抗劑用於降壓，β₂作用劑用於治療氣喘。' },
  { id: 'q31', topicId: 't07', origNum: 31, year: '104專高一', stem: '鬱血性心衰竭患者輕微運動時出現呼吸困難，但沒有發現體液容積過量症狀，下列何者是最佳選擇藥物？', options: { A: '毛地黃', B: '利尿劑', C: '乙型腎上腺素受體阻斷劑', D: '血管收縮素轉換酶抑制劑' }, answer: ['D'], explanation: '(A)毛地黃用於鬱血性心衰竭且帶有體液容積過量時的最佳治療劑；(B)利尿劑可減少Na⁺、H₂O滯留，降低心臟的前負荷；(C)乙型腎上腺素受體阻斷劑，輔助治療鬱血性心衰竭患者的代償作用；(D)血管收縮素轉換酶抑制劑，減少周邊血管阻力，除降壓外，也是治療鬱血性心衰竭的重症與長期的極佳藥物。' },
  { id: 'q75', topicId: 't07', origNum: 75, year: '113專高一', stem: 'Milrinone具有強心及擴張血管之功能，長期使用會引發心律不整，此藥物的藥理作用機制為何？', options: { A: '第一型磷酸雙酯酶(phosphodiesterase 1)抑制劑', B: '第二型磷酸雙酯酶(phosphodiesterase 2)抑制劑', C: '第三型磷酸雙酯酶(phosphodiesterase 3)抑制劑', D: '第五型磷酸雙酯酶(phosphodiesterase 5)抑制劑' }, answer: ['C'], explanation: 'Milrinone為選擇性PDE3抑制劑，可以增加cAMP含量，促使鈣離子增加而增加心肌收縮力，治療急性心衰竭。' },

  { id: 'q21', topicId: 't08', origNum: 21, year: '102專高一', stem: '硝化甘油(nitroglycerin)的最主要臨床用途為何？', options: { A: '緩解頭痛', B: '緩解心絞痛', C: '緩解緊張情緒', D: '緩解骨骼肌痙攣' }, answer: ['B'], explanation: '硝酸甘油(Nitroglycerin)主要臨床用途為緩解心絞痛。' },
  { id: 'q61', topicId: 't08', origNum: 61, year: '110專高一', stem: 'Nitroglycerin (NTG)經由舌下或經皮膚(貼劑)給藥的目的為何？', options: { A: '以利併用其他擴增冠狀動脈循環用藥', B: '減少低血壓之副作用', C: '避開肝臟代謝之首渡效應', D: '減少反射性心搏過速之副作用' }, answer: ['C'], explanation: 'NTG為高脂溶性之藥物，容易經由黏膜快速吸收並避開肝臟代謝之首渡效應。' },

  { id: 'q10', topicId: 't09', origNum: 10, year: '101專普一', stem: '下列何種抗高血壓藥物一般用於危急性高血壓(hypertensive emergency)，但易導致cyanide中毒現象？', options: { A: 'Phentolamine', B: 'Clonidine', C: 'Sodium nitroprusside', D: 'Carvedilol' }, answer: ['C'], explanation: 'Sodium nitroprusside用於Hypertension crisis，但易導致cyanide中毒，須避光使用。' },
  { id: 'q40', topicId: 't09', origNum: 40, year: '106專高一', stem: '下列緊急降血壓用藥，何者的藥效作用持續時間最短？', options: { A: 'Nicardipine', B: 'Fenoldopam', C: 'Nitroprusside', D: 'Labetalol' }, answer: ['C'], explanation: 'Nitroprusside靜脈輸注用於嚴重高血壓危象的急救，半衰期很短；注射給藥進入體內後很快被代謝，當過量給藥時，會水解成氰化物(cyanide, CN⁻)，造成中毒現象。' },
  { id: 'q12', topicId: 't09', origNum: 12, year: '101專高二', stem: '下列何種降血壓藥物外用時可促進毛髮生長？', options: { A: 'hydralazine', B: 'clonidine', C: 'lisinopril', D: 'minoxidil' }, answer: ['D'], explanation: 'Minoxidil可降壓及局部生髮。' },

  { id: 'q50', topicId: 't10', origNum: 50, year: '108專高二', stem: '每天服用一次低劑量(80~120mg)的阿斯匹林(aspirin)，可降低動脈血栓發生的機率，此作用是抑制體內何種物質的生合成？', options: { A: 'thromboxane A2', B: 'prostacyclin', C: 'leukotrienes', D: 'angiotensin II' }, answer: ['A'], explanation: 'Aspirin大都分布在血中，使血小板內的COX-1受到乙醯化，產生不可逆抑制作用，因此抑制血小板合成前列腺素(thromboxane A2)的能力。' },
  { id: 'q2', topicId: 't10', origNum: 2, year: '101專高一', stem: 'Clopidogrel透過下列何種機轉來降低血小板活性？', options: { A: '阻斷血小板表面的凝血酶(thrombin)受體', B: '阻斷血小板表面的ADP受體', C: '阻斷血小板表面的IIb/IIIa醣蛋白複合體(GPIIb/IIIa)', D: '阻斷血小板表面的膠原蛋白(collagen)受體' }, answer: ['B'], explanation: 'Clopidogrel可降低血小板活性，是經由抑制血小板表面ADP受體而得。' },
  { id: 'q46', topicId: 't10', origNum: 46, year: '107專高二', stem: '下列抗血小板凝集藥物中，何者之作用機制為抑制磷酸雙酯酶(phosphodiesterase)？', options: { A: 'aspirin', B: 'ticlopidine', C: 'clopidogrel', D: 'dipyridamole' }, answer: ['D'], explanation: '(A)是抑制cyclooxygenase；(B)跟(C)都是抑制血小板的ADP受體。' },
  { id: 'q9', topicId: 't10', origNum: 9, year: '101專普一', stem: '下列何者不是血小板凝集抑制劑？', options: { A: 'Aspirin', B: 'Ticlopidine', C: 'Dicumarol', D: 'Clopidogrel' }, answer: ['C'], explanation: 'Dicumarol干擾凝血因子的活化，雖然最後也是阻斷血小板作用，但不直接抑制凝集。' },

  { id: 'q30', topicId: 't11', origNum: 30, year: '104專高一', stem: '口服抗凝血藥物Warfarin經由影響下列何種維生素的功能進而影響凝血因子II、VII、IX、X的生合成？', options: { A: '維生素A', B: '維生素D', C: '維生素E', D: '維生素K' }, answer: ['D'], explanation: '口服抗凝血藥物warfarin會阻斷Vit. K的還原作用，經由此作用來抑制凝血因子II、VII、IX、X的生合成。' },
  { id: 'q5', topicId: 't11', origNum: 5, year: '101專普一', stem: '下列哪一種藥物起效很慢，需2~4天才達療效？', options: { A: 'heparin', B: 'dicumarol', C: 'anisindione', D: 'ε-aminocaproic acid' }, answer: ['B'], explanation: 'Dicumarol為口服給藥，藥效慢，須2~4天才能達成藥效。' },
  { id: 'q6', topicId: 't11', origNum: 6, year: '101專普一', stem: '下列哪種藥物可治療warfarin中毒？', options: { A: 'Protamine sulfate', B: 'Vitamin K', C: 'ε-aminocaproic acid', D: 'Factor II' }, answer: ['B'], explanation: 'Warfarin中毒須以Vit. K來解毒，因其為Vit. K的拮抗劑。' },
  { id: 'q74', topicId: 't11', origNum: 74, year: '113專高一', stem: '口服抗凝血劑warfarin中毒出血時，應如何救治最好？', options: { A: '給予肌肉注射或靜脈注射維生素K', B: '給予皮下注射或靜脈注射維生素B12', C: '給予口服、皮下注射或靜脈注射methylprednisolone', D: '給予口服、皮下注射或靜脈注射tranexamic acid' }, answer: ['A'], explanation: '【補充解析】Warfarin為維生素K拮抗劑，中毒出血時以維生素K（IM或IV）解毒。' },
  { id: 'q14', topicId: 't11', origNum: 14, year: '101專普二', stem: '下列何種藥物會顯著的提升血液中抗凝血因子III (antithrombin III)的抗凝血活性？', options: { A: 'ticlopidine', B: 'warfarin', C: 'heparin', D: 'aminocaproic acid' }, answer: ['C'], explanation: '(A)抗血小板ADP受體；(B)拮抗Vit. K；(C) Heparin的抗凝血為增強抗凝血酶III的活性；(D)抑制胞漿素原活化，為凝血劑。' },
  { id: 'q39', topicId: 't11', origNum: 39, year: '106專高一', stem: '下列有關新型抗凝血藥物Argatroban的敘述，何者正確？', options: { A: '經由注射方式給藥', B: '主要抑制第十凝血因子', C: '血漿中必須有antithrombin III存在才有抗凝血活性', D: '不經肝臟代謝直接由腎臟排除' }, answer: ['A'], explanation: 'Argatroban為合成的L-arginine衍生物，需要持續靜脈滴注給藥，並監測病人的aPTT。' },
  { id: 'q13', topicId: 't11', origNum: 13, year: '101專普二', stem: '下列哪一種藥物可促進凝血？', options: { A: 'ε-胺己酸(ε-aminocaproic acid)', B: '雙香豆醇(dicumarol)', C: 'warfarin', D: 'anisindione' }, answer: ['A'], explanation: 'ε-aminocaproic acid：為凝血劑，可止血。' },
  { id: 'q60', topicId: 't11', origNum: 60, year: '110專高一', stem: 'Alteplase主要用於治療急性缺血性中風、心肌梗塞、肺栓塞、深部靜脈栓塞，其藥理作用機轉為何？', options: { A: '不可逆結合抑制凝血酶IIa', B: '可逆結合抑制凝血酶Xa', C: '活化已經和血栓結合之胞漿素原(fibrin-bound plasminogen)', D: '活化vitamin K環氧化還原酶(epoxide reductase)' }, answer: ['C'], explanation: 'Alteplase是基因重組工程製造的醣蛋白質，直接活化已和血栓結合之胞漿素原，再溶解纖維蛋白。' },

  { id: 'q20', topicId: 't12', origNum: 20, year: '102專高一', stem: '下列何種藥物之作用主要為降低血漿LDL (low density lipoprotein)的濃度？', options: { A: 'fibrates', B: 'niacin', C: 'cholesterol absorption inhibitors', D: 'statins' }, answer: ['C', 'D'], explanation: '【補充解析】Statins抑制HMG-CoA還原酶，是降低LDL最主要的藥物；膽固醇吸收抑制劑(ezetimibe)亦可降低LDL-C。（原書公布答案為C/D）' },
  { id: 'q70', topicId: 't12', origNum: 70, year: '112專高一', stem: '治療高血脂症時，能同時降低膽固醇及三酸甘油酯的藥物，下列何者最佳？', options: { A: 'Atorvastatin (Lipitor)', B: 'Cholestyramine (Questran)', C: 'Colestipol (Colestid)', D: 'Nicotinic acid (Niacin)' }, answer: ['D'], explanation: 'Nicotinic acid (Niacin)可在肝臟抑制三酸甘油酯的合成，用來降血脂、降膽固醇。' },
  { id: 'q28', topicId: 't12', origNum: 28, year: '103專高二', stem: '下列降血脂藥物中，何者提升血漿HDL (high density lipoprotein)的藥效最強？', options: { A: 'Fluvastatin', B: 'Gemfibrozil', C: 'Niacin', D: 'Ezetimibe' }, answer: ['C'], explanation: '(A) Fluvastatin主要是降低膽固醇與LDL；(B) Gemfibrozil增加周邊組織的lipoprotein lipase，加速清除VLDL；(C) Niacin (Vit. B3)大劑量抑制脂肪分解，減少肝臟三酸甘油酯及VLDL合成，且直接增加HDL的濃度；(D) Ezetimibe抑制食物中膽固醇的吸收，可降低LDL-C但無法增加HDL。' },
  { id: 'q71', topicId: 't12', origNum: 71, year: '112專高二', stem: '下列降血脂藥物中，何者可使脂肪組織血管內之脂蛋白脂解酶(lipoprotein lipase)生成量增加，而使血中三酸甘油脂濃度降低，主要用於治療高三酸甘油脂血症(hypertriglyceridemia)？', options: { A: 'fenofibrate', B: 'ezetimibe', C: 'colestipol', D: 'rosuvastatin' }, answer: ['A'], explanation: '(B) ezetimibe抑制膽固醇在腸胃道的吸收；(C) colestipol在小腸與膽酸結合，加速肝臟膽固醇分解成膽酸；(D) rosuvastatin競爭性抑制HMG-CoA還原酶，抑制膽固醇生合成。' },
  { id: 'q26', topicId: 't12', origNum: 26, year: '103專高一', stem: '下列何種降血脂藥物會阻礙腸胃道吸收脂溶性維生素(A、D、E、K)？', options: { A: 'lovastatin', B: 'colestipol', C: 'niacin', D: 'gemfibrozil' }, answer: ['B'], explanation: '降血脂藥物Colestipol抑制膽酸吸收，導致脂肪性物質，包括脂溶性維生素(A、D、E、K)減少吸收。' },

  { id: 'q18', topicId: 't13', origNum: 18, year: '101專普二', stem: '有關EPO (erythropoietin)的敘述，下列何者正確？', options: { A: '在缺氧時可以刺激腎臟分泌EPO', B: 'EPO使用後患者紅血球會減低', C: 'EPO不可用於化學治療引起之再生不良性貧血', D: 'EPO為口服藥物' }, answer: ['A'], explanation: 'EPO可用於尿毒症或化學治療患者之再生不良性貧血，正確使用方式為SC或IV；不可口服，否則無效。' },
  { id: 'q34', topicId: 't13', origNum: 34, year: '105專高一', stem: '關於貧血治療藥物Darbepoetin的敘述，下列何者錯誤？', options: { A: '是一種化學合成的小分子藥物', B: '投藥後刺激紅血球生成的藥效展現(onset)比紅血球生成素(erythropoietin)來得慢', C: '投藥後在人體中的半衰期(half-life)比紅血球生成素來得長', D: '主要的副作用包括高血壓' }, answer: ['A'], explanation: 'Darbepoetin是經由DNA基因重組技術所產生的一種與紅血球生成素非常相似之刺激紅血球生成的蛋白質。' },

  { id: 'q59', topicId: 't14', origNum: 59, year: '109專高二', stem: 'Lorcaserin是透過刺激下列何種受體去抑制食慾，而達到減重效果？', options: { A: '5-HT1A serotonin receptor', B: '5-HT1D serotonin receptor', C: '5-HT2C serotonin receptor', D: '5-HT4 serotonin receptor' }, answer: ['C'], explanation: 'Lorcaserin會作用在下視丘飽食中樞的5-HT2C serotonin受體，進而抑制食慾和減少飲食攝入。' },
  { id: 'q64', topicId: 't14', origNum: 64, year: '110專高二', stem: '有關體重控制藥物Lorcaserin的敘述，下列何者錯誤？', options: { A: '是serotonin reuptake的抑制劑', B: '可刺激pro-opiomelanocortin神經而活化melanocortin受體', C: '主要由肝臟代謝', D: '代謝物經由尿液排除' }, answer: ['A'], explanation: 'Lorcaserin為5-HT2C serotonin受體的活化劑。' }
];

function loadReceptorNotes() {
  try {
    return JSON.parse(localStorage.getItem(RECEPTOR_NOTES_KEY) || '{}');
  } catch (e) {
    return {};
  }
}

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

export const DB = {
  defaultState() {
    return {
      version: 2,
      migratedFromV1: false,
      profile: { nickname: '藥學島冒險者', targetExamDate: '' },
      settings: { quality: window.innerWidth < 768 ? 'low' : 'standard', sound: true, showLabels: true, previewUnlockAll: false, tod: 0 },
      xp: 0,
      streak: 1,
      lastActiveDate: todayStr(),
      attempts: [],
      mistakes: {},
      subjectStats: {},
      answeredUnique: {},
      activityLog: {},
      favoriteNotes: [],
      customQuestions: [],
      customNotes: [],
      mockHistory: []
    };
  },
  data: null,
  load() {
    this.data = this.defaultState();
    try {
      const rawV2 = localStorage.getItem(DB_KEY_V2);
      if (rawV2) {
        const parsed = JSON.parse(rawV2);
        this.data = Object.assign(this.defaultState(), parsed);
        this.data.profile = Object.assign(this.defaultState().profile, parsed.profile || {});
        this.data.settings = Object.assign(this.defaultState().settings, parsed.settings || {});
      } else {
        const rawV1 = localStorage.getItem(DB_KEY_V1);
        if (rawV1) {
          const v1 = JSON.parse(rawV1);
          this.data.migratedFromV1 = true;
          this.data.xp = Number(v1.xp) || 0;
          this.data.streak = Number(v1.streak) || 1;
          this.data.lastActiveDate = v1.lastActiveDate || todayStr();
          this.data.activityLog = v1.activityLog || {};
          this.data.favoriteNotes = Array.isArray(v1.favoriteNotes) ? v1.favoriteNotes : [];
          if (Array.isArray(v1.wrongIds)) {
            v1.wrongIds.forEach(qid => {
              this.data.mistakes[qid] = { wrongCount: 1, mastered: false, lastWrongTs: Date.now() };
            });
          }
          const legacyMap = { p1: 'pharmacology', p2: 'pharmaceutical-analysis', p3: 'biopharmaceutics', p4: 'legacy-law' };
          if (v1.stats) {
            Object.entries(v1.stats).forEach(([k, val]) => {
              const target = legacyMap[k] || k;
              this.data.subjectStats[target] = { attempted: val.attempted || 0, correct: val.correct || 0 };
            });
          }
          this.save();
        }
      }
    } catch (e) {
      console.warn('localStorage 讀取異常，使用預設狀態:', e);
    }
    this.touchStreak();
  },
  save() {
    try {
      localStorage.setItem(DB_KEY_V2, JSON.stringify(this.data));
    } catch (e) {
      console.warn('localStorage 儲存失敗:', e);
    }
    if (typeof App !== 'undefined' && App._ready) App.refreshHUD();
  },
  touchStreak() {
    const t = todayStr();
    if (this.data.lastActiveDate !== t) {
      const prev = new Date(this.data.lastActiveDate + 'T00:00:00');
      const curr = new Date(t + 'T00:00:00');
      const diffDays = Math.round((curr - prev) / 86400000);
      this.data.streak = diffDays === 1 ? (this.data.streak + 1) : 1;
      this.data.lastActiveDate = t;
      this.save();
    }
  },
  allQuestions() {
    return [...ORIGINAL_QUESTIONS, ...(this.data.customQuestions || [])];
  },
  allNotes() {
    return [...ORIGINAL_NOTES, ...(this.data.customNotes || [])];
  },
  recordAnswer(q, selectedIdx) {
    const isCorrect = selectedIdx === q.answer;
    const ts = Date.now();
    this.data.attempts.push({ questionId: q.id, subjectId: q.subjectId, isCorrect, selectedIdx, ts });
    if (!this.data.subjectStats[q.subjectId]) this.data.subjectStats[q.subjectId] = { attempted: 0, correct: 0 };
    this.data.subjectStats[q.subjectId].attempted += 1;
    if (isCorrect) this.data.subjectStats[q.subjectId].correct += 1;

    if (!this.data.answeredUnique[q.id]) this.data.answeredUnique[q.id] = { correctCount: 0, wrongCount: 0, lastCorrect: false };
    if (isCorrect) {
      this.data.answeredUnique[q.id].correctCount += 1;
      this.data.answeredUnique[q.id].lastCorrect = true;
      this.data.xp += 15;
      if (this.data.mistakes[q.id]) this.data.mistakes[q.id].mastered = true;
    } else {
      this.data.answeredUnique[q.id].wrongCount += 1;
      this.data.answeredUnique[q.id].lastCorrect = false;
      this.data.xp += 5;
      if (!this.data.mistakes[q.id]) {
        this.data.mistakes[q.id] = { wrongCount: 1, mastered: false, lastWrongTs: ts };
      } else {
        this.data.mistakes[q.id].wrongCount += 1;
        this.data.mistakes[q.id].mastered = false;
        this.data.mistakes[q.id].lastWrongTs = ts;
      }
    }
    const day = todayStr();
    this.data.activityLog[day] = (this.data.activityLog[day] || 0) + 1;
    this.save();
    return isCorrect;
  },
  getTotals() {
    let attempted = 0;
    let correct = 0;
    Object.values(this.data.subjectStats).forEach(s => {
      attempted += s.attempted || 0;
      correct += s.correct || 0;
    });
    return { attempted, correct, accuracy: attempted > 0 ? Math.round((correct / attempted) * 100) : null };
  },
  getSubjectProgress(subjectId) {
    const qs = this.allQuestions().filter(q => q.subjectId === subjectId);
    const st = this.data.subjectStats[subjectId] || { attempted: 0, correct: 0 };
    const uniqueDone = qs.filter(q => this.data.answeredUnique[q.id]).length;
    return {
      totalQ: qs.length,
      uniqueDone,
      attempted: st.attempted,
      correct: st.correct,
      accuracy: st.attempted > 0 ? Math.round((st.correct / st.attempted) * 100) : null,
      pct: qs.length > 0 ? Math.round((uniqueDone / qs.length) * 100) : 0
    };
  },
  isIslandUnlocked(island) {
    if (!island.unlockReq) return true;
    if (this.data.settings.previewUnlockAll) return true;
    if (island.unlockReq.type === 'answered') {
      return this.getTotals().attempted >= island.unlockReq.count;
    }
    return true;
  },
  toggleFavNote(id) {
    const i = this.data.favoriteNotes.indexOf(id);
    if (i >= 0) this.data.favoriteNotes.splice(i, 1);
    else this.data.favoriteNotes.push(id);
    this.save();
  },
  getActiveMistakesCount() {
    return Object.values(this.data.mistakes).filter(m => !m.mastered).length;
  },
  getAchievements() {
    const totals = this.getTotals();
    const uniqueQs = Object.keys(this.data.answeredUnique).length;
    const pharmProg = this.getSubjectProgress('pharmacology');
    return [
      { id: 'first-step', icon: '🌱', name: '啟航藥學島', desc: '完成第 1 題作答', unlocked: totals.attempted >= 1 },
      { id: 'three-tries', icon: '🧭', name: '航行見習生', desc: '累計作答達 3 題（解鎖模擬考）', unlocked: totals.attempted >= 3 },
      { id: 'pharm-clear', icon: '💊', name: '藥理先鋒', desc: '藥理學島所有題目皆作答至少 1 次', unlocked: pharmProg.totalQ > 0 && pharmProg.uniqueDone >= pharmProg.totalQ },
      { id: 'mock-done', icon: '⏱️', name: '考場實戰者', desc: '完成至少 1 次模擬考試', unlocked: this.data.mockHistory.length >= 1 },
      { id: 'streak-3', icon: '🔥', name: '三日不間斷', desc: '連續學習達 3 天', unlocked: this.data.streak >= 3 },
      { id: 'note-fav', icon: '⭐', name: '筆記收藏家', desc: '收藏至少 1 篇藥學筆記', unlocked: this.data.favoriteNotes.length >= 1 },
      { id: 'five-unique', icon: '🎓', name: '博學探索者', desc: '作答超過 5 題不同題目', unlocked: uniqueQs >= 5 },
      { id: 'custom-author', icon: '✍️', name: '知識共建者', desc: '新增 1 題個人題目或筆記', unlocked: (this.data.customQuestions.length + this.data.customNotes.length) >= 1 }
    ];
  }
};

export const AudioFX = {
  ctx: null,
  oceanNode: null,
  oceanGain: null,
  ensure() {
    if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (this.ctx.state === 'suspended') this.ctx.resume();
  },
  play(type) {
    if (!DB.data?.settings?.sound) return;
    try {
      this.ensure();
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.connect(g);
      g.connect(this.ctx.destination);
      const now = this.ctx.currentTime;
      if (type === 'click') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        g.gain.setValueAtTime(0.05, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.09);
      } else if (type === 'ok') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(587, now);
        osc.frequency.setValueAtTime(880, now + 0.08);
        g.gain.setValueAtTime(0.07, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.26);
      } else if (type === 'err') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.setValueAtTime(175, now + 0.09);
        g.gain.setValueAtTime(0.04, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.start(now);
        osc.stop(now + 0.24);
      }
    } catch (e) {}
  },
  toggleOcean(on) {
    try {
      if (!on) {
        if (this.oceanNode) {
          try { this.oceanNode.stop(); } catch (e) {}
          this.oceanNode = null;
        }
        return false;
      }
      this.ensure();
      const len = this.ctx.sampleRate * 4;
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (last + 0.02 * white) / 1.02;
        last = data[i];
        data[i] *= 2.8;
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      const g = this.ctx.createGain();
      g.gain.value = 0.09;
      src.connect(filter);
      filter.connect(g);
      g.connect(this.ctx.destination);
      src.start();
      this.oceanNode = src;
      this.oceanGain = g;
      return true;
    } catch (e) {
      return false;
    }
  }
};

export const App = {
  _ready: false,
  _encKeyword: '',
  _encSubj: 'all',
  _openNotes: new Set(),
  _electiveData: null,
  _electiveCourse: 'all',
  _receptorActive: 't01',
  _receptorNotesOpen: true,
  _receptorAns: {},
  _receptorNotes: loadReceptorNotes(),
  quizState: null,
  mockSession: null,
  mockTimer: null,
  pomoTimer: null,
  pomoSec: 1500,
  breathTimer: null,

  init() {
    DB.load();
    World3D.init({ DB, App: this, AudioFX, escapeHtml });
    this._ready = true;
    this.refreshHUD();
    if (DB.data.migratedFromV1) {
      this.toast('已無損遷移舊版學習資料至 v2 資料庫（原 v1 資料保留）');
    }
    setTimeout(() => {
      const ld = document.getElementById('loading-screen');
      if (ld) {
        ld.style.opacity = '0';
        setTimeout(() => ld.remove(), 450);
      }
    }, 420);
  },

  toast(msg) {
    const box = document.getElementById('toast-box');
    const el = document.createElement('div');
    el.className = 'toast-enter glass-dark rounded-2xl px-4 py-2 text-xs font-bold shadow-lg';
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      setTimeout(() => el.remove(), 300);
    }, 2800);
  },

  confirm(title, msg, onOk) {
    const ov = document.getElementById('confirm-overlay');
    document.getElementById('confirm-title').textContent = title;
    document.getElementById('confirm-msg').textContent = msg;
    ov.classList.remove('hidden');
    ov.classList.add('flex');
    const close = () => {
      ov.classList.add('hidden');
      ov.classList.remove('flex');
    };
    document.getElementById('confirm-cancel').onclick = close;
    document.getElementById('confirm-ok').onclick = () => {
      close();
      onOk();
    };
  },

  refreshHUD() {
    const totals = DB.getTotals();
    const lv = Math.floor(DB.data.xp / 60) + 1;
    const lvName = lv >= 5 ? '藥學領航員' : lv >= 3 ? '進階探索者' : '見習藥學生';
    document.getElementById('hud-level').textContent = `Lv.${lv} ${lvName}`;
    document.getElementById('hud-streak').textContent = DB.data.streak;
    document.getElementById('hud-acc').textContent = totals.attempted > 0 ? `${totals.attempted} 題 / ${totals.accuracy}%` : '0 題 / 尚未開始';
    document.getElementById('hud-nickname').textContent = DB.data.profile.nickname || '設定';
    document.getElementById('btn-sound').textContent = DB.data.settings.sound ? '🔊' : '🔇';
    document.getElementById('btn-labels').style.opacity = DB.data.settings.showLabels ? '1' : '0.5';

    const cdWrap = document.getElementById('hud-countdown-wrap');
    if (DB.data.profile.targetExamDate) {
      const diff = Math.ceil((new Date(DB.data.profile.targetExamDate + 'T00:00:00') - new Date(todayStr() + 'T00:00:00')) / 86400000);
      document.getElementById('hud-countdown').textContent = diff >= 0 ? `${diff} 天` : '已過期';
      cdWrap.classList.remove('hidden');
    } else {
      cdWrap.classList.add('hidden');
    }

    const allQ = DB.allQuestions().length;
    const uniq = Object.keys(DB.data.answeredUnique).length;
    const pct = allQ > 0 ? Math.min(100, Math.round((uniq / allQ) * 100)) : 0;
    document.getElementById('footer-progress-bar').style.width = `${pct}%`;
    document.getElementById('footer-progress-txt').textContent = `${pct}%`;
    document.getElementById('footer-mission').textContent = totals.attempted === 0
      ? '🎯 任務：點擊藥理學島開始第 1 題作答'
      : totals.attempted < 3
        ? `🎯 任務：再答 ${3 - totals.attempted} 題解鎖模擬考試島`
        : `✅ 已完成 ${uniq}/${allQ} 題｜XP ${DB.data.xp}`;

    if (World3D.scene) World3D.updateLockStates();
  },

  resetOverview() { AudioFX.play('click'); World3D.resetOverview(); this.closeInfoCard(); },
  focusPlaza() { AudioFX.play('click'); World3D.focus(0, 0, 20, 15); this.selectIsland('plaza'); },
  focusCluster(cid) {
    AudioFX.play('click');
    const cl = CLUSTERS.find(c => c.id === cid);
    if (cl) World3D.focus(cl.center.x, cl.center.z, 26, 21);
  },
  toggleLabels() {
    DB.data.settings.showLabels = !DB.data.settings.showLabels;
    DB.save();
    AudioFX.play('click');
  },
  toggleSound() {
    DB.data.settings.sound = !DB.data.settings.sound;
    if (!DB.data.settings.sound) AudioFX.toggleOcean(false);
    DB.save();
  },

  openDailyQuestion() {
    const allQ = DB.allQuestions();
    if (!allQ.length) {
      this.toast('目前題庫為空，請先新增題目！');
      return;
    }
    const dayIdx = Math.floor(Date.now() / 86400000) % allQ.length;
    const q = allQ[dayIdx];
    this.quizState = { mode: 'practice', title: '🎯 今日每日一題', list: [q], idx: 0, selected: null, subjectId: q.subjectId };
    this.renderQuizView();
  },

  selectIsland(id) {
    AudioFX.play('click');
    World3D.selectedId = id;
    const card = document.getElementById('info-card');
    if (id === 'plaza') {
      World3D.focus(0, 0, 20, 15);
      const totals = DB.getTotals();
      const allQ = DB.allQuestions().length;
      const uniq = Object.keys(DB.data.answeredUnique).length;
      const pct = allQ > 0 ? Math.round((uniq / allQ) * 100) : 0;
      document.getElementById('ic-cluster').textContent = '世界導航中心';
      document.getElementById('ic-title').textContent = `🧭 ${PLAZA_CONFIG.name}`;
      document.getElementById('ic-en').textContent = PLAZA_CONFIG.englishName;
      document.getElementById('ic-desc').textContent = PLAZA_CONFIG.desc;
      document.getElementById('ic-status-badge').className = 'mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800';
      document.getElementById('ic-status-badge').textContent = '✨ 導航中心（非第 14 座學習島）';
      document.getElementById('ic-stats').innerHTML = `
        <div class="bg-white/75 rounded-2xl p-2"><div class="text-[10px] text-slate-500">總題數</div><div class="font-extrabold text-sm">${allQ}</div></div>
        <div class="bg-white/75 rounded-2xl p-2"><div class="text-[10px] text-slate-500">累計作答</div><div class="font-extrabold text-sm">${totals.attempted}</div></div>
        <div class="bg-white/75 rounded-2xl p-2"><div class="text-[10px] text-slate-500">正確率</div><div class="font-extrabold text-sm">${totals.accuracy !== null ? totals.accuracy + '%' : '--'}</div></div>`;
      document.getElementById('ic-progress-pct').textContent = `${pct}%`;
      document.getElementById('ic-progress-bar').style.width = `${pct}%`;
      document.getElementById('ic-actions').innerHTML = `
        <button onclick="App.openDailyQuestion()" class="w-full py-2.5 rounded-2xl bg-[#E9BF65] text-slate-900 text-xs font-extrabold shadow hover:opacity-95">🎯 挑戰今日每日一題</button>
        <button onclick="App.openUtility('analytics')" class="w-full py-2 rounded-2xl bg-[#397F91] text-white text-xs font-bold shadow hover:opacity-95">📊 開啟學習統計總覽</button>
        <button onclick="App.openUtility('encyclopedia')" class="w-full py-2 rounded-2xl bg-white text-[#1f4550] text-xs font-bold border border-slate-200 hover:bg-slate-50">📚 前往知識百科（含封存 p4）</button>`;
    } else {
      const isl = ISLANDS.find(i => i.id === id);
      if (!isl) return;
      const cl = CLUSTERS.find(c => c.id === isl.clusterId);
      const unlocked = DB.isIslandUnlocked(isl);
      World3D.focus(isl.position.x, isl.position.z, 18, 14);
      document.getElementById('ic-cluster').textContent = cl ? cl.name : '';
      document.getElementById('ic-title').textContent = `${isl.icon} ${isl.name}`;
      document.getElementById('ic-en').textContent = isl.englishName;
      document.getElementById('ic-desc').textContent = isl.desc;

      if (!unlocked) {
        document.getElementById('ic-status-badge').className = 'mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-200 text-slate-700';
        document.getElementById('ic-status-badge').textContent = `🔒 未解鎖：${isl.unlockReq.label}`;
      } else {
        document.getElementById('ic-status-badge').className = 'mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800';
        document.getElementById('ic-status-badge').textContent = '🟢 已解鎖・可進入學習';
      }

      if (isl.kind === 'subject') {
        const p = DB.getSubjectProgress(isl.subjectId);
        document.getElementById('ic-stats').innerHTML = `
          <div class="bg-white/75 rounded-2xl p-2"><div class="text-[10px] text-slate-500">題目總數</div><div class="font-extrabold text-sm">${p.totalQ}</div></div>
          <div class="bg-white/75 rounded-2xl p-2"><div class="text-[10px] text-slate-500">已完成</div><div class="font-extrabold text-sm">${p.uniqueDone}</div></div>
          <div class="bg-white/75 rounded-2xl p-2"><div class="text-[10px] text-slate-500">正確率</div><div class="font-extrabold text-sm">${p.accuracy !== null ? p.accuracy + '%' : '尚未開始'}</div></div>`;
        document.getElementById('ic-progress-pct').textContent = `${p.pct}%`;
        document.getElementById('ic-progress-bar').style.width = `${p.pct}%`;
        const boatBtn = isl.subjectId === 'pharmacology'
          ? `<button onclick="App.openReceptorBoat()" class="w-full py-2 rounded-2xl bg-[#6E8296] text-white text-xs font-bold shadow hover:opacity-95">🧬 登上受體分類小船（Ch.11・75題）</button>`
          : '';
        document.getElementById('ic-actions').innerHTML = `
          <button onclick="App.openSubjectQuiz('${isl.subjectId}')" class="w-full py-2.5 rounded-2xl bg-[#397F91] text-white text-xs font-bold shadow hover:opacity-95">${p.totalQ > 0 ? '📝 進入刷題練習' : '➕ 新增個人題目 / 查看空狀態'}</button>
          ${boatBtn}
          <button onclick="App.openSubjectNotes('${isl.subjectId}')" class="w-full py-2 rounded-2xl bg-white text-[#1f4550] text-xs font-bold border border-slate-200 hover:bg-slate-50">📘 筆記與重點翻卡</button>`;
      } else {
        const totals = DB.getTotals();
        document.getElementById('ic-stats').innerHTML = `
          <div class="bg-white/75 rounded-2xl p-2"><div class="text-[10px] text-slate-500">累計作答</div><div class="font-extrabold text-sm">${totals.attempted}</div></div>
          <div class="bg-white/75 rounded-2xl p-2"><div class="text-[10px] text-slate-500">待複習錯題</div><div class="font-extrabold text-sm">${DB.getActiveMistakesCount()}</div></div>
          <div class="bg-white/75 rounded-2xl p-2"><div class="text-[10px] text-slate-500">模考次數</div><div class="font-extrabold text-sm">${DB.data.mockHistory.length}</div></div>`;
        document.getElementById('ic-progress-pct').textContent = unlocked ? '已開啟' : '鎖定中';
        document.getElementById('ic-progress-bar').style.width = unlocked ? '100%' : '0%';
        document.getElementById('ic-actions').innerHTML = unlocked
          ? `<button onclick="App.openUtility('${isl.utilityId}')" class="w-full py-2.5 rounded-2xl bg-[#397F91] text-white text-xs font-bold shadow hover:opacity-95">🚀 進入 ${escapeHtml(isl.name)}</button>`
          : `<button onclick="App.openSettings()" class="w-full py-2.5 rounded-2xl bg-slate-200 text-slate-700 text-xs font-bold">🔓 未達條件（可於設定開啟導覽預覽）</button>`;
      }
    }
    card.classList.remove('translate-y-6', 'opacity-0', 'pointer-events-none');
  },

  closeInfoCard() {
    World3D.selectedId = null;
    document.getElementById('info-card').classList.add('translate-y-6', 'opacity-0', 'pointer-events-none');
  },

  openModal(title, sub, html) {
    this.clearTimers();
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-sub').textContent = sub || '';
    document.getElementById('modal-body').innerHTML = html;
    const ov = document.getElementById('modal-overlay');
    ov.classList.remove('hidden');
    ov.classList.add('flex');
  },

  closeModal() {
    this.clearTimers();
    AudioFX.toggleOcean(false);
    const ov = document.getElementById('modal-overlay');
    ov.classList.add('hidden');
    ov.classList.remove('flex');
  },

  clearTimers() {
    if (this.mockTimer) { clearInterval(this.mockTimer); this.mockTimer = null; }
    if (this.pomoTimer) { clearInterval(this.pomoTimer); this.pomoTimer = null; }
    if (this.breathTimer) { clearInterval(this.breathTimer); this.breathTimer = null; }
  },

  flipCard(el) {
    const isFlipped = el.dataset.flipped === '1';
    const textEl = el.querySelector('.kp-text');
    const badgeEl = el.querySelector('.kp-side');
    if (!textEl) return;
    if (isFlipped) {
      textEl.textContent = el.dataset.front || '';
      if (badgeEl) badgeEl.textContent = '題目・點擊翻面';
      el.dataset.flipped = '0';
    } else {
      textEl.textContent = el.dataset.back || '';
      if (badgeEl) badgeEl.textContent = '解答・點擊翻回';
      el.dataset.flipped = '1';
    }
  },

  toggleNoteOpen(id, isOpen) {
    if (isOpen) this._openNotes.add(id);
    else this._openNotes.delete(id);
  },

  openSubjectQuiz(subjectId) {
    const list = DB.allQuestions().filter(q => q.subjectId === subjectId);
    const name = SUBJECT_LABELS[subjectId] || subjectId;
    if (list.length === 0) {
      this.openModal(`${name}｜題庫狀態`, '誠實資料原則：尚未匯入已驗證題庫', `
        <div class="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-900 mb-4">
          <b>目前為 0 題（尚未匯入已驗證題庫）</b>。為確保專業正確性，系統不捏造未驗證題目。您可以在下方新增個人練習題，將儲存在您的瀏覽器中。
        </div>
        ${this.renderAddQuestionForm(subjectId)}
      `);
      return;
    }
    this.quizState = { mode: 'practice', title: `${name}・刷題練習`, list, idx: 0, selected: null, subjectId };
    this.renderQuizView();
  },

  renderQuizView() {
    const st = this.quizState;
    const q = st.list[st.idx];
    const opts = (q.options || []).map((opt, i) => {
      let cls = 'bg-white border-slate-200 hover:border-[#397F91] text-slate-800';
      if (st.selected !== null) {
        if (i === q.answer) cls = 'bg-emerald-50 border-emerald-500 text-emerald-900';
        else if (i === st.selected) cls = 'bg-rose-50 border-rose-400 text-rose-900';
        else cls = 'bg-white border-slate-200 opacity-60';
      }
      return `<button ${st.selected !== null ? 'disabled' : ''} onclick="App.answerQuiz(${i})" class="w-full text-left p-3.5 rounded-2xl border-2 font-medium text-xs sm:text-sm transition ${cls}">${escapeHtml(opt)}</button>`;
    }).join('');

    const fb = st.selected !== null ? `
      <div class="mt-4 p-4 rounded-2xl border ${st.selected === q.answer ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200'} text-xs leading-relaxed">
        <div class="font-extrabold mb-1">${st.selected === q.answer ? '✅ 答對了！XP +15' : '❌ 答錯了，已自動加入錯題複習島！XP +5'}</div>
        <div class="text-slate-700"><b>解析：</b>${escapeHtml(q.explanation)}</div>
        <div class="mt-3 flex flex-wrap gap-2">
          ${st.idx + 1 < st.list.length
            ? `<button onclick="App.nextQuiz()" class="px-4 py-2 rounded-xl bg-[#397F91] text-white font-bold">下一題 →</button>`
            : `<button onclick="App.openSubjectQuiz('${escapeHtml(st.subjectId)}')" class="px-4 py-2 rounded-xl bg-[#5D9E69] text-white font-bold">重新練習</button>`}
          <button onclick="App.openUtility('mistake-review')" class="px-4 py-2 rounded-xl bg-white border border-slate-200 font-bold text-slate-700">前往錯題本</button>
        </div>
      </div>` : '';

    this.openModal(st.title, `第 ${st.idx + 1} / ${st.list.length} 題｜來源：${escapeHtml(q.source || '自訂題目')}`, `
      <div class="flex flex-wrap gap-1.5 mb-3">
        <span class="px-2 py-0.5 rounded-full bg-[#397F91]/15 text-[#397F91] text-[10px] font-bold">${escapeHtml(SUBJECT_LABELS[q.subjectId] || q.subjectId)}</span>
        ${(q.tags || []).map(t => `<span class="px-2 py-0.5 rounded-full bg-slate-200/80 text-slate-600 text-[10px] font-semibold">#${escapeHtml(t)}</span>`).join('')}
      </div>
      <div class="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm">
        <div class="text-sm sm:text-base font-bold text-slate-800 leading-relaxed mb-4">${escapeHtml(q.stem)}</div>
        <div class="space-y-2.5">${opts}</div>
      </div>
      ${fb}
    `);
  },

  answerQuiz(i) {
    const st = this.quizState;
    st.selected = i;
    const ok = DB.recordAnswer(st.list[st.idx], i);
    AudioFX.play(ok ? 'ok' : 'err');
    this.renderQuizView();
  },

  nextQuiz() {
    this.quizState.idx += 1;
    this.quizState.selected = null;
    this.renderQuizView();
  },

  renderAddQuestionForm(defaultSubject, editQ = null) {
    const opts = Object.entries(SUBJECT_LABELS).map(([k, v]) => `<option value="${k}" ${k === (editQ?.subjectId || defaultSubject) ? 'selected' : ''}>${escapeHtml(v)}</option>`).join('');
    const o0 = escapeHtml((editQ?.options?.[0] ?? '').replace(/^A\.\s*/, ''));
    const o1 = escapeHtml((editQ?.options?.[1] ?? '').replace(/^B\.\s*/, ''));
    const o2 = escapeHtml((editQ?.options?.[2] ?? '').replace(/^C\.\s*/, ''));
    const o3 = escapeHtml((editQ?.options?.[3] ?? '').replace(/^D\.\s*/, ''));
    return `
      <form onsubmit="App.submitCustomQuestion(event)" class="bg-white rounded-2xl p-4 border border-slate-200 space-y-3 text-xs">
        <div class="font-extrabold text-sm text-[#1f4550]">➕ 新增個人練習題（本機儲存）</div>
        <div><label class="font-bold block mb-1">科目</label><select name="subjectId" class="w-full p-2 rounded-xl border border-slate-200">${opts}</select></div>
        <div><label class="font-bold block mb-1">題幹</label><textarea name="stem" required rows="2" class="w-full p-2 rounded-xl border border-slate-200" placeholder="輸入題目內容…">${escapeHtml(editQ?.stem || '')}</textarea></div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <input name="optA" required value="${o0}" placeholder="A. 選項" class="p-2 rounded-xl border border-slate-200" />
          <input name="optB" required value="${o1}" placeholder="B. 選項" class="p-2 rounded-xl border border-slate-200" />
          <input name="optC" required value="${o2}" placeholder="C. 選項" class="p-2 rounded-xl border border-slate-200" />
          <input name="optD" required value="${o3}" placeholder="D. 選項" class="p-2 rounded-xl border border-slate-200" />
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div><label class="font-bold block mb-1">正解</label><select name="answer" class="w-full p-2 rounded-xl border border-slate-200">
            <option value="0" ${editQ?.answer === 0 ? 'selected' : ''}>A</option>
            <option value="1" ${editQ?.answer === 1 ? 'selected' : ''}>B</option>
            <option value="2" ${editQ?.answer === 2 ? 'selected' : ''}>C</option>
            <option value="3" ${editQ?.answer === 3 ? 'selected' : ''}>D</option>
          </select></div>
          <div><label class="font-bold block mb-1">來源備註</label><input name="source" value="${escapeHtml(editQ?.source || '')}" placeholder="如：個人筆記整理" class="w-full p-2 rounded-xl border border-slate-200" /></div>
        </div>
        <div><label class="font-bold block mb-1">解析</label><textarea name="explanation" rows="2" class="w-full p-2 rounded-xl border border-slate-200" placeholder="詳解說明…">${escapeHtml(editQ?.explanation || '')}</textarea></div>
        <button type="submit" class="px-4 py-2 rounded-xl bg-[#397F91] text-white font-bold">儲存題目</button>
      </form>`;
  },

  submitCustomQuestion(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const q = {
      id: 'cq-' + Date.now(),
      subjectId: fd.get('subjectId'),
      source: String(fd.get('source') || '').trim() || '個人自訂題目',
      stem: String(fd.get('stem') || '').trim(),
      options: [
        `A. ${String(fd.get('optA') || '').trim()}`,
        `B. ${String(fd.get('optB') || '').trim()}`,
        `C. ${String(fd.get('optC') || '').trim()}`,
        `D. ${String(fd.get('optD') || '').trim()}`
      ],
      answer: Number(fd.get('answer')),
      explanation: String(fd.get('explanation') || '').trim() || '尚未填寫解析。',
      tags: ['個人題庫']
    };
    DB.data.customQuestions.push(q);
    DB.save();
    AudioFX.play('ok');
    this.toast('已新增個人題目！');
    this.openSubjectQuiz(q.subjectId);
  },

  openSubjectNotes(subjectId) {
    const name = SUBJECT_LABELS[subjectId] || subjectId;
    const notes = DB.allNotes().filter(n => n.subjectId === subjectId);
    const kps = ORIGINAL_KEYPOINTS.filter(k => k.subjectId === subjectId);

    const notesHtml = notes.length ? notes.map(n => {
      const fav = DB.data.favoriteNotes.includes(n.id);
      const isOpen = this._openNotes.has(n.id);
      return `
        <div class="bg-white rounded-2xl p-4 border border-slate-200 mb-3">
          <div class="flex justify-between items-start gap-2">
            <div>
              <div class="font-bold text-sm text-slate-800">${escapeHtml(n.title)}</div>
              <div class="text-[10px] text-slate-500">來源：${escapeHtml(n.source || '個人筆記')}</div>
            </div>
            <button onclick="DB.toggleFavNote('${escapeHtml(n.id)}');App.openSubjectNotes('${escapeHtml(subjectId)}')" class="px-2.5 py-1 rounded-lg text-[11px] font-bold border ${fav ? 'bg-amber-50 border-amber-300 text-amber-700' : 'bg-slate-50 border-slate-200 text-slate-500'}">${fav ? '⭐ 已收藏' : '☆ 收藏'}</button>
          </div>
          ${n.mnemonic ? `<div class="mt-2 p-2.5 rounded-xl bg-amber-50 text-xs text-amber-900 font-semibold">💡 ${escapeHtml(n.mnemonic)}</div>` : ''}
          <details ${isOpen ? 'open' : ''} ontoggle="App.toggleNoteOpen('${escapeHtml(n.id)}', this.open)" class="mt-2">
            <summary class="cursor-pointer text-[11px] font-bold text-[#397F91]">展開 / 收合筆記內容</summary>
            <pre class="mt-2 whitespace-pre-wrap font-sans text-xs text-slate-700 leading-relaxed">${escapeHtml(n.content)}</pre>
          </details>
        </div>`;
    }).join('') : `<div class="bg-slate-100 rounded-2xl p-4 text-xs text-slate-600 mb-3">此科目尚無內建筆記，可至下方或知識百科島新增個人筆記。</div>`;

    const kpsHtml = kps.length ? kps.map(k => `
      <div onclick="App.flipCard(this)" data-flipped="0" data-front="${escapeHtml(k.front)}" data-back="${escapeHtml(k.back)}" class="cursor-pointer bg-gradient-to-br from-[#F7E8BD] to-[#fff8e6] border border-[#E9BF65] rounded-2xl p-4 text-center">
        <div class="kp-side text-[10px] font-bold text-amber-700 mb-1">題目・點擊翻面・${escapeHtml(k.source)}</div>
        <div class="kp-text font-bold text-xs text-slate-800">${escapeHtml(k.front)}</div>
      </div>`).join('') : '';

    this.openModal(`${name}・筆記與重點翻卡`, `筆記 ${notes.length} 篇｜重點翻卡 ${kps.length} 張`, `
      <div class="mb-4">${notesHtml}</div>
      ${kpsHtml ? `<div class="font-extrabold text-sm text-[#1f4550] mb-2">🗂️ 重點翻卡</div><div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">${kpsHtml}</div>` : ''}
      ${this.renderAddNoteForm(subjectId)}
    `);
  },

  renderAddNoteForm(defaultSubject) {
    const opts = Object.entries(SUBJECT_LABELS).map(([k, v]) => `<option value="${k}" ${k === defaultSubject ? 'selected' : ''}>${escapeHtml(v)}</option>`).join('');
    return `
      <form onsubmit="App.submitCustomNote(event)" class="bg-white rounded-2xl p-4 border border-slate-200 space-y-2.5 text-xs">
        <div class="font-extrabold text-sm text-[#1f4550]">➕ 新增個人筆記</div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <select name="subjectId" class="p-2 rounded-xl border border-slate-200">${opts}</select>
          <input name="title" required placeholder="筆記標題" class="p-2 rounded-xl border border-slate-200" />
        </div>
        <input name="mnemonic" placeholder="記憶口訣（選填）" class="w-full p-2 rounded-xl border border-slate-200" />
        <textarea name="content" required rows="3" placeholder="筆記內容…" class="w-full p-2 rounded-xl border border-slate-200"></textarea>
        <button type="submit" class="px-4 py-2 rounded-xl bg-[#5D9E69] text-white font-bold">儲存筆記</button>
      </form>`;
  },

  submitCustomNote(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const n = {
      id: 'cn-' + Date.now(),
      subjectId: fd.get('subjectId'),
      source: '個人自訂筆記',
      title: String(fd.get('title') || '').trim(),
      mnemonic: String(fd.get('mnemonic') || '').trim(),
      content: String(fd.get('content') || '').trim(),
      tags: ['個人筆記']
    };
    DB.data.customNotes.push(n);
    this._openNotes.add(n.id);
    DB.save();
    AudioFX.play('ok');
    this.toast('已新增個人筆記！');
    this.openSubjectNotes(n.subjectId);
  },

  openUtility(id) {
    switch (id) {
      case 'mistake-review': return this.openMistakeReview('all');
      case 'mock-exam': return this.openMockExamSetup();
      case 'encyclopedia': return this.openEncyclopedia(this._encKeyword, this._encSubj);
      case 'analytics': return this.openAnalytics();
      case 'achievement': return this.openAchievements();
      case 'relaxation': return this.openRelaxation();
    }
  },

  openMistakeReview(filterSubj = 'all') {
    const allQ = DB.allQuestions();
    const entries = Object.entries(DB.data.mistakes).map(([qid, m]) => ({ q: allQ.find(x => x.id === qid), m })).filter(x => x.q);
    const filtered = entries.filter(x => filterSubj === 'all' || x.q.subjectId === filterSubj);
    const active = filtered.filter(x => !x.m.mastered);

    const opts = `<option value="all" ${filterSubj === 'all' ? 'selected' : ''}>全部科目 (${entries.length})</option>` +
      Object.entries(SUBJECT_LABELS).map(([k, v]) => `<option value="${k}" ${filterSubj === k ? 'selected' : ''}>${escapeHtml(v)}</option>`).join('');

    const rows = filtered.length ? filtered.map(({ q, m }) => `
      <div class="bg-white rounded-2xl p-3.5 border ${m.mastered ? 'border-emerald-200 opacity-75' : 'border-rose-200'} flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="text-xs min-w-0">
          <div class="flex flex-wrap items-center gap-1.5 mb-1">
            <span class="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold">${escapeHtml(SUBJECT_LABELS[q.subjectId] || q.subjectId)}</span>
            <span class="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-bold">錯誤 ${m.wrongCount} 次</span>
            ${m.mastered ? '<span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold">已掌握</span>' : ''}
          </div>
          <div class="font-bold text-slate-800">${escapeHtml(q.stem)}</div>
        </div>
        <div class="flex gap-1.5 shrink-0">
          <button onclick="App.retrySingleQuestion('${escapeHtml(q.id)}')" class="px-3 py-1.5 rounded-xl bg-[#397F91] text-white text-[11px] font-bold">重做</button>
          <button onclick="App.toggleMastered('${escapeHtml(q.id)}','${escapeHtml(filterSubj)}')" class="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-[11px] font-bold">${m.mastered ? '取消掌握' : '標記已掌握'}</button>
        </div>
      </div>`).join('') : `<div class="bg-white rounded-2xl p-6 text-center text-xs text-slate-500">目前沒有符合條件的錯題紀錄！答錯的題目會自動出現在這裡。</div>`;

    this.openModal('📝 錯題複習島', `待複習 ${active.length} 題｜總錯題紀錄 ${entries.length} 題`, `
      <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
        <select onchange="App.openMistakeReview(this.value)" class="p-2 rounded-xl border border-slate-200 text-xs bg-white">${opts}</select>
        ${active.length ? `<button onclick="App.retryAllMistakes('${escapeHtml(filterSubj)}')" class="px-4 py-2 rounded-xl bg-[#F2A36F] text-white text-xs font-bold">一鍵重刷未掌握錯題 (${active.length})</button>` : ''}
      </div>
      <div class="space-y-2.5">${rows}</div>
    `);
  },

  retrySingleQuestion(qid) {
    const q = DB.allQuestions().find(x => x.id === qid);
    if (!q) return;
    this.quizState = { mode: 'practice', title: '錯題重做', list: [q], idx: 0, selected: null, subjectId: q.subjectId };
    this.renderQuizView();
  },

  retryAllMistakes(filterSubj) {
    const allQ = DB.allQuestions();
    const list = Object.entries(DB.data.mistakes).filter(([, m]) => !m.mastered).map(([qid]) => allQ.find(x => x.id === qid)).filter(q => q && (filterSubj === 'all' || q.subjectId === filterSubj));
    if (!list.length) return;
    this.quizState = { mode: 'practice', title: '錯題總複習', list, idx: 0, selected: null, subjectId: list[0].subjectId };
    this.renderQuizView();
  },

  toggleMastered(qid, filterSubj) {
    if (DB.data.mistakes[qid]) {
      DB.data.mistakes[qid].mastered = !DB.data.mistakes[qid].mastered;
      DB.save();
      this.openMistakeReview(filterSubj);
    }
  },

  openMockExamSetup() {
    const hist = DB.data.mockHistory.slice().reverse().slice(0, 5).map(h => `
      <div class="flex items-center justify-between py-2 border-b border-slate-100 text-xs">
        <span>${new Date(h.ts).toLocaleString('zh-TW')}｜${h.total} 題</span>
        <span class="font-bold text-[#397F91]">${h.correct}/${h.total} (${h.score}分)</span>
      </div>`).join('') || '<div class="text-xs text-slate-500 py-2">尚無模考紀錄。</div>';

    const scopeChecks = Object.entries(SUBJECT_LABELS).map(([k, v]) => {
      const cnt = DB.allQuestions().filter(q => q.subjectId === k).length;
      return `<label class="flex items-center gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"><input type="checkbox" name="scope" value="${k}" ${cnt > 0 ? 'checked' : ''} /> <span>${escapeHtml(v)} <span class="text-slate-400">(${cnt}題)</span></span></label>`;
    }).join('');

    this.openModal('⏱️ 模擬考試島', '自訂範圍（含封存 legacy-law）、題數與倒數計時', `
      <form onsubmit="App.startMockExam(event)" class="bg-white rounded-2xl p-4 border border-slate-200 space-y-4 mb-4">
        <div><div class="font-bold text-xs mb-2">1. 選擇考試範圍</div><div class="grid grid-cols-1 sm:grid-cols-2 gap-2">${scopeChecks}</div></div>
        <div class="grid grid-cols-2 gap-3 text-xs">
          <div><label class="font-bold block mb-1">2. 題數上限</label><input type="number" name="limit" min="1" max="50" value="6" class="w-full p-2 rounded-xl border border-slate-200" /></div>
          <div><label class="font-bold block mb-1">3. 限時（分鐘）</label><input type="number" name="mins" min="1" max="60" value="5" class="w-full p-2 rounded-xl border border-slate-200" /></div>
        </div>
        <button type="submit" class="w-full py-2.5 rounded-2xl bg-[#397F91] text-white text-xs font-bold shadow">🚀 開始模擬考試</button>
      </form>
      <div class="bg-white rounded-2xl p-4 border border-slate-200">
        <div class="font-extrabold text-sm text-[#1f4550] mb-2">📜 歷次模考紀錄</div>
        ${hist}
      </div>
    `);
  },

  startMockExam(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const scopes = fd.getAll('scope');
    const limit = Math.max(1, Number(fd.get('limit')) || 6);
    const mins = Math.max(1, Number(fd.get('mins')) || 5);
    const pool = DB.allQuestions().filter(q => scopes.includes(q.subjectId));
    if (!pool.length) {
      this.toast('所選範圍目前沒有題目！');
      return;
    }
    const shuffled = pool.slice().sort(() => Math.random() - 0.5).slice(0, limit);
    this.mockSession = { list: shuffled, answers: {}, remaining: mins * 60, totalSec: mins * 60, scopes };
    this.renderMockRunning();
    this.mockTimer = setInterval(() => {
      this.mockSession.remaining -= 1;
      const el = document.getElementById('mock-clock');
      if (el) {
        const m = Math.floor(Math.max(0, this.mockSession.remaining) / 60);
        const s = Math.max(0, this.mockSession.remaining) % 60;
        el.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
      }
      if (this.mockSession.remaining <= 0) this.finishMockExam();
    }, 1000);
  },

  renderMockRunning() {
    const ms = this.mockSession;
    const m = Math.floor(ms.remaining / 60);
    const s = ms.remaining % 60;
    const qsHtml = ms.list.map((q, qi) => `
      <div class="bg-white rounded-2xl p-4 border border-slate-200 mb-3 text-xs">
        <div class="font-bold text-slate-800 mb-2">${qi + 1}. ${escapeHtml(q.stem)} <span class="text-[10px] text-slate-400">[${escapeHtml(SUBJECT_LABELS[q.subjectId] || q.subjectId)}]</span></div>
        <div class="space-y-1.5">
          ${(q.options || []).map((opt, oi) => `<label class="flex items-center gap-2 p-2 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50"><input type="radio" name="mq-${qi}" value="${oi}" ${ms.answers[qi] === oi ? 'checked' : ''} onchange="App.mockSession.answers[${qi}]=${oi}" /><span>${escapeHtml(opt)}</span></label>`).join('')}
        </div>
      </div>`).join('');
    this.openModal('⏱️ 模擬考試進行中', `共 ${ms.list.length} 題｜請於時間內作答`, `
      <div class="sticky top-0 z-10 bg-[#1f4550] text-white rounded-2xl px-4 py-2 mb-3 flex items-center justify-between text-xs font-bold">
        <span>剩餘時間：<span id="mock-clock" class="text-[#E9BF65]">${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}</span></span>
        <button onclick="App.finishMockExam()" class="px-3 py-1 rounded-xl bg-[#E9BF65] text-slate-900 font-extrabold">交卷計分</button>
      </div>
      ${qsHtml}
    `);
  },

  finishMockExam() {
    this.clearTimers();
    const ms = this.mockSession;
    let correct = 0;
    const reviewHtml = ms.list.map((q, qi) => {
      const sel = ms.answers[qi];
      const ok = sel === q.answer;
      if (sel !== undefined) DB.recordAnswer(q, sel);
      if (ok) correct += 1;
      return `<div class="p-3 rounded-2xl border ${ok ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200'} text-xs mb-2">
        <div class="font-bold">${qi + 1}. ${ok ? '✅' : '❌'} ${escapeHtml(q.stem)}</div>
        <div class="mt-1 text-slate-700">正解：${escapeHtml(q.options?.[q.answer] || '')}｜${escapeHtml(q.explanation)}</div>
      </div>`;
    }).join('');
    const score = Math.round((correct / ms.list.length) * 100);
    DB.data.mockHistory.push({ id: 'mh-' + Date.now(), ts: Date.now(), scope: ms.scopes, total: ms.list.length, correct, score, durationSec: ms.totalSec - Math.max(0, ms.remaining) });
    DB.save();
    AudioFX.play(score >= 60 ? 'ok' : 'err');
    this.openModal('🎉 模擬考試結果', `得分 ${score} 分｜答對 ${correct} / ${ms.list.length} 題`, `
      <div class="bg-white rounded-2xl p-4 border border-slate-200 text-center mb-4">
        <div class="text-3xl font-black text-[#397F91]">${score} 分</div>
        <div class="text-xs text-slate-600 mt-1">已自動寫入歷次模考紀錄與個人學習統計，未答對題目已收入錯題本。</div>
      </div>
      ${reviewHtml}
      <button onclick="App.openMockExamSetup()" class="mt-2 px-4 py-2 rounded-xl bg-[#397F91] text-white text-xs font-bold">返回模考大廳</button>
    `);
  },

  openEncyclopedia(keyword = '', subj = 'all') {
    this._encKeyword = keyword;
    this._encSubj = subj;
    const subjOpts = `<option value="all" ${subj === 'all' ? 'selected' : ''}>全部分類</option>` +
      Object.entries(SUBJECT_LABELS).map(([k, v]) => `<option value="${k}" ${subj === k ? 'selected' : ''}>${escapeHtml(v)}</option>`).join('');

    this.openModal('📚 藥學知識百科島', '即時搜尋筆記與重點翻卡｜含封存 legacy-law', `
      <div class="bg-white rounded-2xl p-4 border border-[#79A9D6]/50 mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="text-xs">
          <div class="font-extrabold text-sm text-[#1f4550]">🏛️ 藥學島圖書館藏室</div>
          <div class="text-slate-600 mt-0.5">雲端講義、PDF 與參考資料集中區，點開後可依資料夾自行瀏覽與下載。</div>
        </div>
        <a href="${escapeHtml(LIBRARY_VAULT_URL)}" target="_blank" rel="noopener noreferrer"
           class="px-4 py-2.5 rounded-xl bg-[#397F91] text-white text-xs font-bold text-center shrink-0 hover:opacity-95">
          開啟雲端藏室 ↗
        </a>
      </div>
      <div class="flex flex-col sm:flex-row gap-2 mb-4">
        <input id="enc-kw" type="text" value="${escapeHtml(keyword)}" placeholder="搜尋名詞、口訣、藥物…" oninput="App._encKeyword=this.value;App.renderEncyclopediaList()" class="flex-1 p-2.5 rounded-xl border border-slate-200 text-xs bg-white" />
        <select id="enc-subj" onchange="App._encSubj=this.value;App.renderEncyclopediaList()" class="p-2.5 rounded-xl border border-slate-200 text-xs bg-white">${subjOpts}</select>
      </div>
      <div id="enc-results"></div>
      ${this.renderAddNoteForm(subj === 'all' ? 'pharmacology' : subj)}
    `);
    this.renderEncyclopediaList();
  },

  renderEncyclopediaList() {
    const container = document.getElementById('enc-results');
    if (!container) return;
    const kw = this._encKeyword.trim().toLowerCase();
    const subj = this._encSubj;
    const notes = DB.allNotes().filter(n => (subj === 'all' || n.subjectId === subj) && (!kw || (n.title + n.content + (n.mnemonic || '')).toLowerCase().includes(kw)));
    const kps = ORIGINAL_KEYPOINTS.filter(k => (subj === 'all' || k.subjectId === subj) && (!kw || (k.front + k.back).toLowerCase().includes(kw)));

    const subEl = document.getElementById('modal-sub');
    if (subEl) subEl.textContent = `筆記 ${notes.length} 篇｜重點卡 ${kps.length} 張｜含封存 legacy-law`;

    const notesHtml = notes.map(n => {
      const fav = DB.data.favoriteNotes.includes(n.id);
      const isOpen = this._openNotes.has(n.id);
      return `
        <div class="bg-white rounded-2xl p-4 border border-slate-200 text-xs">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-1">
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="px-2 py-0.5 rounded-full bg-[#397F91]/15 text-[#397F91] text-[10px] font-bold">${escapeHtml(SUBJECT_LABELS[n.subjectId] || n.subjectId)}</span>
              <span class="text-[10px] text-slate-400">來源：${escapeHtml(n.source || '個人筆記')}</span>
            </div>
            <button onclick="DB.toggleFavNote('${escapeHtml(n.id)}');App.renderEncyclopediaList()" class="px-2.5 py-1 rounded-lg text-[10px] font-bold border ${fav ? 'bg-amber-50 border-amber-300 text-amber-700' : 'bg-slate-50 border-slate-200 text-slate-500'}">${fav ? '⭐ 已收藏' : '☆ 收藏'}</button>
          </div>
          <div class="font-bold text-sm text-slate-800">${escapeHtml(n.title)}</div>
          ${n.mnemonic ? `<div class="mt-1.5 text-amber-800 font-semibold">💡 ${escapeHtml(n.mnemonic)}</div>` : ''}
          <details ${isOpen ? 'open' : ''} ontoggle="App.toggleNoteOpen('${escapeHtml(n.id)}', this.open)" class="mt-1.5">
            <summary class="cursor-pointer text-[11px] font-bold text-[#397F91]">展開 / 收合內容</summary>
            <pre class="mt-1.5 whitespace-pre-wrap font-sans text-slate-700 leading-relaxed">${escapeHtml(n.content)}</pre>
          </details>
        </div>`;
    }).join('') || '<div class="text-xs text-slate-500 p-3">沒有符合的筆記。</div>';

    const kpsHtml = kps.map(k => `
      <div onclick="App.flipCard(this)" data-flipped="0" data-front="${escapeHtml(k.front)}" data-back="${escapeHtml(k.back)}" class="cursor-pointer bg-amber-50/70 rounded-2xl p-3 border border-amber-200 text-xs">
        <div class="kp-side text-[10px] text-amber-700 font-bold mb-1">${escapeHtml(SUBJECT_LABELS[k.subjectId] || k.subjectId)}｜點擊翻面</div>
        <div class="kp-text font-bold text-slate-800">${escapeHtml(k.front)}</div>
      </div>`).join('');

    container.innerHTML = `
      <div class="space-y-3 mb-4">${notesHtml}</div>
      <div class="font-extrabold text-sm text-[#1f4550] mb-2">🗂️ 常見考點翻卡</div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-5">${kpsHtml || '<div class="text-xs text-slate-500">無符合翻卡。</div>'}</div>
    `;
  },

  openAnalytics() {
    const totals = DB.getTotals();
    const subjKeys = Object.keys(SUBJECT_LABELS);
    const bars = subjKeys.map((k, i) => {
      const st = DB.data.subjectStats[k] || { attempted: 0, correct: 0 };
      const pct = st.attempted > 0 ? Math.round((st.correct / st.attempted) * 100) : 0;
      const x = 35 + i * 56;
      const h = (pct / 100) * 110;
      return `<g>
        <rect x="${x}" y="${130 - h}" width="32" height="${h}" rx="6" fill="${st.attempted > 0 ? '#397F91' : '#cbd5e1'}"/>
        <text x="${x + 16}" y="${124 - h}" text-anchor="middle" font-size="10" fill="#1f4550" font-weight="700">${st.attempted > 0 ? pct + '%' : '-'}</text>
        <text x="${x + 16}" y="148" text-anchor="middle" font-size="9" fill="#475569">${escapeHtml(SUBJECT_LABELS[k].slice(0, 3))}</text>
      </g>`;
    }).join('');

    const days7 = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      return { label: `${d.getMonth() + 1}/${d.getDate()}`, cnt: DB.data.activityLog[key] || 0 };
    });
    const maxCnt = Math.max(1, ...days7.map(d => d.cnt));
    const trendPts = days7.map((d, i) => `${40 + i * 68},${115 - (d.cnt / maxCnt) * 85}`).join(' ');

    const heat = Array.from({ length: 28 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (27 - i));
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const cnt = DB.data.activityLog[key] || 0;
      const bg = cnt >= 5 ? 'bg-[#397F91]' : cnt >= 2 ? 'bg-[#65B8B3]' : cnt >= 1 ? 'bg-[#A5DCD2]' : 'bg-slate-200';
      return `<div title="${key}: ${cnt} 題" class="aspect-square rounded ${bg}"></div>`;
    }).join('');

    const weak = subjKeys.map(k => ({ name: SUBJECT_LABELS[k], st: DB.data.subjectStats[k] || { attempted: 0, correct: 0 } }))
      .filter(x => x.st.attempted > 0)
      .sort((a, b) => (a.st.correct / a.st.attempted) - (b.st.correct / b.st.attempted));

    this.openModal('📊 學習統計島', '100% 真實使用者紀錄，不使用固定假數據', `
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-4 text-center">
        <div class="bg-white rounded-2xl p-3 border border-slate-200"><div class="text-[10px] text-slate-500">總答題數</div><div class="text-xl font-black text-[#397F91]">${totals.attempted}</div></div>
        <div class="bg-white rounded-2xl p-3 border border-slate-200"><div class="text-[10px] text-slate-500">總正確率</div><div class="text-xl font-black text-[#5D9E69]">${totals.accuracy !== null ? totals.accuracy + '%' : '--'}</div></div>
        <div class="bg-white rounded-2xl p-3 border border-slate-200"><div class="text-[10px] text-slate-500">待複習錯題</div><div class="text-xl font-black text-[#d96b43]">${DB.getActiveMistakesCount()}</div></div>
        <div class="bg-white rounded-2xl p-3 border border-slate-200"><div class="text-[10px] text-slate-500">連續學習</div><div class="text-xl font-black text-[#c99738]">${DB.data.streak} 天</div></div>
      </div>
      <div class="bg-white rounded-2xl p-4 border border-slate-200 mb-4 overflow-x-auto">
        <div class="font-bold text-xs text-[#1f4550] mb-2">各科正確率長條圖（SVG）</div>
        <svg viewBox="0 0 500 165" class="w-full min-w-[420px] h-40">
          <line x1="25" y1="130" x2="485" y2="130" stroke="#cbd5e1" stroke-width="1.5"/>
          ${bars}
        </svg>
      </div>
      <div class="bg-white rounded-2xl p-4 border border-slate-200 mb-4 overflow-x-auto">
        <div class="font-bold text-xs text-[#1f4550] mb-2">近 7 天作答趨勢</div>
        <svg viewBox="0 0 500 140" class="w-full min-w-[420px] h-32">
          <polyline fill="none" stroke="#65B8B3" stroke-width="3" points="${trendPts}"/>
          ${days7.map((d, i) => `<circle cx="${40 + i * 68}" cy="${115 - (d.cnt / maxCnt) * 85}" r="4.5" fill="#397F91"/><text x="${40 + i * 68}" y="132" text-anchor="middle" font-size="9" fill="#64748b">${d.label}</text>`).join('')}
        </svg>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div class="bg-white rounded-2xl p-4 border border-slate-200">
          <div class="font-bold text-xs text-[#1f4550] mb-2">近 28 天學習熱力圖</div>
          <div class="grid grid-cols-7 gap-1.5">${heat}</div>
        </div>
        <div class="bg-white rounded-2xl p-4 border border-slate-200">
          <div class="font-bold text-xs text-[#1f4550] mb-2">弱點科目分析</div>
          ${weak.length ? weak.map(w => `<div class="flex justify-between py-1.5 border-b border-slate-100 text-xs"><span>${escapeHtml(w.name)}</span><span class="font-bold">${Math.round((w.st.correct / w.st.attempted) * 100)}% (${w.st.correct}/${w.st.attempted})</span></div>`).join('') : '<div class="text-xs text-slate-500">尚未有作答紀錄，作答後將自動分析。</div>'}
        </div>
      </div>
    `);
  },

  openAchievements() {
    const list = DB.getAchievements();
    const done = list.filter(a => a.unlocked).length;
    this.openModal('🏆 學習成就島', `已解鎖 ${done} / ${list.length} 個真實徽章`, `
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        ${list.map(a => `
          <div class="rounded-2xl p-4 border flex items-center gap-3 ${a.unlocked ? 'bg-gradient-to-br from-[#F7E8BD] to-white border-[#E9BF65]' : 'bg-slate-100 border-slate-200 opacity-65'}">
            <div class="w-12 h-12 rounded-2xl ${a.unlocked ? 'bg-white shadow-sm' : 'bg-slate-200 grayscale'} flex items-center justify-center text-2xl shrink-0">${a.icon}</div>
            <div class="text-xs">
              <div class="font-extrabold text-slate-800">${escapeHtml(a.name)} ${a.unlocked ? '✅' : '🔒'}</div>
              <div class="text-slate-600 mt-0.5">${escapeHtml(a.desc)}</div>
            </div>
          </div>`).join('')}
      </div>
    `);
  },

  openRelaxation() {
    this.pomoSec = 1500;
    this.openModal('🍵 休息放鬆島', '專注計時、4-4-6 呼吸圓球與合成海浪白噪音', `
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div class="bg-white rounded-2xl p-5 border border-slate-200 text-center flex flex-col items-center justify-center">
          <div class="font-extrabold text-sm text-[#1f4550] mb-3">🌬️ 4-4-6 呼吸練習</div>
          <div id="breath-orb" class="breathe-ring w-28 h-28 rounded-full bg-[#A5DCD2]/70 border-4 border-[#65B8B3] flex items-center justify-center text-xs font-extrabold text-[#1f4550]">準備</div>
          <button onclick="App.startBreathing()" class="mt-5 px-4 py-2 rounded-xl bg-[#65B8B3] text-white text-xs font-bold">開始引導呼吸</button>
        </div>
        <div class="bg-white rounded-2xl p-5 border border-slate-200 text-center flex flex-col items-center justify-center">
          <div class="font-extrabold text-sm text-[#1f4550] mb-2">⏳ 專注計時（番茄鐘）</div>
          <div id="pomo-disp" class="text-4xl font-black text-[#397F91] my-2">25:00</div>
          <div class="flex gap-2 mt-2">
            <button onclick="App.startPomo()" class="px-4 py-2 rounded-xl bg-[#397F91] text-white text-xs font-bold">開始</button>
            <button onclick="App.resetPomo()" class="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold">重設</button>
          </div>
          <div class="mt-5 pt-4 border-t border-slate-100 w-full">
            <button id="btn-ocean-noise" onclick="App.toggleOceanBtn()" class="w-full py-2 rounded-xl bg-[#D7F2E9] text-[#1f4550] text-xs font-bold">🌊 開啟海浪白噪音</button>
          </div>
        </div>
      </div>
    `);
  },

  startBreathing() {
    if (this.breathTimer) { clearInterval(this.breathTimer); this.breathTimer = null; }
    const orb = document.getElementById('breath-orb');
    let sec = 0;
    const step = () => {
      if (!orb) return;
      const phase = sec % 14;
      if (phase < 4) {
        orb.textContent = `吸氣 (${4 - phase})`;
        orb.style.transform = 'scale(1.32)';
        orb.style.backgroundColor = 'rgba(101,184,179,0.55)';
      } else if (phase < 8) {
        orb.textContent = `屏息 (${8 - phase})`;
        orb.style.transform = 'scale(1.32)';
        orb.style.backgroundColor = 'rgba(233,191,101,0.45)';
      } else {
        orb.textContent = `吐氣 (${14 - phase})`;
        orb.style.transform = 'scale(0.95)';
        orb.style.backgroundColor = 'rgba(165,220,210,0.65)';
      }
      sec++;
    };
    step();
    this.breathTimer = setInterval(step, 1000);
  },

  startPomo() {
    if (this.pomoTimer) return;
    this.pomoTimer = setInterval(() => {
      this.pomoSec = Math.max(0, this.pomoSec - 1);
      const el = document.getElementById('pomo-disp');
      if (el) el.textContent = `${String(Math.floor(this.pomoSec / 60)).padStart(2, '0')}:${String(this.pomoSec % 60).padStart(2, '0')}`;
      if (this.pomoSec === 0) {
        clearInterval(this.pomoTimer);
        this.pomoTimer = null;
        AudioFX.play('ok');
        this.toast('專注時間結束，起來伸展一下吧！');
      }
    }, 1000);
  },

  resetPomo() {
    if (this.pomoTimer) { clearInterval(this.pomoTimer); this.pomoTimer = null; }
    this.pomoSec = 1500;
    const el = document.getElementById('pomo-disp');
    if (el) el.textContent = '25:00';
  },

  toggleOceanBtn() {
    const active = !!AudioFX.oceanNode;
    const now = AudioFX.toggleOcean(!active);
    const btn = document.getElementById('btn-ocean-noise');
    if (btn) btn.textContent = now ? '🔇 關閉海浪白噪音' : '🌊 開啟海浪白噪音';
  },

  openSettings() {
    const s = DB.data.settings;
    const p = DB.data.profile;
    this.openModal('⚙️ 個人設定與資料管理', '資料庫：pharmacy_archipelago_db_v2（保留舊版 v1）', `
      <form onsubmit="App.saveSettings(event)" class="bg-white rounded-2xl p-4 border border-slate-200 space-y-3 text-xs mb-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div><label class="font-bold block mb-1">冒險者暱稱</label><input name="nickname" value="${escapeHtml(p.nickname)}" class="w-full p-2 rounded-xl border border-slate-200" /></div>
          <div><label class="font-bold block mb-1">目標國考日期（倒數）</label><input type="date" name="targetExamDate" value="${escapeHtml(p.targetExamDate || '')}" class="w-full p-2 rounded-xl border border-slate-200" /></div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div><label class="font-bold block mb-1">3D 畫質</label>
            <select name="quality" class="w-full p-2 rounded-xl border border-slate-200">
              <option value="high" ${s.quality === 'high' ? 'selected' : ''}>高畫質（高解析度＋陰影）</option>
              <option value="standard" ${s.quality === 'standard' ? 'selected' : ''}>標準（推薦）</option>
              <option value="low" ${s.quality === 'low' ? 'selected' : ''}>省電（行動裝置）</option>
            </select>
          </div>
          <div class="flex flex-col justify-center gap-2 pt-3">
            <label class="flex items-center gap-2"><input type="checkbox" name="sound" ${s.sound ? 'checked' : ''} /> <span>啟用互動音效</span></label>
            <label class="flex items-center gap-2"><input type="checkbox" name="showLabels" ${s.showLabels ? 'checked' : ''} /> <span>顯示 3D 島嶼標籤</span></label>
            <label class="flex items-center gap-2"><input type="checkbox" name="previewUnlockAll" ${s.previewUnlockAll ? 'checked' : ''} /> <span>導覽預覽：暫時解鎖所有輔助島</span></label>
          </div>
        </div>
        <button type="submit" class="px-4 py-2 rounded-xl bg-[#397F91] text-white font-bold">儲存設定</button>
      </form>
      <div class="bg-white rounded-2xl p-4 border border-slate-200 space-y-2.5 text-xs">
        <div class="font-extrabold text-sm text-[#1f4550]">💾 JSON 備份與匯入</div>
        <div class="flex flex-wrap gap-2">
          <button onclick="App.exportJSON()" class="px-4 py-2 rounded-xl bg-[#65B8B3] text-white font-bold">匯出 JSON 備份</button>
          <label class="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold cursor-pointer">匯入 JSON 備份<input type="file" accept=".json" class="hidden" onchange="App.importJSON(event)" /></label>
          <button onclick="App.confirmReset()" class="px-4 py-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 font-bold">重設 v2 進度</button>
        </div>
      </div>
    `);
  },

  saveSettings(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    DB.data.profile.nickname = String(fd.get('nickname') || '').trim() || '藥學島冒險者';
    DB.data.profile.targetExamDate = fd.get('targetExamDate') || '';
    DB.data.settings.quality = fd.get('quality');
    DB.data.settings.sound = !!fd.get('sound');
    DB.data.settings.showLabels = !!fd.get('showLabels');
    DB.data.settings.previewUnlockAll = !!fd.get('previewUnlockAll');
    DB.save();
    World3D.applyQuality();
    this.toast('設定已儲存！');
    this.closeModal();
  },

  exportJSON() {
    const blob = new Blob([JSON.stringify(DB.data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `pharmacy-archipelago-backup-${todayStr()}.json`;
    a.click();
    this.toast('已匯出 JSON 備份檔');
  },

  importJSON(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (!parsed || typeof parsed !== 'object') throw new Error('格式錯誤');
        DB.data = Object.assign(DB.defaultState(), parsed);
        DB.data.profile = Object.assign(DB.defaultState().profile, parsed.profile || {});
        DB.data.settings = Object.assign(DB.defaultState().settings, parsed.settings || {});
        DB.save();
        this.toast('備份匯入成功！');
        this.openSettings();
      } catch (err) {
        this.toast('匯入失敗：無效的 JSON 檔案');
      }
    };
    reader.readAsText(file);
  },

  async openElectiveBoat(courseId = 'all') {
    this._electiveCourse = courseId;
    if (!this._electiveData) {
      try {
        const res = await fetch('./data/elective-packs.json', { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        this._electiveData = await res.json();
      } catch (e) {
        this.openModal('⛵ 段考練習小船', '題包載入失敗', `
          <div class="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
            找不到 <b>data/elective-packs.json</b>，或 JSON 格式有誤（例如多了一個逗號）。
          </div>
        `);
        return;
      }
    }
    this.renderElectiveList();
  },

  renderElectiveList() {
    const data = this._electiveData;
    const active = this._electiveCourse;
    const courses = data.courses || [];
    const allQ = data.questions || [];
    const qs = allQ.filter(q => active === 'all' || q.courseId === active);

    const pills = [
      `<button onclick="App.openElectiveBoat('all')" class="px-3 py-1.5 rounded-full text-xs font-bold border ${active === 'all' ? 'bg-[#397F91] text-white border-[#397F91]' : 'bg-white text-slate-600 border-slate-200'}">全部 (${allQ.length})</button>`,
      ...courses.map(c => {
        const cnt = allQ.filter(q => q.courseId === c.id).length;
        return `<button onclick="App.openElectiveBoat('${escapeHtml(c.id)}')" class="px-3 py-1.5 rounded-full text-xs font-bold border ${active === c.id ? 'bg-[#397F91] text-white border-[#397F91]' : 'bg-white text-slate-600 border-slate-200'}">${escapeHtml(c.label)} (${cnt})</button>`;
      })
    ].join('');

    const cards = qs.map((q, idx) => `
      <div class="bg-white rounded-2xl p-4 border border-slate-200 mb-3 text-xs" data-el-card="${idx}">
        <div class="text-[10px] text-slate-400 mb-1">來源：${escapeHtml(q.source || 'NotebookLM')}</div>
        <div class="font-bold text-sm text-slate-800 mb-3">${idx + 1}. ${escapeHtml(q.stem)}</div>
        <div class="space-y-1.5">
          ${(q.options || []).map((opt, oi) => `
            <button data-oi="${oi}" onclick="App.checkElectiveAns(this, ${idx}, ${oi}, ${q.answer}, 'el-exp-${idx}')" class="w-full text-left p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 transition">
              ${escapeHtml(opt)}
            </button>
          `).join('')}
        </div>
        <div id="el-exp-${idx}" class="hidden mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 leading-relaxed">
          <b>解析：</b>${escapeHtml(q.explanation || '尚未提供解析')}
        </div>
      </div>
    `).join('') || '<div class="text-xs text-slate-500 p-4 text-center">這個科目目前還沒有題目。</div>';

    this.openModal('⛵ 段考練習小船（不計分）', `最後更新：${escapeHtml(data.updatedAt || '未知')}｜共 ${qs.length} 題`, `
      <div class="flex flex-wrap gap-1.5 mb-4">${pills}</div>
      <div>${cards}</div>
    `);
  },

  checkElectiveAns(btn, cardIdx, pickedIdx, answerIdx, expId) {
    const card = btn.closest(`[data-el-card="${cardIdx}"]`);
    if (!card) return;
    const buttons = card.querySelectorAll('button[data-oi]');
    buttons.forEach(b => {
      b.disabled = true;
      b.classList.remove('hover:bg-slate-50', 'border-slate-200');
      const oi = Number(b.dataset.oi);
      if (oi === answerIdx) {
        b.classList.add('bg-emerald-50', 'border-emerald-500', 'text-emerald-900', 'font-bold');
      } else if (oi === pickedIdx) {
        b.classList.add('bg-rose-50', 'border-rose-400', 'text-rose-900', 'font-bold');
      } else {
        b.classList.add('border-slate-200', 'opacity-60');
      }
    });
    AudioFX.play(pickedIdx === answerIdx ? 'ok' : 'err');
    const exp = document.getElementById(expId);
    if (exp) exp.classList.remove('hidden');
  },

  /* ========== 🧬 藥理學受體分類小船（獨立不計分） ========== */
  openReceptorBoat(topicId = null) {
    if (topicId) this._receptorActive = topicId;
    const topic = RECEPTOR_TOPICS.find(t => t.id === this._receptorActive) || RECEPTOR_TOPICS[0];
    this._receptorActive = topic.id;
    const qs = RECEPTOR_QUESTIONS.filter(q => q.topicId === topic.id);

    const pills = RECEPTOR_TOPICS.map(t => {
      const cnt = RECEPTOR_QUESTIONS.filter(q => q.topicId === t.id).length;
      const active = t.id === topic.id;
      return `<button onclick="App.openReceptorBoat('${t.id}')" class="px-2.5 py-1.5 rounded-full text-[11px] font-bold border transition ${active ? 'bg-[#6E8296] text-white border-[#6E8296]' : 'bg-white text-slate-600 border-slate-200 hover:border-[#6E8296]'}">${escapeHtml(t.num)} ${escapeHtml(t.badge)} (${cnt})</button>`;
    }).join('');

    const notesHtml = topic.keyNotes?.length ? `
      <div class="mb-4 rounded-2xl border border-[#E5D49B] bg-[#FBF6E6] overflow-hidden text-xs">
        <button onclick="App._receptorNotesOpen=!App._receptorNotesOpen;App.openReceptorBoat()" class="w-full px-4 py-2.5 flex items-center justify-between font-bold text-[#6B551A]">
          <span>★ 重點速記（${escapeHtml(topic.title)}）</span>
          <span>${this._receptorNotesOpen ? '收起 ▲' : '展開 ▼'}</span>
        </button>
        ${this._receptorNotesOpen ? `<ul class="px-5 pb-3 pt-1 space-y-1 text-[#4A3D17] list-disc border-t border-dashed border-[#E5D49B]">${topic.keyNotes.map(n => `<li>${escapeHtml(n)}</li>`).join('')}</ul>` : ''}
      </div>` : '';

    const answeredCnt = qs.filter(q => this._receptorAns[q.id]).length;
    const correctCnt = qs.filter(q => this._receptorAns[q.id] && q.answer.includes(this._receptorAns[q.id])).length;

    const cardsHtml = qs.map((q, idx) => {
      const chosen = this._receptorAns[q.id];
      const isAnswered = !!chosen;
      const isCorrect = isAnswered && q.answer.includes(chosen);
      const ansLabel = q.answer.join(' / ');
      const optsHtml = ['A', 'B', 'C', 'D'].map(letter => {
        let cls = 'bg-[#FAF9F6] border-slate-200 hover:border-[#6E8296] text-slate-800';
        if (isAnswered) {
          if (q.answer.includes(letter)) cls = 'bg-emerald-50 border-emerald-500 text-emerald-900 font-bold';
          else if (chosen === letter && !isCorrect) cls = 'bg-rose-50 border-rose-400 text-rose-900 font-bold';
          else cls = 'bg-[#FAF9F6] border-slate-200 opacity-60';
        }
        return `<button ${isAnswered ? 'disabled' : ''} onclick="App.answerReceptor('${q.id}','${letter}')" class="w-full text-left p-2.5 rounded-xl border transition text-xs"><span class="font-bold text-[#4F6377] mr-1.5">(${letter})</span>${escapeHtml(q.options[letter] || '')}</button>`;
      }).join('');

      const fbHtml = isAnswered ? `
        <div class="mt-3 rounded-xl overflow-hidden border border-slate-200 text-xs">
          <div class="px-3.5 py-2 font-bold ${isCorrect ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'}">
            ${isCorrect ? '✔ 答對了！' : '✘ 答錯了！'} 正確答案：(${escapeHtml(ansLabel)})
          </div>
          <div class="px-3.5 py-2.5 bg-[#FCFBF8] text-slate-700 leading-relaxed">
            <b class="text-[#4F6377]">解析：</b>${escapeHtml(q.explanation)}
          </div>
        </div>` : '';

      return `
        <div class="bg-white rounded-2xl p-4 border border-slate-200 mb-3 text-xs">
          <div class="flex items-center justify-between gap-2 mb-2">
            <div class="flex items-center gap-1.5">
              <span class="px-2 py-0.5 rounded bg-[#E9EEF2] text-[#4F6377] font-bold">Q${q.origNum ?? (idx + 1)}</span>
              <span class="px-2 py-0.5 rounded bg-slate-100 text-slate-500 text-[10px]">${escapeHtml(q.year)}</span>
              ${q.answer.length > 1 ? '<span class="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">雙答皆對</span>' : ''}
            </div>
            ${isAnswered ? `<button onclick="delete App._receptorAns['${q.id}'];App.openReceptorBoat()" class="text-[10px] text-slate-500 underline">重作此題</button>` : ''}
          </div>
          <div class="font-bold text-sm text-slate-800 mb-3 leading-relaxed">${escapeHtml(q.stem)}</div>
          <div class="space-y-1.5">${optsHtml}</div>
          ${fbHtml}
          <textarea oninput="App.saveReceptorNote('${q.id}', this.value)" placeholder="寫下你的筆記（自動儲存）…" rows="1" class="mt-2.5 w-full p-2 rounded-lg border border-slate-200 bg-[#FAF9F6] text-[11px] focus:outline-none focus:border-[#6E8296]">${escapeHtml(this._receptorNotes[q.id] || '')}</textarea>
        </div>`;
    }).join('');

    this.openModal(
      '🧬 藥理受體分類小船（Ch.11 心血管）',
      `停泊於藥理學島旁｜${topic.num} ${topic.title}｜進度 ${answeredCnt}/${qs.length}（答對 ${correctCnt}）`,
      `
        <div class="flex flex-wrap gap-1.5 mb-3">${pills}</div>
        <div class="flex items-center justify-between flex-wrap gap-2 mb-3 text-[11px] text-slate-500">
          <span>代表藥物：<b class="text-slate-700">${escapeHtml(topic.drugs)}</b></span>
          <button onclick="App.resetReceptorTopic('${topic.id}')" class="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50">重設本主題作答</button>
        </div>
        ${notesHtml}
        <div>${cardsHtml}</div>
      `
    );
  },

  answerReceptor(qId, letter) {
    const q = RECEPTOR_QUESTIONS.find(x => x.id === qId);
    if (!q) return;
    this._receptorAns[qId] = letter;
    AudioFX.play(q.answer.includes(letter) ? 'ok' : 'err');
    this.openReceptorBoat();
  },

  resetReceptorTopic(topicId) {
    RECEPTOR_QUESTIONS.filter(q => q.topicId === topicId).forEach(q => delete this._receptorAns[q.id]);
    this.openReceptorBoat();
    this.toast('已重設本受體主題作答');
  },

  saveReceptorNote(qId, val) {
    this._receptorNotes[qId] = val;
    try {
      localStorage.setItem(RECEPTOR_NOTES_KEY, JSON.stringify(this._receptorNotes));
    } catch (e) {}
  },

  confirmReset() {
    this.confirm('重設 v2 學習進度', '確定要清除 pharmacy_archipelago_db_v2 的學習紀錄嗎？（舊版 v1 資料不會被刪除）', () => {
      DB.data = DB.defaultState();
      DB.save();
      this.toast('已重設 v2 進度');
      this.closeModal();
    });
  }
};

// 掛載至全域供 index.html 內的 inline onclick 事件呼叫
window.App = App;
window.DB = DB;

window.addEventListener('DOMContentLoaded', () => App.init());
