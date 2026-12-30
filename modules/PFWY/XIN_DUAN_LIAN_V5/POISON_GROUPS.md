# PFWY V5 / GATE-0016 — Poison Group Ledger

此文件是從公開執行資料 POISON_GROUPS 抽出的閱讀索引；執行來源仍是 assets/js/oceliu-data.js。文字保留原狀態名稱，不把分軌護欄當成 V5 已完成修補。

## V5-CONV — V5-01 · CONV-01..11 假四宮格、邊緣鏡像與揮發暫存

- Track: V5
- Status: FIXED_IN_SCOPE — V5 實測已修補（MV 線）
- FAIL references: CONV-01..11, NO-640P-FAKE-GRID, NO-REFLECT-101

**Observed symptom**

早期流程曾混入 640p 假四宮格縮圖充當母板、使用 cv2.BORDER_REFLECT_101 導致旋轉邊緣出現鏡像重影，以及將關鍵中間檔寫入易失暫存路徑導致重啟遺失。

**Recorded fix / guardrail**

V5 強制 120 張 SHA-256 去重單板（min_res = 2684×1472、排除 U01、0 張假四宮格），全面改用 BORDER_REPLICATE，並採 4 段獨立渲染（q0–q3）後無損拼接。

**Boundary**

已驗證於 120P 1080p24 4,800F 成片；但跨環境重啟時若未即時落盤快取，仍可能遺失中間 .npz 音訊特徵。

**Open question**

非定性反問：為了防止暫存遺失而把每段中間資產全部持久化，會不會在大型長片專案裡造成儲存膨脹與版本混亂？

## V5-XB — V5-02 · V148.56 / V148.57 xB Sigmoid 軟橋接與雙頻運鏡

- Track: V5
- Status: FIXED_IN_SCOPE — V5 實測已導入（MV 線）
- FAIL references: V148.56-XB-HARD-CUT, V148.57-DUAL-FREQ-CAM

**Observed symptom**

硬切轉場與單頻線性鏡頭移動讓 200 秒長片出現機械式卡頓與視覺疲勞；多重變形疊加則造成畫面變糊。

**Recorded fix / guardrail**

改採每板 40.0 F 搭 8 F 五次方 smootherstep(x)=x³(x(6x−15)+10) 交疊，搭配 96F 低頻宏觀＋24F 高頻低音微震，全數合併為單次 cv2.warpAffine(INTER_LINEAR, BORDER_REPLICATE)。

**Boundary**

流暢度與 4 核渲染速度兼顧；但 INTER_LINEAR 相比後續線的 INTER_CUBIC 在極細線條上仍有輕微軟化取捨。

**Open question**

非定性反問：單次線性仿射換來 4 倍渲染效率，若未來改用更高碼率或 4K 輸出，是否應該放棄線性插值？

## V5-4G5A — V5-03 · 4GRID5AXIS 真實結構支點向量

- Track: V5
- Status: FIXED_IN_SCOPE — V5 實測已導入（MV 線）
- FAIL references: 4GRID5AXIS-RANDOM-SCATTER

**Observed symptom**

早期波紋與特效僅在畫面上隨機撒點，與母板構圖張力及動作軸線完全脫節，淪為表層貼紙。

**Recorded fix / guardrail**

建立 5 區 × 5 軸（H=9 / V=0 / R=107 / D1=3 / D2=1）真實結構支點向量，在 V5 擴充為 4 軌並行（217 事件、u=0.56 時 32% 分裂），並結合 425 個自轉咬合齒輪胞（CELL_GEAR）。

**Boundary**

有效把波紋錨定在構圖結構上；但 V軸（V=0）樣本極少，軸線分佈高度依賴該批 120 張母板的構圖傾向。

**Open question**

非定性反問：當特效嚴格跟隨構圖支點時，會不會反而強化了原本構圖的視覺慣性，少了出人意表的反拍張力？

## V5-YOLO — V5-04 · FL-NO-YOLO-DIFF-LINK 偵測器名實誠實揭露

- Track: V5
- Status: PARTIAL_UNRESOLVED — 誠實揭露邊界 · 0x00_UNSEALED
- FAIL references: FL-NO-YOLO-DIFF-LINK, ALIAS-DETECTOR-BOUNDARY

**Observed symptom**

通道名稱沿用 YOLO_LEAP，若不揭露底層實作，極易讓外部審計誤以為跑了 PyTorch / Ultralytics 深度學習權重模型。

**Recorded fix / guardrail**

於收據與技術文檔明確寫入 ultralytics_installed: false，如實標註底層為確定性 OpenCV HSV＋輪廓／梯度雙目標偵測（solid 120/120、cyan 105/120，269 事件，u∈[0,0.42] 跳躍後 16 射線爆裂、48% 分裂），維持 CAPBYTE = 0x00_UNSEALED。

