# MYCELIUM — Receiver-Owned Reconciliation

這個互動區是**本機協議示意模擬**，不是已連線的遠端 Peer Mesh，也沒有伺服器收件或真人身份驗證。

## 模擬事件

1. RECEIVED：B 建立自己的首次收件記錄。
2. REPLAY_NOOP：同一 ID／來源／bytes 重播，不重複寫入。
3. CONFLICT_QUARANTINED：同一事件 ID 但 bytes 不同，候選資料隔離，原紀錄不覆寫。
4. REMOTE_DECISION_IGNORED：A 在封包中宣稱 B 已同意，不會因此替 B 產生本地 ACK。
5. RECEIVER_LOCAL_DECISION：B 的本機模擬追加 ACK；這不代表真實簽名、真人驗證或 GOODTICK。

## Spore Draft

目前輸出格式為 oceliu.local_spore_draft.v1，欄位契約位於 schemas/local-spore-draft.schema.json。

Spore 只在瀏覽器建立 JSON，使用者可複製或下載。沒有上傳 API、資料庫、帳號或遠端提交。匿名選項不應被理解成已驗證匿名身份；使用者仍須自行避免在內容中放入個人資料或憑證。

## 系統邊界

- 本機動畫／計數器不等於真實分散式一致性。
- SHA 摘要展示不等於簽名驗證。
- ACK 不等於授權、信任、採納或 GOODTICK。
- 重播、衝突隔離與本地決策要分開記錄。
