# PFWY ·《心斷連》V5 — 實測脈絡與生成配方

## 先分清楚兩條軌

### V5 MV（原成片線）

此公開頁把 V5 的真實工程實作、可追溯 FAIL、已修補範圍和未封口問題並列。README 記錄 V1→V5 的資產演化為 323.80 MB → 469.41 MB；數字是版本材料描述，不代表品質分數。

六組主要技術配方（依現有公開頁的表述）：

1. 120 張唯一母板、8F quintic smootherstep 交疊與四段輸出。
2. 96F 低頻宏觀運鏡＋24F 高頻微震，以單次 cv2.warpAffine 合併。
3. Sobel 邊緣遮罩、RGB Onion-Skin／棱鏡位移及重拍殘影。
4. 13 段插入片段及事件排程、三層景深、橢圓避臉斥力與零邊框。
5. 四通道波紋／特效事件、1px 抗鋸齒線、425 個齒輪胞。
6. 45 行繁體歌詞，按人聲起拍吸附及七區避臉排版。

以上是來源頁的技術描述；完整重現仍取決於原始母板、插入片段、音訊特徵與渲染依賴是否齊備，不能單憑摘要宣稱 clean-room rerender 已成立。

### GATE-0016 / WAVE2-16P（靜圖母板參考線）

這條線是後續靜圖母板、幾何／身份／像素及運動規則的參考。它與 V5 MV 不可混貼。頁面明確標記 WAVE2-16P 為 LOCKED_OFF；GATE-0016 的 Soft-Knee 等護欄不得冒充已回溯套用於 V5 成片。

## V5 的 6 組原生脈絡

| ID | 主題 | 現有頁面狀態 |
|---|---|---|
| V5-CONV | 假四宮格、邊緣鏡像、揮發暫存 | FIXED_IN_SCOPE |
| V5-XB | xB Sigmoid 軟橋接、雙頻運鏡 | FIXED_IN_SCOPE |
| V5-4G5A | 4GRID5AXIS 結構支點向量 | FIXED_IN_SCOPE |
| V5-YOLO | YOLO 名稱與 OpenCV 實作揭露 | PARTIAL_UNRESOLVED |
| V5-P3940 | 飛圖硬框、波紋遮臉 | FIXED_IN_SCOPE |
| V5-GAPS | Soft-Knee、RGB=255、bt709 VUI 等真實缺口 | PARTIAL_UNRESOLVED |

總體 V5 狀態仍為 **CLOSED_WITH_GAPS / 0x00_UNSEALED**。這代表保留已知缺口，不等於整體完工，也不應把部分修補提升成全域 PASS。

## GATE-0016 五組分軌護欄

PG-01 身份／鎖臉連鎖污染；PG-02 偽放大與殭屍板；PG-03 雙頻相位斷裂；PG-04 色彩過曝、B-Frame 與損毀串流；PG-05 跨輪斷憶、格碼脫鉤與空夾假交付。

這五組屬 GATE-0016／後續運動中樞等參考脈絡，並非 V5 原生成片的五項已完成修補。

## 20 × 10 秒閱讀時間軸

作品以 20 段、每段 10 秒作中性導覽。未有觀眾紀錄時保持空白；互動筆記只在目前頁面執行環境中暫存，重新載入頁面可能消失。Spore JSON 可由使用者自行複製或下載。

## 不可推論

- 檔案／版本存在不等於完整交付。
- SHA-256 或可解碼不等於藝術、音訊、連續性及權利審核全部通過。
- 模型或偵測器名稱不等於實際使用了相應訓練權重。
- 後續護欄不會自動回溯修復歷史成片。


## Detailed source ledgers

- [Six technical formula cards](TECHNICAL_FORMULAS.md)
- [All 11 poison groups](POISON_GROUPS.md)

The technical cards preserve source-declared parameters and questions. The poison ledger preserves each group's track, state, FAIL references, symptom, recorded fix, boundary and open question.