**Boundary**

OpenCV 確定性偵測可完全重現且零外掛依賴，但語義辨識能力不等同於真實訓練權重 YOLO。

**Open question**

非定性反問：保留歷史通道代號同時加註誠實聲明，還是直接全面改名才能避免後來者誤讀？

## V5-P3940 — V5-05 · FAIL-P39 / P40 飛圖切邊硬框與波紋遮臉

- Track: V5
- Status: FIXED_IN_SCOPE — V5 實測已修補（MV 線）
- FAIL references: FAIL-P39-HARD-BORDER, FAIL-P40-OPAQUE-RIPPLE

**Observed symptom**

早先飛入片段邊緣露出明顯矩形硬框，且粗線條不透明波紋直接蓋住主角五官，破壞畫面焦點。

**Recorded fix / guardrail**

強制 BorderA = 0.0（外圍 2px Alpha 歸零）、於 (0.50W, 0.38H) 建立 (320×235 px) 橢圓避臉斥力場 (1−d)×0.92，並將 1,104 個波紋鎖定為 1px LINE_AA 玻璃透明度（0.42 / 0.46 / 0.34）＋0.25× 金字塔高斯霧化。

**Boundary**

有效消除硬框並保護中景臉部；但靜態中心避臉橢圓不適用於極端偏側構圖。

**Open question**

非定性反問：把飛圖與歌詞全部推離中央臉區，會不會讓畫面外圍過於擁擠、反而分散視線？

## V5-GAPS — V5-06 · V5 真實缺口：無 Soft-Knee、RGB=255 過衝與欠 bt709 VUI

- Track: V5_GAP
- Status: PARTIAL_UNRESOLVED — CLOSED_WITH_GAPS · 不冒充已修
- FAIL references: V5-NO-SOFT-KNEE-LIMITER, V5-POST-DECODE-RGB255, V5-MISSING-BT709-VUI, V5-MISSING-NPZ-STDOUT

**Observed symptom**

實測檢查 render_pfwy_mv_v5.py（1,420 行）確認未實裝 236 / Soft-Knee 壓限器；V5 與 V148.115 Study A/B 均在 H.264 yuv420p 解碼後測得 RGB=255 過衝與缺少 bt709 色彩 VUI 標籤；部分 .npz 音訊快取與 stdout 因暫存清理無法重算雜湊。

**Recorded fix / guardrail**

不篡改已生成的 V5 母檔，亦不拿 GATE-0016 的 Soft-Knee 規則冒充 V5 已達標；在公開對帳與總表中如實標記 CLOSED_WITH_GAPS 與 0x00_UNSEALED，留待下一代管線或正式封口前處理。

**Boundary**

明確劃出 V5 成片與理想規格的距離，確保任何查核者都能看見真實限制。

**Open question**

非定性反問：對一支以視覺張力為主的公開實驗 MV 而言，H.264 解碼後的少量 RGB=255 過衝，究竟該列為硬退件還是可接受的風格代價？

## PG-01 — GATE-0016 分軌 · PG-01 身份與鎖臉連鎖污染（靜圖線）

- Track: G16
- Status: FIXED_IN_SCOPE — GATE-0016 靜圖線護欄
- FAIL references: FAIL-V89-FACE-POLLUTION

**Observed symptom**

多輪靜圖生成時若拿上一輪產出當下一輪參考圖（連鎖供體），角色五官與身份會逐代漂移；早期曾誤判 PASS，後來正式撤銷改判失敗。

**Recorded fix / guardrail**

建立 HL-6 單錨點原圖覆洗規則：嚴禁連鎖供體，每張關鍵板必須直接回錨原始 5 角度主參考，且雙主角皆為真實女性對照（cyan_lowpoly_figure_allowed = false）。

**Boundary**

屬 GATE-0016 靜圖母板線規範；極端側臉或強光影仍須人工覆核。

**Open question**

非定性反問：若某些創作刻意需要角色隨時間自然老化或微變形，嚴格的單錨點覆洗會不會反過來壓抑敘事演化？

## PG-02 — GATE-0016 分軌 · PG-02 偽放大假高清與遺漏殭屍板（靜圖線）

- Track: G16
- Status: FIXED_IN_SCOPE — GATE-0016 2D-FFT 驗收閘
- FAIL references: FAIL-V90-V92-PIXEL, FAIL-V106-B02-ZOMBIE-P05-P08

**Observed symptom**

