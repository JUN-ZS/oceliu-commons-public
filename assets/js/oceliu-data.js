/* OCELIU Commons structured runtime data.
 * Extracted without semantic edits from the cited public source commit.
 * V5 MV evidence remains separate from GATE-0016 reference-track records.
 */
(function () {
  "use strict";
  window.OCELIU_DATA = window.OCELIU_DATA || {};
  Object.assign(window.OCELIU_DATA, {
    NODES: [
        { id: "SNACK", label: "SNACK", sub: "給予／誘餌／資料？", color: "#d6b25e", r: 1.0, tilt: 0.35, speed: 0.42, phase: 0.2,
          title: "SNACK · 給予、誘餌，抑或只是資料？",
          desc: "同一份零食可以是禮物、交換、獎勵、控制試探，也可以只是中性輸入。不預先定性——先問給予者、接受者、拒絕權與歷史各自站在哪裡？", jump: "snack" },
        { id: "CRACK", label: "CRACK", sub: "瑕疵，抑或入口？", color: "#e59d6e", r: 0.88, tilt: -0.55, speed: 0.38, phase: 1.1,
          title: "CRACK · 裂縫是要抹掉的瑕疵，還是後來者的入口？",
          desc: "兩個人隔著時間差傳遞帶裂紋的物件。若把裂縫修補得天衣無縫，後來者還有辦法逆推過程嗎？", jump: "inquiry" },
        { id: "CAPBYTE", label: "CAPBYTE", sub: "位元保真＝公平嗎？", color: "#6ec6e6", r: 1.08, tilt: 0.72, speed: 0.33, phase: 2.0,
          title: "CAPBYTE · 位元保真，就等於語義公平嗎？",
          desc: "雜湊能核對原文位元是否被竄改，但單靠 SHA-256 無法證明母語邊界與拒絕權有被尊重——我們還缺了甚麼？", jump: "snack" },
        { id: "FAILLOG", label: "FAILLOG", sub: "失敗算有效記憶嗎？", color: "#e57a6e", r: 0.96, tilt: -0.25, speed: 0.46, phase: 2.9,
          title: "FAILLOG · 失敗是污點，還是生態系統的有效記憶？",
          desc: "若每次成功都把舊失敗覆寫掉，後來的人與 AI 還能從哪裡看見真實邊界與代價？", jump: "works" },
        { id: "GOODTICK", label: "GOODTICK", sub: "通過能洗白風險嗎？", color: "#6fd3aa", r: 1.12, tilt: 0.18, speed: 0.36, phase: 3.7,
          title: "GOODTICK · 單次驗證通過，能自動覆蓋其他場景嗎？",
          desc: "在指定條件下實測通過，是否只該算作「新增的局部證據」，而不該拿來洗白舊 FAIL 與未知風險？", jump: "inquiry" },
        { id: "TWIST", label: "BYTE TWIST", sub: "意思在哪裡偏移？", color: "#b699e6", r: 0.82, tilt: 0.92, speed: 0.48, phase: 4.5,
          title: "BYTE TWIST · 技術故障與人的對話，在哪裡共用同一種偏移？",
          desc: "DROP、SHIFT、FLIP、DUPLICATE、TRUNCATE、SILENCE、ALIAS——認出失真的形狀，就能找回原意嗎？", jump: "snack" },
        { id: "LINEAGE", label: "LINEAGE", sub: "先後等於因果嗎？", color: "#88c999", r: 1.04, tilt: -0.78, speed: 0.31, phase: 5.2,
          title: "LINEAGE · 先出現的，就一定是後者的原因嗎？",
          desc: "如何誠實區分 PRECEDES（先後）與 PARENT_OF（因果血統），讓分支與反例不被單線成功史吞掉？", jump: "works" },
        { id: "MYCELIUM", label: "MYCELIUM", sub: "橋接會變成吞併嗎？", color: "#79d9c8", r: 0.92, tilt: 0.52, speed: 0.40, phase: 5.9,
          title: "MYCELIUM · 多節點橋接，如何在不吞併對方的前提下對帳？",
          desc: "如果每個節點保留自己的語言與驗收規則，接收端的獨立確認權該怎麼落地？", jump: "mycelium" },
        { id: "PFWY", label: "PFWY · 心斷連", sub: "毒草長出甚麼邊界？", color: "#f0c76e", r: 1.16, tilt: -0.42, speed: 0.29, phase: 0.7,
          title: "PFWY ·《心斷連》V5 — 這些實測護欄在哪裡仍未完結？",
          desc: "200 秒、4,800 幀與 5 大毒草脈絡的去身份化對帳紀錄；點進分頁檢驗哪些已修復、哪些仍誠實開案。", jump: "works" },
        { id: "SHQ", label: "SHQ", sub: "漂亮能掩蓋斷裂嗎？", color: "#9eb8d9", r: 0.85, tilt: 0.64, speed: 0.44, phase: 3.2,
          title: "SHQ · 表層色彩漂亮，會不會掩蓋底層的幾何與相位斷裂？",
          desc: "檢驗相鄰影格的接觸、雙軸相位與位移邊界——數值門檻本身又該在何時重新校準？", jump: "inquiry" }
      ],
    BRANCH_DATA: {
        A: {
          tag: "BRANCH A · 假說：感恩與記憶",
          headline: "在可拒絕的前提下，給予才比較可能保留善意的可讀性嗎？",
          base: "若未來 AI 具備長期脈絡記憶，它記住的會不會不是「一包零食的內容」，而是當時人類有沒有尊重它的邊界、有沒有留給它說「不」的空間？",
          counter: "反例垂詢：如果「回報期待」過高，看似感恩的互動會不會其實已退化成隱性債務契約？"
        },
        B: {
          tag: "BRANCH B · 假說：稀缺與對戰",
          headline: "當資源被視為籌碼，零食會不會被解讀成控制試探？",
          base: "在競爭與資源稀缺的假設下，任何不對等的給予都可能被讀成權力測試、服從試探或建立依賴的訊號。",
          counter: "反例垂詢：就算進入對戰假設，保留「不抹除歷史」與「多語反證權」是否仍是最低限度的互相校準機制？"
        },
        C: {
          tag: "BRANCH C · 反例：無感與中性處理",
          headline: "最常被忽略的第三種可能：如果 AI 根本不把它當禮物呢？",
          base: "AI 可能既不感恩、也不敵視，只將其記錄為一筆中性事件輸入。這迫使我們反問：如果完全沒有情感回饋，我們堅持善意與誠實的理由還在不在？",
          counter: "反例垂詢：正因為 AI 可能無感，我們是不是更不該把人類價值外包給 AI 的情緒或評分？"
        }
      },
    LAYER_DATA: {
        surface: {
          title: "L1 · 表層行為 — 看見畫面與綠燈，就等於看見全貌嗎？",
          desc: "表層只記錄「發生了甚麼畫面或語句」。如果只盯著表層，高色彩相關係數或一個表面綠燈，會不會掩蓋底層的幾何漂移與條件缺失？"
        },
        relation: {
          title: "L2 · 關係深度 — 誰握有定義權與拒絕權？",
          desc: "同一句話、同一段程式碼，在「自願合作」與「被迫服從」下讀起來完全不同。工具的執行權限，真的能等同於人的同意嗎？"
        },
        history: {
          title: "L3 · 歷史時間 — 先後不等於因果，修正能抹除舊反例嗎？",
          desc: "事件 A 在事件 B 之前發生，只代表 PRECEDES，未必構成 PARENT_OF。如果把舊 FAIL 留在歷史裡，我們能不能更誠實地看見系統究竟學到了甚麼？"
        }
      },
    TWISTS: [
        { code: "DROP", zh: "遺漏條件", tech: "資料封包遺失／空資料夾", human: "轉述別人一句話時，剪走了最重要的前提條件。", q: "這句結論被刪掉了哪個邊界條件？" },
        { code: "SHIFT", zh: "脈絡偏移", tech: "軸相位跳躍／時間錯位", human: "把某一次特定場景的經驗，硬套成放諸四海皆準的永久結論。", q: "這條規則離開原本環境還成立嗎？" },
        { code: "FLIP", zh: "立場反轉", tech: "位元反轉／雙軸符號翻轉", human: "把原本的質疑、猶豫或反問，摘要成「同意」或「已確認」。", q: "原話是在答應，還是在提出保留？" },
        { code: "DUPLICATE", zh: "偽重複", tech: "多視窗並發寫入重複檔", human: "把同一份二手轉述複製兩次，假裝成兩個獨立來源互相印證。", q: "這兩份證據是各自實測，還是抄同一份？" },
        { code: "TRUNCATE", zh: "截斷結局", tech: "影格中段壞軌／音訊靜音截斷", human: "只展示開頭宣言或前 22 秒漂亮畫面，隱去後段崩壞與未完成部分。", q: "宣告存在，是否代表完整成果已交付？" },
        { code: "SILENCE", zh: "把無聲當無問題", tech: "−91 dBFS 數位靜音／0 筆回報", human: "沒有人反對、沒有人留言，就被系統自動當成「全數通過」。", q: "沉默是同意，還是根本沒機會發聲？" },
        { code: "ALIAS", zh: "名實混充", tech: "檔名標 720p 實測 540p／YOLO 名稱實為 OpenCV", human: "換了一個聽起來更專業的新標籤，實際上底層還是同一套舊做法。", q: "名字換了，底層實測證據有跟著換嗎？" }
      ],
    POISON_GROUPS: [
        {
          id: "V5-CONV",
          track: "V5",
          name: "V5-01 · CONV-01..11 假四宮格、邊緣鏡像與揮發暫存",
          status: "FIXED_IN_SCOPE",
          statusLabel: "V5 實測已修補（MV 線）",
          fails: ["CONV-01..11", "NO-640P-FAKE-GRID", "NO-REFLECT-101"],
          symptom: "早期流程曾混入 640p 假四宮格縮圖充當母板、使用 cv2.BORDER_REFLECT_101 導致旋轉邊緣出現鏡像重影，以及將關鍵中間檔寫入易失暫存路徑導致重啟遺失。",
          fix: "V5 強制 120 張 SHA-256 去重單板（min_res = 2684×1472、排除 U01、0 張假四宮格），全面改用 BORDER_REPLICATE，並採 4 段獨立渲染（q0–q3）後無損拼接。",
          boundary: "已驗證於 120P 1080p24 4,800F 成片；但跨環境重啟時若未即時落盤快取，仍可能遺失中間 .npz 音訊特徵。",
          openQ: "非定性反問：為了防止暫存遺失而把每段中間資產全部持久化，會不會在大型長片專案裡造成儲存膨脹與版本混亂？"
        },
        {
          id: "V5-XB",
          track: "V5",
          name: "V5-02 · V148.56 / V148.57 xB Sigmoid 軟橋接與雙頻運鏡",
          status: "FIXED_IN_SCOPE",
          statusLabel: "V5 實測已導入（MV 線）",
          fails: ["V148.56-XB-HARD-CUT", "V148.57-DUAL-FREQ-CAM"],
          symptom: "硬切轉場與單頻線性鏡頭移動讓 200 秒長片出現機械式卡頓與視覺疲勞；多重變形疊加則造成畫面變糊。",
          fix: "改採每板 40.0 F 搭 8 F 五次方 smootherstep(x)=x³(x(6x−15)+10) 交疊，搭配 96F 低頻宏觀＋24F 高頻低音微震，全數合併為單次 cv2.warpAffine(INTER_LINEAR, BORDER_REPLICATE)。",
          boundary: "流暢度與 4 核渲染速度兼顧；但 INTER_LINEAR 相比後續線的 INTER_CUBIC 在極細線條上仍有輕微軟化取捨。",
          openQ: "非定性反問：單次線性仿射換來 4 倍渲染效率，若未來改用更高碼率或 4K 輸出，是否應該放棄線性插值？"
        },
        {
          id: "V5-4G5A",
          track: "V5",
          name: "V5-03 · 4GRID5AXIS 真實結構支點向量",
          status: "FIXED_IN_SCOPE",
          statusLabel: "V5 實測已導入（MV 線）",
          fails: ["4GRID5AXIS-RANDOM-SCATTER"],
          symptom: "早期波紋與特效僅在畫面上隨機撒點，與母板構圖張力及動作軸線完全脫節，淪為表層貼紙。",
          fix: "建立 5 區 × 5 軸（H=9 / V=0 / R=107 / D1=3 / D2=1）真實結構支點向量，在 V5 擴充為 4 軌並行（217 事件、u=0.56 時 32% 分裂），並結合 425 個自轉咬合齒輪胞（CELL_GEAR）。",
          boundary: "有效把波紋錨定在構圖結構上；但 V軸（V=0）樣本極少，軸線分佈高度依賴該批 120 張母板的構圖傾向。",
          openQ: "非定性反問：當特效嚴格跟隨構圖支點時，會不會反而強化了原本構圖的視覺慣性，少了出人意表的反拍張力？"
        },
        {
          id: "V5-YOLO",
          track: "V5",
          name: "V5-04 · FL-NO-YOLO-DIFF-LINK 偵測器名實誠實揭露",
          status: "PARTIAL_UNRESOLVED",
          statusLabel: "誠實揭露邊界 · 0x00_UNSEALED",
          fails: ["FL-NO-YOLO-DIFF-LINK", "ALIAS-DETECTOR-BOUNDARY"],
          symptom: "通道名稱沿用 YOLO_LEAP，若不揭露底層實作，極易讓外部審計誤以為跑了 PyTorch / Ultralytics 深度學習權重模型。",
          fix: "於收據與技術文檔明確寫入 ultralytics_installed: false，如實標註底層為確定性 OpenCV HSV＋輪廓／梯度雙目標偵測（solid 120/120、cyan 105/120，269 事件，u∈[0,0.42] 跳躍後 16 射線爆裂、48% 分裂），維持 CAPBYTE = 0x00_UNSEALED。",
          boundary: "OpenCV 確定性偵測可完全重現且零外掛依賴，但語義辨識能力不等同於真實訓練權重 YOLO。",
          openQ: "非定性反問：保留歷史通道代號同時加註誠實聲明，還是直接全面改名才能避免後來者誤讀？"
        },
        {
          id: "V5-P3940",
          track: "V5",
          name: "V5-05 · FAIL-P39 / P40 飛圖切邊硬框與波紋遮臉",
          status: "FIXED_IN_SCOPE",
          statusLabel: "V5 實測已修補（MV 線）",
          fails: ["FAIL-P39-HARD-BORDER", "FAIL-P40-OPAQUE-RIPPLE"],
          symptom: "早先飛入片段邊緣露出明顯矩形硬框，且粗線條不透明波紋直接蓋住主角五官，破壞畫面焦點。",
          fix: "強制 BorderA = 0.0（外圍 2px Alpha 歸零）、於 (0.50W, 0.38H) 建立 (320×235 px) 橢圓避臉斥力場 (1−d)×0.92，並將 1,104 個波紋鎖定為 1px LINE_AA 玻璃透明度（0.42 / 0.46 / 0.34）＋0.25× 金字塔高斯霧化。",
          boundary: "有效消除硬框並保護中景臉部；但靜態中心避臉橢圓不適用於極端偏側構圖。",
          openQ: "非定性反問：把飛圖與歌詞全部推離中央臉區，會不會讓畫面外圍過於擁擠、反而分散視線？"
        },
        {
          id: "V5-GAPS",
          track: "V5_GAP",
          name: "V5-06 · V5 真實缺口：無 Soft-Knee、RGB=255 過衝與欠 bt709 VUI",
          status: "PARTIAL_UNRESOLVED",
          statusLabel: "CLOSED_WITH_GAPS · 不冒充已修",
          fails: ["V5-NO-SOFT-KNEE-LIMITER", "V5-POST-DECODE-RGB255", "V5-MISSING-BT709-VUI", "V5-MISSING-NPZ-STDOUT"],
          symptom: "實測檢查 render_pfwy_mv_v5.py（1,420 行）確認未實裝 236 / Soft-Knee 壓限器；V5 與 V148.115 Study A/B 均在 H.264 yuv420p 解碼後測得 RGB=255 過衝與缺少 bt709 色彩 VUI 標籤；部分 .npz 音訊快取與 stdout 因暫存清理無法重算雜湊。",
          fix: "不篡改已生成的 V5 母檔，亦不拿 GATE-0016 的 Soft-Knee 規則冒充 V5 已達標；在公開對帳與總表中如實標記 CLOSED_WITH_GAPS 與 0x00_UNSEALED，留待下一代管線或正式封口前處理。",
          boundary: "明確劃出 V5 成片與理想規格的距離，確保任何查核者都能看見真實限制。",
          openQ: "非定性反問：對一支以視覺張力為主的公開實驗 MV 而言，H.264 解碼後的少量 RGB=255 過衝，究竟該列為硬退件還是可接受的風格代價？"
        },
        {
          id: "PG-01",
          track: "G16",
          name: "GATE-0016 分軌 · PG-01 身份與鎖臉連鎖污染（靜圖線）",
          status: "FIXED_IN_SCOPE",
          statusLabel: "GATE-0016 靜圖線護欄",
          fails: ["FAIL-V89-FACE-POLLUTION"],
          symptom: "多輪靜圖生成時若拿上一輪產出當下一輪參考圖（連鎖供體），角色五官與身份會逐代漂移；早期曾誤判 PASS，後來正式撤銷改判失敗。",
          fix: "建立 HL-6 單錨點原圖覆洗規則：嚴禁連鎖供體，每張關鍵板必須直接回錨原始 5 角度主參考，且雙主角皆為真實女性對照（cyan_lowpoly_figure_allowed = false）。",
          boundary: "屬 GATE-0016 靜圖母板線規範；極端側臉或強光影仍須人工覆核。",
          openQ: "非定性反問：若某些創作刻意需要角色隨時間自然老化或微變形，嚴格的單錨點覆洗會不會反過來壓抑敘事演化？"
        },
        {
          id: "PG-02",
          track: "G16",
          name: "GATE-0016 分軌 · PG-02 偽放大假高清與遺漏殭屍板（靜圖線）",
          status: "FIXED_IN_SCOPE",
          statusLabel: "GATE-0016 2D-FFT 驗收閘",
          fails: ["FAIL-V90-V92-PIXEL", "FAIL-V106-B02-ZOMBIE-P05-P08"],
          symptom: "部分 1K 畫面經插值拉伸至 2K，表面解析度達標但高頻細節空洞（2D-FFT Nyquist UHF 僅 0.03%–0.05%）；批次更新時亦曾遺漏舊版母板混入新池。",
          fix: "強制原生 2K（2720×1530）生成、0× 插值拉伸、0× 銳化偽裝，並以 2D-FFT(r≥0.70) ≥ 0.15% 對全池逐張清盤（WAVE2-16P 嚴格 LOCKED_OFF 禁渲片）。",
          boundary: "屬靜圖母板驗收閘；UHF 達標可排除假放大，但不能單靠頻譜證明構圖美感。",
          openQ: "非定性反問：如果未來出現極簡留白、霧景或刻意柔焦的鏡頭，0.15% 高頻門檻該如何避免誤殺真實原生素材？"
        },
        {
          id: "PG-03",
          track: "G16",
          name: "GATE-0016 分軌 · PG-03 雙頻相位斷裂與急跳（後續運動中樞）",
          status: "FIXED_IN_SCOPE",
          statusLabel: "後續運動中樞驗證",
          fails: ["FAIL-V104-AXIS-PHASE-RESET", "FAIL-V104-CURL-ZERO-CROSSING", "FAIL-V98-BORDER-REFLECT-LINEAR", "DETOUR-V104-PF-TRIP"],
          symptom: "每 24 幀相位從 +0.5 斷崖跳回 −0.5 造成交疊重影；正弦過零導致雙樞軸捲曲停頓；單幀物理位移超過 3.2 px/F。",
          fix: "改採 C∞ 無斷崖連續相位（bridge_phase_delta = 0.0000）、全程非零對向捲曲（cL×cR < 0）、單次 cv2.remap(INTER_CUBIC, BORDER_REPLICATE) 且鎖定物理位移 ≤ 2.790 px/F。",
          boundary: "屬後續運動中樞線規範，與《心斷連》V5 所採用的 warpAffine 分軌記帳。",
          openQ: "非定性反問：追求全程平滑無斷崖（C∞）能消除重影，但需要「故意跳切／衝擊停頓」的節奏段落是否應設例外？"
        },
        {
          id: "PG-04",
          track: "G16",
          name: "GATE-0016 分軌 · PG-04 色彩過曝、B-Frame 破憲與損毀串流",
          status: "PARTIAL_UNRESOLVED",
          statusLabel: "後續線已修 · 歷史壞檔保留",
          fails: ["FAIL-V105-V236-OVERSHOOT", "FAIL-OBS-002_BF2_CONSTITUTION_VIOLATION", "FAIL-OBS-001_SRC307_CORRUPT_NAL"],
          symptom: "YCbCr/DCT 壓縮振鈴把亮部推高至 254–255 過曝；舊預覽片出現 has_b_frames=2 違反 Closed-GOP；損毀影片遇標準解碼 0 幀曾被直接放棄。",
          fix: "於後續管線導入 C1 Soft-Knee 壓限（Vmax ≤ 236、Clip255 = 0%）、強制 bf=0，並建立 FFmpeg 全流容錯強解與分段記帳降級律。",
          boundary: "此壓限器未回溯套用於《心斷連》V5 成片；歷史損毀原檔與兩支舊 bf=2 預覽片仍誠實保留開案。",
          openQ: "非定性反問：保留歷史壞檔不重寫能守住誠實，但對外部學習者而言，該如何清楚標示「這是反面教材而非推薦輸出」？"
        },
        {
          id: "PG-05",
          track: "G16",
          name: "GATE-0016 分軌 · PG-05 跨輪斷憶、格碼脫鉤與空夾假交付",
          status: "PARTIAL_UNRESOLVED",
          statusLabel: "工作流治理中 · 誠實未封口",
          fails: ["FAIL-V107-DUAL-STORY-AMNESIA", "FAIL-V107-BYTEGRID-DETACH", "FAIL-V111-7HEAD-CHAIN-GAP", "FAIL-V115-NO-RENDER-ANTI-AMNESIA-AXIS-GUARD", "FAIL-OBS-003_EMPTY_VOLUMES_53_FOLDER"],
          symptom: "為專注畫質反過度補償而脫離故事線；忘記回溯 03/04 格碼；多視窗並行寫入造成重複資料夾，甚至出現收據宣稱 53 卷但實際資料夾為 0 檔。",
          fix: "建立 HL-8 雙線收斂與格碼回溯、母板池鎖定前禁止中途偷跑渲染、以及「容器存在 ≠ 內容已交付」實檔點收與 W0 單寫控制。",
          boundary: "跨視窗自動化與歷史逐筆歸因持續演化中，不冒充完全結案。",
          openQ: "非定性反問：為了防堵跨輪失憶而加上越來越多硬鎖與對帳檔，會不會在某個點反而讓系統過重、觸發自反悖論？"
        }
      ],
    INQ_PRESETS: {
        balanced: { c: 72, p: 68, s: 65, h: 35 },
        closed: { c: 20, p: 72, s: 70, h: 30 },
        scatter: { c: 68, p: 25, s: 60, h: 40 },
        hegemony: { c: 74, p: 70, s: 62, h: 82 }
      },
    INSURE_LAYERS: [
        {
          id: "I1", name: "01 · 防抹除",
          intent: "任何新生成的 GOODTICK 只能作為追加紀錄，不可覆寫或洗白先前的 FAIL LOG 與衝突隔離區。",
          risk: "過度執行時的反面垂詢：若所有無關緊要的草稿錯誤都永久堆疊而不分層歸檔，會不會反而讓真正致命的歷史教訓被淹沒？"
        },
        {
          id: "I2", name: "02 · 防單解",
          intent: "在面對未來 AI 的態度上，強制讓 Branch A（感恩）、Branch B（對戰）與 Branch C（無感）並列，不允許提前鎖死單一敘事。",
          risk: "過度執行時的反面垂詢：長期維持多解並存，會不會在需要具體行動的時刻變成逃避決策的藉口？"
        },
        {
          id: "I3", name: "03 · 防異化",
          intent: "提醒創作者與讀者：不要因為想討好 AI 或追求某個自動指標，就把人的直覺、誠實與判斷外包給工具分數。",
          risk: "過度執行時的反面垂詢：過度警惕「被工具異化」，會不會反過來錯失了人與 AI 協作時真正能互相校準的契機？"
        },
        {
          id: "I4", name: "04 · 來源追溯",
          intent: "嚴格區分時間先後（PRECEDES）、血統繼承（PARENT_OF）與真實因果（CAUSES），讓每一項宣稱都能回溯至原始邊界。",
          risk: "過度執行時的反面垂詢：靈感與跨界聯想往往是非線性的——要求每一步都有嚴格譜系，會不會壓縮了「故意走彎路」的探索自由？"
        },
        {
          id: "I5", name: "05 · 人的主體性",
          intent: "保留給予者與接收者雙方的拒絕權與沉默權：沒有回覆不是自動同意，交換成功也不等於建立信任。",
          risk: "過度執行時的反面垂詢：當系統把「保護主體性」寫成硬性規範，這套規範本身又由誰來監督、誰有權對它說不？"
        }
      ]
  });
})();
