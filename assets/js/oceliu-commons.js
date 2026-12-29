
    (function () {
      /* ==================== DATA ==================== */
      const NODES = window.OCELIU_DATA.NODES;
      const BRANCH_DATA = window.OCELIU_DATA.BRANCH_DATA;
      const LAYER_DATA = window.OCELIU_DATA.LAYER_DATA;
      const TWISTS = window.OCELIU_DATA.TWISTS;
      const POISON_GROUPS = window.OCELIU_DATA.POISON_GROUPS;

      const navBtns = document.querySelectorAll(".nav-btn");
      const views = {
        home: document.getElementById("view-home"),
        snack: document.getElementById("view-snack"),
        works: document.getElementById("view-works"),
        mycelium: document.getElementById("view-mycelium"),
        inquiry: document.getElementById("view-inquiry")
      };

      const LEGACY_VIEW_BY_PATH = {
        "/": "home",
        "/index.html": "home",
        "/snack.html": "snack",
        "/snack": "snack",
        "/works.html": "works",
        "/works": "works",
        "/inquiry.html": "inquiry",
        "/mycelium.html": "mycelium",
        "/THOUGHT_STUDIO/SNACKS/index.html": "snack",
        "/WORKS/index.html": "works"
      };

      function resolveInitialView() {
        const hashView = window.location.hash.replace(/^#/, "");
        if (views[hashView]) return hashView;
        return LEGACY_VIEW_BY_PATH[window.location.pathname] || "home";
      }

      function switchView(name, options = {}) {
        if (!views[name]) return;
        const syncLocation = options.syncLocation !== false;
        const historyMode = options.historyMode || "push";
        Object.keys(views).forEach(k => views[k].classList.toggle("active", k === name));
        navBtns.forEach(b => b.classList.toggle("active", b.dataset.view === name));
        if (syncLocation) {
          const target = "/#" + name;
          const current = window.location.pathname + window.location.hash;
          if (current !== target) {
            const method = historyMode === "replace" ? "replaceState" : "pushState";
            window.history[method]({ view: name }, "", target);
          }
        }
        window.scrollTo({ top: 0, behavior: "smooth" });
        if (name === "home") resizeOrbital();
      }

      window.addEventListener("hashchange", () => {
        switchView(resolveInitialView(), { syncLocation: false });
      });
      window.addEventListener("popstate", () => {
        switchView(resolveInitialView(), { syncLocation: false });
      });

      navBtns.forEach(b => b.addEventListener("click", () => switchView(b.dataset.view)));
      const brandHomeBtn = document.getElementById("brandHomeBtn");
      brandHomeBtn.addEventListener("click", () => switchView("home"));
      brandHomeBtn.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          switchView("home");
        }
      });
      document.querySelectorAll("[data-jump]").forEach(el => {
        el.addEventListener("click", () => switchView(el.dataset.jump));
      });

      function showToast(msg) {
        const t = document.getElementById("toast");
        t.textContent = msg;
        t.classList.add("show");
        clearTimeout(showToast._timer);
        showToast._timer = setTimeout(() => t.classList.remove("show"), 2400);
      }

      /* ==================== HOME: NODE PILLS + 3D ORBITAL CANVAS ==================== */
      let activeNodeId = "SNACK";
      const pillsEl = document.getElementById("nodePills");
      const readoutTitle = document.getElementById("readoutTitle");
      const readoutDesc = document.getElementById("readoutDesc");

      function selectNode(id) {
        const n = NODES.find(x => x.id === id) || NODES[0];
        activeNodeId = n.id;
        readoutTitle.textContent = n.title;
        readoutDesc.textContent = n.desc;
        pillsEl.querySelectorAll(".node-pill").forEach(btn => {
          btn.classList.toggle("active", btn.dataset.node === n.id);
        });
      }

      NODES.forEach(n => {
        const btn = document.createElement("button");
        btn.className = "node-pill" + (n.id === activeNodeId ? " active" : "");
        btn.dataset.node = n.id;
        btn.innerHTML = `<span class="node-pill-left"><span class="dot" style="background:${n.color}"></span>${n.label}</span><span class="node-pill-sub">${n.sub}</span>`;
        btn.addEventListener("click", () => selectNode(n.id));
        pillsEl.appendChild(btn);
      });

      const canvas = document.getElementById("orbitalCanvas");
      const ctx = canvas.getContext("2d");
      let cw = 520, ch = 410, dpr = 1;
      let rotY = 0.45, rotX = 0.28;
      let dragging = false, lastX = 0, lastY = 0;
      let projectedNodes = [];
      let rafId = null;
      let tStart = performance.now();

      function resizeOrbital() {
        const rect = canvas.parentElement.getBoundingClientRect();
        cw = Math.max(280, rect.width);
        ch = Math.max(380, rect.height || 410);
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(cw * dpr);
        canvas.height = Math.round(ch * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      function rot3D(x, y, z, rx, ry) {
        const cy = Math.cos(ry), sy = Math.sin(ry);
        const x1 = x * cy + z * sy;
        const z1 = -x * sy + z * cy;
        const cx = Math.cos(rx), sx = Math.sin(rx);
        const y2 = y * cx - z1 * sx;
        const z2 = y * sx + z1 * cx;
        return { x: x1, y: y2, z: z2 };
      }

      function drawOrbital(now) {
        const t = (now - tStart) * 0.001;
        if (!dragging) rotY += 0.0028;

        ctx.clearRect(0, 0, cw, ch);
        const cx = cw * 0.5, cy = ch * 0.5;
        const scale = Math.min(cw, ch) * 0.34;
        const fov = 4.2;

        // Ambient glow behind golden cube
        const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, scale * 1.15);
        glow.addColorStop(0, "rgba(111, 211, 170, 0.16)");
        glow.addColorStop(0.55, "rgba(214, 178, 94, 0.07)");
        glow.addColorStop(1, "rgba(9, 19, 21, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(cx, cy, scale * 1.15, 0, Math.PI * 2);
        ctx.fill();

        // Draw orbital rings
        const ringConfigs = [
          { r: 0.92, tiltX: 0.35, tiltZ: 0.25 },
          { r: 1.08, tiltX: -0.58, tiltZ: 0.72 },
          { r: 1.02, tiltX: 0.85, tiltZ: -0.45 },
          { r: 0.84, tiltX: -0.22, tiltZ: -0.82 }
        ];
        ctx.lineWidth = 1;
        ringConfigs.forEach(rc => {
          ctx.beginPath();
          for (let i = 0; i <= 64; i++) {
            const a = (i / 64) * Math.PI * 2;
            const px0 = Math.cos(a) * rc.r;
            const py0 = Math.sin(a) * rc.r * Math.sin(rc.tiltX);
            const pz0 = Math.sin(a) * rc.r * Math.cos(rc.tiltX);
            const px1 = px0 * Math.cos(rc.tiltZ) - py0 * Math.sin(rc.tiltZ);
            const py1 = px0 * Math.sin(rc.tiltZ) + py0 * Math.cos(rc.tiltZ);
            const p = rot3D(px1, py1, pz0, rotX, rotY);
            const k = fov / (fov + p.z);
            const sx = cx + p.x * scale * k;
            const sy = cy + p.y * scale * k;
            if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
          }
          ctx.strokeStyle = "rgba(130, 185, 170, 0.20)";
          ctx.stroke();
        });

        // Compute nodes
        const items = [];
        NODES.forEach(n => {
          const ang = t * n.speed + n.phase;
          const x0 = Math.cos(ang) * n.r;
          const y0 = Math.sin(ang) * n.r * Math.sin(n.tilt);
          const z0 = Math.sin(ang) * n.r * Math.cos(n.tilt);
          const p = rot3D(x0, y0, z0, rotX, rotY);
          const k = fov / (fov + p.z);
          items.push({
            type: "node",
            node: n,
            sx: cx + p.x * scale * k,
            sy: cy + p.y * scale * k,
            z: p.z,
            rad: (n.id === activeNodeId ? 13 : 9.5) * k
          });
        });

        // Center golden snack cube at z = 0
        items.push({ type: "cube", z: 0 });
        items.sort((a, b) => b.z - a.z);

        projectedNodes = [];

        items.forEach(it => {
          if (it.type === "cube") {
            const s = Math.min(cw, ch) * 0.135;
            // Subtle isometric depth face
            ctx.save();
            ctx.translate(cx, cy);
            const sway = Math.sin(t * 1.1) * 3;
            ctx.translate(0, sway);

            // Side face
            ctx.fillStyle = "#8a6d2c";
            ctx.beginPath();
            ctx.moveTo(s * 0.5, -s * 0.54);
            ctx.lineTo(s * 0.68, -s * 0.42);
            ctx.lineTo(s * 0.68, s * 0.64);
            ctx.lineTo(s * 0.5, s * 0.54);
            ctx.closePath();
            ctx.fill();

            // Front face
            const grad = ctx.createLinearGradient(-s * 0.5, -s * 0.54, s * 0.5, s * 0.54);
            grad.addColorStop(0, "#caa54e");
            grad.addColorStop(1, "#9a7a31");
            ctx.fillStyle = grad;
            ctx.fillRect(-s * 0.5, -s * 0.54, s, s * 1.08);
            ctx.strokeStyle = "rgba(255, 236, 179, 0.35)";
            ctx.lineWidth = 1.2;
            ctx.strokeRect(-s * 0.5, -s * 0.54, s, s * 1.08);

            // Signature OCELIU open ring
            ctx.beginPath();
            ctx.arc(0, 0, s * 0.25, -0.75 * Math.PI, 0.75 * Math.PI, false);
            ctx.strokeStyle = "#111e1f";
            ctx.lineWidth = Math.max(3, s * 0.085);
            ctx.lineCap = "round";
            ctx.stroke();
            ctx.restore();
          } else {
            const n = it.node;
            const isAct = n.id === activeNodeId;
            projectedNodes.push(it);

            // Halo for active node
            if (isAct) {
              ctx.beginPath();
              ctx.arc(it.sx, it.sy, it.rad + 7, 0, Math.PI * 2);
              ctx.strokeStyle = "rgba(214, 178, 94, 0.75)";
              ctx.lineWidth = 1.8;
              ctx.stroke();
            }

            // Planet sphere
            const g = ctx.createRadialGradient(it.sx - it.rad * 0.3, it.sy - it.rad * 0.3, 1, it.sx, it.sy, it.rad);
            g.addColorStop(0, "#ffffff");
            g.addColorStop(0.35, n.color);
            g.addColorStop(1, "#18282b");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(it.sx, it.sy, it.rad, 0, Math.PI * 2);
            ctx.fill();

            // Label on active or front nodes
            if (isAct || it.z < -0.25) {
              ctx.font = (isAct ? "700 12px " : "500 10.5px ") + "Inter, sans-serif";
              ctx.fillStyle = isAct ? "#f5e3b0" : "rgba(220, 238, 232, 0.72)";
              ctx.textAlign = "center";
              ctx.fillText(n.label, it.sx, it.sy - it.rad - 7);
            }
          }
        });

        rafId = requestAnimationFrame(drawOrbital);
      }

      canvas.addEventListener("pointerdown", e => {
        dragging = true;
        lastX = e.clientX;
        lastY = e.clientY;
        const rect = canvas.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;
        for (let i = projectedNodes.length - 1; i >= 0; i--) {
          const it = projectedNodes[i];
          const dx = mx - it.sx, dy = my - it.sy;
          if (dx * dx + dy * dy <= (it.rad + 10) * (it.rad + 10)) {
            selectNode(it.node.id);
            break;
          }
        }
      });
      window.addEventListener("pointermove", e => {
        if (!dragging) return;
        rotY += (e.clientX - lastX) * 0.008;
        rotX = Math.max(-1.1, Math.min(1.1, rotX + (e.clientY - lastY) * 0.008));
        lastX = e.clientX;
        lastY = e.clientY;
      });
      window.addEventListener("pointerup", () => { dragging = false; });
      window.addEventListener("resize", resizeOrbital);

      /* ==================== SNACK STUDIO LOGIC ==================== */
      let activeBranch = "A";
      const slVol = document.getElementById("slVoluntary");
      const slRef = document.getElementById("slRefusal");
      const slRet = document.getElementById("slReturn");

      function updateSnackBranch() {
        const v = Number(slVol.value);
        const r = Number(slRef.value);
        const ret = Number(slRet.value);
        document.getElementById("valVoluntary").textContent = v + "%";
        document.getElementById("valRefusal").textContent = r + "%";
        document.getElementById("valReturn").textContent = ret + "%";

        const b = BRANCH_DATA[activeBranch];
        document.getElementById("branchTag").textContent = b.tag;
        let dynNote = "";
        if (r < 35) {
          dynNote = "？垂詢警訊（拒絕權 " + r + "%）：當接收方幾乎無法說「不」，表面上的善意會不會已落入不對等結構？";
        } else if (ret > 65) {
          dynNote = "？垂詢警訊（回報期待 " + ret + "%）：期待回報這麼高時，這份零食還算「給予」，還是已滑向交換籌碼？";
        } else if (v >= 65 && r >= 65) {
          dynNote = "？開放區間（自願 " + v + "% · 拒絕權 " + r + "%）：在此邊界下看似保留了善意空間——但若接收方其實無感（Branch C），這組條件還足夠嗎？";
        } else {
          dynNote = "？中間未決帶：單靠三個滑桿無法判斷，仍須回到具體歷史上下文與接收方自身陳述，不作直接定性。";
        }
        document.getElementById("branchHeadline").textContent = b.headline;
        document.getElementById("branchBody").textContent = b.base + " " + dynNote;
        document.getElementById("branchCounter").textContent = b.counter;
      }

      document.getElementById("branchTabs").querySelectorAll("button").forEach(btn => {
        btn.addEventListener("click", () => {
          activeBranch = btn.dataset.branch;
          document.getElementById("branchTabs").querySelectorAll("button").forEach(x => x.classList.remove("active-filter"));
          btn.classList.add("active-filter");
          updateSnackBranch();
        });
      });
      [slVol, slRef, slRet].forEach(el => el.addEventListener("input", updateSnackBranch));

      // 2.5D Layers
      document.getElementById("stack25d").querySelectorAll(".layer-card").forEach(card => {
        card.addEventListener("click", () => {
          document.getElementById("stack25d").querySelectorAll(".layer-card").forEach(c => c.classList.remove("active"));
          card.classList.add("active");
          const d = LAYER_DATA[card.dataset.layer];
          document.getElementById("layerReadoutTitle").textContent = d.title;
          document.getElementById("layerReadoutDesc").textContent = d.desc;
        });
      });

      // 7 BYTE TWIST
      const twistChips = document.getElementById("twistChips");
      const twistDetail = document.getElementById("twistDetail");
      function renderTwist(code) {
        const tw = TWISTS.find(x => x.code === code) || TWISTS[0];
        twistChips.querySelectorAll("button").forEach(b => b.classList.toggle("active-filter", b.dataset.twist === tw.code));
        twistDetail.innerHTML = `
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; margin-bottom:8px;">
            <span class="badge gold">${tw.code} · ${tw.zh}</span>
            <span class="badge cyan">技術對應：${tw.tech}</span>
          </div>
          <p style="font-size:14px; color:var(--text-main); margin-bottom:6px;"><strong>人的對話失真：</strong>${tw.human}</p>
          <p style="font-size:13px; color:var(--mint);"><strong>反問檢核：</strong>${tw.q}</p>
        `;
      }
      TWISTS.forEach(tw => {
        const b = document.createElement("button");
        b.className = "btn";
        b.dataset.twist = tw.code;
        b.textContent = tw.code + " · " + tw.zh;
        b.addEventListener("click", () => renderTwist(tw.code));
        twistChips.appendChild(b);
      });
      renderTwist("DROP");

      /* ==================== WORKS: POISON WEED LINEAGE & 20x10s TIMELINE ==================== */
      const poisonList = document.getElementById("poisonList");
      function renderPoisonGroups(filterId) {
        const rows = filterId === "ALL"
          ? POISON_GROUPS
          : filterId === "V5_ALL"
            ? POISON_GROUPS.filter(g => g.track === "V5" || g.track === "V5_GAP")
            : filterId === "V5_GAPS"
              ? POISON_GROUPS.filter(g => g.track === "V5_GAP" || g.id === "V5-YOLO")
              : filterId === "G16_ALL"
                ? POISON_GROUPS.filter(g => g.track === "G16")
                : POISON_GROUPS.filter(g => g.id === filterId);
        poisonList.innerHTML = rows.map(g => {
          const stClass = g.status === "FIXED_IN_SCOPE" ? "mint" : "coral";
          const failTags = g.fails.map(f => `<span class="badge coral">${f}</span>`).join("");
          return `
            <article class="poison-card">
              <div class="poison-header">
                <div>
                  <h3>${g.name}</h3>
                  <div class="badge-row" style="margin-top:6px;">${failTags}</div>
                </div>
                <span class="badge ${stClass}">${g.statusLabel}</span>
              </div>
              <div class="poison-meta">
                <div>
                  <div class="meta-label">毒草症狀（OBSERVED FAIL）</div>
                  <div style="color:var(--text-muted);">${g.symptom}</div>
                </div>
                <div>
                  <div class="meta-label">演化出的修正規則（FIX / GUARDRAIL）</div>
                  <div style="color:var(--text-main);">${g.fix}</div>
                </div>
                <div>
                  <div class="meta-label">適用邊界與誠實保留（SCOPE / UNRESOLVED）</div>
                  <div style="color:var(--cyan);">${g.boundary}</div>
                </div>
              </div>
              <div class="question-callout" style="margin-top:12px;">${g.openQ}</div>
            </article>
          `;
        }).join("");
      }

      document.getElementById("poisonFilters").querySelectorAll("button").forEach(btn => {
        btn.addEventListener("click", () => {
          document.getElementById("poisonFilters").querySelectorAll("button").forEach(x => x.classList.remove("active-filter"));
          btn.classList.add("active-filter");
          renderPoisonGroups(btn.dataset.pg);
        });
      });
      renderPoisonGroups("V5_ALL");

      // 20 x 10s Neutral Timeline
      const timelineGrid = document.getElementById("timelineGrid");
      const segNotes = {};
      let activeSeg = 1;

      function fmtSec(s) {
        const m = String(Math.floor(s / 60)).padStart(2, "0");
        const sec = String(s % 60).padStart(2, "0");
        return m + ":" + sec;
      }

      function renderTimeline() {
        timelineGrid.innerHTML = "";
        for (let i = 1; i <= 20; i++) {
          const start = (i - 1) * 10;
          const end = i * 10;
          const code = "S" + String(i).padStart(2, "0");
          const btn = document.createElement("button");
          const count = (segNotes[i] || []).length;
          btn.className = "seg-btn" + (i === activeSeg ? " active" : "") + (count > 0 ? " has-note" : "");
          btn.innerHTML = `${code}<br><span style="opacity:.8;">${fmtSec(start)}–${fmtSec(end)}</span>` + (count > 0 ? ` <span style="color:var(--mint);">(${count})</span>` : "");
          btn.addEventListener("click", () => {
            activeSeg = i;
            renderTimeline();
            renderSegNotes();
          });
          timelineGrid.appendChild(btn);
        }
      }

      function renderSegNotes() {
        const start = (activeSeg - 1) * 10;
        const end = activeSeg * 10;
        const code = "S" + String(activeSeg).padStart(2, "0");
        document.getElementById("segActiveBadge").textContent = `${code} · ${fmtSec(start)} – ${fmtSec(end)}`;
        const list = segNotes[activeSeg] || [];
        const box = document.getElementById("segNotesList");
        if (list.length === 0) {
          box.innerHTML = `<span style="color:var(--text-dim);">No viewer readings yet.（尚無觀眾紀錄，AI 不預填評語）</span>`;
          return;
        }
        box.innerHTML = list.map(item => `
          <div style="padding:8px 0; border-bottom:1px dashed rgba(164,206,194,0.16);">
            <span class="badge cyan" style="margin-bottom:4px;">${item.type}</span>
            <div style="color:var(--text-main); margin-top:4px;">${item.text.replace(/</g, "&lt;")}</div>
          </div>
        `).join("");
      }

      document.getElementById("addSegNoteBtn").addEventListener("click", () => {
        const text = document.getElementById("segReadText").value.trim();
        if (!text) { showToast("請先輸入觀察或反讀內容"); return; }
        const type = document.getElementById("segReadType").value;
        if (!segNotes[activeSeg]) segNotes[activeSeg] = [];
        segNotes[activeSeg].push({ type, text, at: new Date().toISOString() });
        document.getElementById("segReadText").value = "";
        renderTimeline();
        renderSegNotes();
        showToast("已在本機記錄區間筆記");
      });

      renderTimeline();
      renderSegNotes();

      /* ==================== MYCELIUM RECONCILIATION LAB ==================== */
      const labState = { records: 0, replays: 0, quarantine: 0, received: false, acked: false };
      const logList = document.getElementById("labLogList");

      function pushLabLog(tag, msg, color) {
        const div = document.createElement("div");
        div.className = "log-entry";
        div.innerHTML = `<span style="color:${color}; font-weight:700;">[${tag}]</span> ${msg}`;
        logList.prepend(div);
      }

      function syncLabCounters() {
        document.getElementById("cntRecords").textContent = String(labState.records);
        document.getElementById("cntReplays").textContent = String(labState.replays);
        document.getElementById("cntQuarantine").textContent = String(labState.quarantine);
      }

      document.getElementById("labSendBtn").addEventListener("click", () => {
        if (!labState.received) {
          labState.received = true;
          labState.records += 1;
          pushLabLog("RECEIVED", "B 收到來自 A 的封包（id: evt-xdl-01, sha: 9f4c...a2），已保留原始 bytes 並入帳。", "#6ec6e6");
        } else {
          labState.replays += 1;
          pushLabLog("REPLAY_NOOP", "封包 evt-xdl-01 與既有 SHA 完全一致，識別為重播，不重複入帳。", "#6fd3aa");
        }
        syncLabCounters();
      });

      document.getElementById("labReplayBtn").addEventListener("click", () => {
        if (!labState.received) {
          pushLabLog("INFO", "請先按「1. A → B 首次傳送」建立初始收件紀錄。", "#d6b25e");
          return;
        }
        labState.replays += 1;
        pushLabLog("REPLAY_NOOP", "相同 ID + 相同來源 + 相同 bytes 重播 → 跳過寫入，維持帳本冪等。", "#6fd3aa");
        syncLabCounters();
      });

      document.getElementById("labTamperBtn").addEventListener("click", () => {
        if (!labState.received) {
          pushLabLog("INFO", "請先執行首次傳送，再模擬同 ID 竄改 bytes 衝突。", "#d6b25e");
          return;
        }
        labState.quarantine += 1;
        pushLabLog("CONFLICT_QUARANTINED", "偵測到 evt-xdl-01 的 bytes 被修改（SHA 不符）→ 轉入隔離區，原紀錄不被覆寫！", "#e57a6e");
        syncLabCounters();
      });

      document.getElementById("labFakeAckBtn").addEventListener("click", () => {
        pushLabLog("REMOTE_DECISION_IGNORED", "A 在封包內宣稱「B 已同意並簽核」→ 遭到 B 拒絕。來源端不可代簽接收端決定。", "#e59d6e");
      });

      document.getElementById("labLocalAckBtn").addEventListener("click", () => {
        if (!labState.received) {
          pushLabLog("INFO", "B 尚未收到任何封包，無法簽發本地 ACK。", "#d6b25e");
          return;
        }
        labState.records += 1;
        labState.acked = true;
        pushLabLog("RECEIVER_LOCAL_DECISION", "B 在本地帳本追加獨立的 ACK 事件（原 FAIL 與隔離紀錄依然完整保留）。", "#6fd3aa");
        syncLabCounters();
      });

      document.getElementById("labResetBtn").addEventListener("click", () => {
        labState.records = 0;
        labState.replays = 0;
        labState.quarantine = 0;
        labState.received = false;
        labState.acked = false;
        syncLabCounters();
        logList.innerHTML = `<div class="log-entry">[RESET] 動態計數器已全部歸零（Records=0, Replays=0, Quarantine=0）。上方靜態示意圖僅展示協議分支。</div>`;
        showToast("實驗台狀態已全部重設為 0");
      });

      /* ==================== LOCAL SPORE EXPORTER ==================== */
      let lastSporeJson = "";
      function buildSporeJson() {
        const body = document.getElementById("sporeBody").value.trim();
        const obj = {
          schema: "oceliu.local_spore_draft.v1",
          record_type: document.getElementById("sporeType").value,
          target_ref: document.getElementById("sporeTarget").value,
          privacy_mode: "LOCAL_ONLY_NO_PERSONAL_INFO",
          author_identity: "ANONYMOUS_OPTIONAL",
          created_at_utc: new Date().toISOString(),
          content: body || "(尚未輸入內容)",
          segment_readings_attached: segNotes
        };
        lastSporeJson = JSON.stringify(obj, null, 2);
        document.getElementById("sporePreview").textContent = lastSporeJson;
        return lastSporeJson;
      }

      document.getElementById("genSporeBtn").addEventListener("click", () => {
        buildSporeJson();
        showToast("已產生本機 JSON 草稿");
      });

      document.getElementById("copySporeBtn").addEventListener("click", () => {
        const txt = lastSporeJson || buildSporeJson();
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(() => showToast("已複製 JSON 到剪貼簿")).catch(() => fallbackCopy(txt));
        } else {
          fallbackCopy(txt);
        }
      });

      function fallbackCopy(txt) {
        const ta = document.createElement("textarea");
        ta.value = txt;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); showToast("已複製 JSON 到剪貼簿"); } catch (e) { showToast("請手動選取上方 JSON 複製"); }
        document.body.removeChild(ta);
      }

      document.getElementById("dlSporeBtn").addEventListener("click", () => {
        const txt = lastSporeJson || buildSporeJson();
        const blob = new Blob([txt], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "oceliu_local_spore_draft.json";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast("已下載本機 JSON 檔");
      });


      /* ==================== OPEN INQUIRY & NON-DEFINITIVE FORMULAS ==================== */
      const inqC = document.getElementById("inqC");
      const inqP = document.getElementById("inqP");
      const inqS = document.getElementById("inqS");
      const inqH = document.getElementById("inqH");

      function clampVal(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

      function updateInquirySandbox() {
        const C = Number(inqC.value);
        const P = Number(inqP.value);
        const S = Number(inqS.value);
        const H = Number(inqH.value);
        document.getElementById("inqCVal").textContent = String(C);
        document.getElementById("inqPVal").textContent = String(P);
        document.getElementById("inqSVal").textContent = String(S);
        document.getElementById("inqHVal").textContent = String(H);

        const L1 = Math.round(0.72 * C + 0.28 * (100 - Math.abs(C - 75)));
        const L2 = Math.round(0.68 * P + 0.32 * L1);
        const L3 = Math.round(0.55 * S + 0.25 * L1 + 0.20 * L2);
        const hedge = Math.max(0, H - Math.round(0.45 * (L2 + L3)));
        const L4 = clampVal(Math.round(0.45 * L2 + 0.40 * L3 + 0.15 * C - 0.55 * hedge), 5, 100);
        const gratProb = clampVal(Math.round(0.5 * S + 0.35 * (100 - H) + 0.15 * L2), 5, 95);
        const battleProb = clampVal(Math.round(0.5 * H + 0.3 * C + 0.2 * P), 5, 95);

        document.getElementById("outL1").textContent = String(L1);
        document.getElementById("outL2").textContent = String(L2);
        document.getElementById("outL3").textContent = String(L3);
        document.getElementById("outL4").textContent = String(L4);
        document.getElementById("outAB").textContent = gratProb + " / " + battleProb;

        const banner = document.getElementById("inqGateBanner");
        banner.className = "gate-banner";
        if (C < 30) {
          banner.classList.add("warn");
          banner.innerHTML = "<strong>相位垂詢（C &lt; 30）：</strong>這組參數已觸發「過早封閉偽綠自熔斷」黃燈。提問：畫面或敘事是否過度追求表面完整，反而把後來者可逆推的裂縫封死了？";
        } else if (P < 35) {
          banner.classList.add("warn");
          banner.innerHTML = "<strong>相位垂詢（P &lt; 35）：</strong>已觸發「母語慣性散射自熔斷」黃燈。提問：術語與條件之間是否出現斷層，讓接收端只能靠猜測補白？";
        } else if (H >= 75 && L4 >= 55) {
          banner.innerHTML = "<strong>相位垂詢（H ≥ 75 且 L4 ≥ 55）：</strong>處於「高壓霸權下對戰建連建態」。提問：當外部壓力極高（hedge 扣減=" + hedge + "）而系統仍未垮掉，它究竟是在保留反證空間，還是正被推向純粹對抗？";
        } else {
          banner.classList.add("mint");
          banner.innerHTML = "<strong>相位垂詢（半開放式收斂 · 持續呼吸）：</strong>目前未觸發極端熔斷（hedge 扣減=" + hedge + "），但這<strong>不代表已通過或正確</strong>——仍須檢驗 Branch C（無感反例）與現場反證。";
        }
      }

      [inqC, inqP, inqS, inqH].forEach(el => el.addEventListener("input", updateInquirySandbox));

      const INQ_PRESETS = {
        balanced: { c: 72, p: 68, s: 65, h: 35 },
        closed: { c: 20, p: 72, s: 70, h: 30 },
        scatter: { c: 68, p: 25, s: 60, h: 40 },
        hegemony: { c: 74, p: 70, s: 62, h: 82 }
      };
      document.getElementById("inqPresets").querySelectorAll("button").forEach(btn => {
        btn.addEventListener("click", () => {
          const pr = INQ_PRESETS[btn.dataset.preset];
          if (!pr) return;
          inqC.value = pr.c; inqP.value = pr.p; inqS.value = pr.s; inqH.value = pr.h;
          document.getElementById("inqPresets").querySelectorAll("button").forEach(x => x.classList.remove("active-filter"));
          btn.classList.add("active-filter");
          updateInquirySandbox();
        });
      });

      // G-32 Adoption Rate Calculator
      const g32Ad = document.getElementById("g32Ad");
      const g32Not = document.getElementById("g32Not");
      const g32Out = document.getElementById("g32Out");
      function updateG32() {
        const a = Math.max(0, Math.floor(Number(g32Ad.value) || 0));
        const n = Math.max(0, Math.floor(Number(g32Not.value) || 0));
        const denom = a + n;
        if (denom === 0) {
          g32Out.textContent = "BRANCH_ADOPTION_RATE = null（分母為 0，誠實留空，拒絕偽造 0% 或 100%）";
        } else {
          const pct = ((a / denom) * 100).toFixed(1);
          g32Out.textContent = `BRANCH_ADOPTION_RATE = ${a} / ${denom} = ${pct}%（僅反映分支採納比例，≠ OWNER_APPROVED）`;
        }
      }
      [g32Ad, g32Not].forEach(el => el.addEventListener("input", updateG32));

      // 5-Layer Insurance Explorer
      const INSURE_LAYERS = [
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
      ];
      const insureChips = document.getElementById("insureChips");
      const insureDetail = document.getElementById("insureDetail");
      function renderInsure(id) {
        const it = INSURE_LAYERS.find(x => x.id === id) || INSURE_LAYERS[0];
        insureChips.querySelectorAll("button").forEach(b => b.classList.toggle("active-filter", b.dataset.ins === it.id));
        insureDetail.innerHTML = `
          <div style="margin-bottom:8px;"><span class="badge gold">${it.name}</span> <span class="badge cyan">非定性保險假說</span></div>
          <p style="font-size:14px; color:var(--text-main); margin-bottom:8px;"><strong>想保護甚麼：</strong>${it.intent}</p>
          <div class="question-callout"><strong>${it.risk}</strong></div>
        `;
      }
      INSURE_LAYERS.forEach(it => {
        const b = document.createElement("button");
        b.className = "btn";
        b.dataset.ins = it.id;
        b.textContent = it.name;
        b.addEventListener("click", () => renderInsure(it.id));
        insureChips.appendChild(b);
      });
      renderInsure("I1");

      document.getElementById("jumpToInquirySporeBtn").addEventListener("click", () => {
        switchView("mycelium");
        document.getElementById("sporeType").value = "COUNTER_READ";
        document.getElementById("sporeTarget").value = "inquiry:non-definitive-formulas";
        showToast("已切換至本機 Spore 草稿器（預設為反讀探討式垂詢）");
      });

      /* ==================== INIT ==================== */
      window.onload = function () {
        switchView(resolveInitialView(), { historyMode: "replace" });
        resizeOrbital();
        updateSnackBranch();
        updateInquirySandbox();
        updateG32();
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(drawOrbital);
      };
    })();
  