部分 1K 畫面經插值拉伸至 2K，表面解析度達標但高頻細節空洞（2D-FFT Nyquist UHF 僅 0.03%–0.05%）；批次更新時亦曾遺漏舊版母板混入新池。

**Recorded fix / guardrail**

強制原生 2K（2720×1530）生成、0× 插值拉伸、0× 銳化偽裝，並以 2D-FFT(r≥0.70) ≥ 0.15% 對全池逐張清盤（WAVE2-16P 嚴格 LOCKED_OFF 禁渲片）。

**Boundary**

屬靜圖母板驗收閘；UHF 達標可排除假放大，但不能單靠頻譜證明構圖美感。

**Open question**

非定性反問：如果未來出現極簡留白、霧景或刻意柔焦的鏡頭，0.15% 高頻門檻該如何避免誤殺真實原生素材？

## PG-03 — GATE-0016 分軌 · PG-03 雙頻相位斷裂與急跳（後續運動中樞）

- Track: G16
- Status: FIXED_IN_SCOPE — 後續運動中樞驗證
- FAIL references: FAIL-V104-AXIS-PHASE-RESET, FAIL-V104-CURL-ZERO-CROSSING, FAIL-V98-BORDER-REFLECT-LINEAR, DETOUR-V104-PF-TRIP

**Observed symptom**

每 24 幀相位從 +0.5 斷崖跳回 −0.5 造成交疊重影；正弦過零導致雙樞軸捲曲停頓；單幀物理位移超過 3.2 px/F。

**Recorded fix / guardrail**

改採 C∞ 無斷崖連續相位（bridge_phase_delta = 0.0000）、全程非零對向捲曲（cL×cR < 0）、單次 cv2.remap(INTER_CUBIC, BORDER_REPLICATE) 且鎖定物理位移 ≤ 2.790 px/F。

**Boundary**

屬後續運動中樞線規範，與《心斷連》V5 所採用的 warpAffine 分軌記帳。

**Open question**

非定性反問：追求全程平滑無斷崖（C∞）能消除重影，但需要「故意跳切／衝擊停頓」的節奏段落是否應設例外？

## PG-04 — GATE-0016 分軌 · PG-04 色彩過曝、B-Frame 破憲與損毀串流

- Track: G16
- Status: PARTIAL_UNRESOLVED — 後續線已修 · 歷史壞檔保留
- FAIL references: FAIL-V105-V236-OVERSHOOT, FAIL-OBS-002_BF2_CONSTITUTION_VIOLATION, FAIL-OBS-001_SRC307_CORRUPT_NAL

**Observed symptom**

YCbCr/DCT 壓縮振鈴把亮部推高至 254–255 過曝；舊預覽片出現 has_b_frames=2 違反 Closed-GOP；損毀影片遇標準解碼 0 幀曾被直接放棄。

**Recorded fix / guardrail**

於後續管線導入 C1 Soft-Knee 壓限（Vmax ≤ 236、Clip255 = 0%）、強制 bf=0，並建立 FFmpeg 全流容錯強解與分段記帳降級律。

**Boundary**

此壓限器未回溯套用於《心斷連》V5 成片；歷史損毀原檔與兩支舊 bf=2 預覽片仍誠實保留開案。

**Open question**

非定性反問：保留歷史壞檔不重寫能守住誠實，但對外部學習者而言，該如何清楚標示「這是反面教材而非推薦輸出」？

## PG-05 — GATE-0016 分軌 · PG-05 跨輪斷憶、格碼脫鉤與空夾假交付

- Track: G16
- Status: PARTIAL_UNRESOLVED — 工作流治理中 · 誠實未封口
- FAIL references: FAIL-V107-DUAL-STORY-AMNESIA, FAIL-V107-BYTEGRID-DETACH, FAIL-V111-7HEAD-CHAIN-GAP, FAIL-V115-NO-RENDER-ANTI-AMNESIA-AXIS-GUARD, FAIL-OBS-003_EMPTY_VOLUMES_53_FOLDER

**Observed symptom**

為專注畫質反過度補償而脫離故事線；忘記回溯 03/04 格碼；多視窗並行寫入造成重複資料夾，甚至出現收據宣稱 53 卷但實際資料夾為 0 檔。

**Recorded fix / guardrail**

建立 HL-8 雙線收斂與格碼回溯、母板池鎖定前禁止中途偷跑渲染、以及「容器存在 ≠ 內容已交付」實檔點收與 W0 單寫控制。

**Boundary**

跨視窗自動化與歷史逐筆歸因持續演化中，不冒充完全結案。

**Open question**

非定性反問：為了防堵跨輪失憶而加上越來越多硬鎖與對帳檔，會不會在某個點反而讓系統過重、觸發自反悖論？
