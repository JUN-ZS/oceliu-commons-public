// Optional browser smoke for the static OCELIU Commons site.
// Install Playwright separately; the public site itself has no runtime dependency.
// Usage: BASE_URL=http://127.0.0.1:8000 node tests/browser_smoke.cjs
const { chromium } = require("playwright");

(async () => {
  const baseURL = process.env.BASE_URL || "http://127.0.0.1:8000";
  const browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 960 },
    acceptDownloads: true
  });
  const errors = [];
  const failedRequests = [];
  const externalRequests = [];
  const checks = [];
  let fatal = null;

  page.on("pageerror", error => errors.push(String(error)));
  page.on("console", message => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("requestfailed", request => failedRequests.push(request.url()));
  page.on("request", request => {
    try {
      const host = new URL(request.url()).hostname;
      if (!["127.0.0.1", "localhost"].includes(host)) externalRequests.push(request.url());
    } catch {}
  });

  const check = (name, passed, detail = "") =>
    checks.push({ name, passed: Boolean(passed), detail });

  try {
    const response = await page.goto(baseURL + "/index.html", { waitUntil: "networkidle" });
    check("HTTP 200", response?.status() === 200, String(response?.status()));
    await page.waitForSelector("#view-home.active");
    check("home visible", await page.locator("#view-home").isVisible());

    for (const view of ["home", "snack", "works", "inquiry", "mycelium"]) {
      const routeContext = await browser.newContext({ viewport: { width: 1440, height: 960 } });
      const routePage = await routeContext.newPage();
      const routeResponse = await routePage.goto(baseURL + "/#" + view, { waitUntil: "networkidle" });
      await routePage.waitForSelector("#view-" + view + ".active");
      check(
        "direct hash route: " + view,
        routeResponse?.status() === 200 &&
        await routePage.locator("#view-" + view).evaluate(node => node.classList.contains("active")) &&
        await routePage.evaluate(() => window.location.hash) === "#" + view
      );
      await routeContext.close();
    }
    const legacyAnchorPage = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await legacyAnchorPage.goto(baseURL + "/#mycelium", { waitUntil: "networkidle" });
    await legacyAnchorPage.locator("#view-mycelium.active").waitFor();
    check(
      "legacy reconciliation fragment anchor exists",
      await legacyAnchorPage.locator("#mycelium").count() === 1 &&
      await legacyAnchorPage.evaluate(() => location.hash) === "#mycelium"
    );
    await legacyAnchorPage.close();

    await page.goto(baseURL + "/#home", { waitUntil: "networkidle" });
    await page.locator('[data-view="snack"]').click();
    await page.goBack();
    check(
      "browser back restores the previous view",
      await page.locator("#view-home").evaluate(node => node.classList.contains("active")) &&
      await page.evaluate(() => window.location.hash) === "#home"
    );

    await page.waitForTimeout(120);
    const nodeButtons = page.locator("#nodePills .node-pill");
    const nodeCount = await nodeButtons.count();
    const nodeTarget = nodeButtons.nth(1);
    const nodeId = await nodeTarget.getAttribute("data-node");
    await nodeTarget.click();
    check(
      "3D relationship node selection updates readout",
      nodeCount === 10 &&
      (await nodeTarget.getAttribute("class")).includes("active") &&
      (await page.locator("#readoutTitle").innerText()).startsWith(nodeId),
      "nodes=" + nodeCount + "; selected=" + nodeId
    );

    const canvasState = await page.locator("#orbitalCanvas").evaluate(canvas => {
      const context = canvas.getContext("2d");
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
      let paintedPixels = 0;
      for (let i = 3; i < pixels.length; i += 4) {
        if (pixels[i] > 0) paintedPixels++;
      }
      return {
        width: canvas.width,
        height: canvas.height,
        paintedPixels,
        visible: canvas.getBoundingClientRect().width > 0
      };
    });
    check(
      "3D orbital canvas renders non-empty pixels",
      canvasState.visible && canvasState.width > 0 &&
      canvasState.height > 0 && canvasState.paintedPixels > 1000,
      JSON.stringify(canvasState)
    );

    await page.evaluate(() => {
      window.__browserSmokePointerMoves = 0;
      window.addEventListener(
        "pointermove",
        () => window.__browserSmokePointerMoves++,
        true
      );
    });
    const canvasBox = await page.locator("#orbitalCanvas").boundingBox();
    await page.mouse.move(
      canvasBox.x + canvasBox.width / 2,
      canvasBox.y + canvasBox.height / 2
    );
    await page.mouse.down();
    await page.mouse.move(
      canvasBox.x + canvasBox.width / 2 + 75,
      canvasBox.y + canvasBox.height / 2 + 35,
      { steps: 5 }
    );
    await page.mouse.up();
    const pointerMoves = await page.evaluate(() => window.__browserSmokePointerMoves);
    check(
      "3D orbital canvas receives pointer-drag input",
      pointerMoves >= 3,
      "pointermove events=" + pointerMoves
    );

    for (const view of ["home", "inquiry", "snack", "works", "mycelium"]) {
      await page.locator('.nav-btn[data-view="' + view + '"]').click();
      const active = await page.locator("#view-" + view).evaluate(node =>
        node.classList.contains("active")
      );
      check("navigation: " + view, active);
    }

    await page.locator('[data-view="works"]').click();
    await page.locator("#brandHomeBtn").focus();
    await page.keyboard.press("Enter");
    check(
      "brand home activates with Enter",
      await page.locator("#view-home").evaluate(node => node.classList.contains("active"))
    );
    await page.locator('[data-view="works"]').click();
    await page.locator("#brandHomeBtn").focus();
    await page.keyboard.press("Space");
    check(
      "brand home activates with Space",
      await page.locator("#view-home").evaluate(node => node.classList.contains("active"))
    );

    await page.locator('[data-view="snack"]').click();
    const branches = [];
    for (const branch of ["A", "B", "C"]) {
      await page.locator('[data-branch="' + branch + '"]').click();
      branches.push(await page.locator("#branchResultBox").innerText());
    }
    check("SNACK A/B/C change content", new Set(branches).size === 3);

    await page.locator('[data-view="works"]').click();
    const poisonCounts = {};
    for (const filter of ["V5_ALL", "V5_GAPS", "G16_ALL", "ALL"]) {
      await page.locator('[data-pg="' + filter + '"]').click();
      poisonCounts[filter] = await page.locator("#poisonList > *").count();
    }
    check(
      "XDL filters preserve separate tracks",
      poisonCounts.V5_ALL === 6 &&
      poisonCounts.V5_GAPS === 2 &&
      poisonCounts.G16_ALL === 5 &&
      poisonCounts.ALL === 11,
      JSON.stringify(poisonCounts)
    );
    const worksText = await page.locator("#view-works").innerText();
    check(
      "XDL boundary labels remain visible",
      worksText.includes("CLOSED_WITH_GAPS") && worksText.includes("LOCKED_OFF")
    );
    await page.locator(".table-wrap").focus();
    check(
      "XDL comparison table is keyboard-focusable",
      await page.locator(".table-wrap").evaluate(node => document.activeElement === node)
    );

    const segments = page.locator("#timelineGrid .seg-btn");
    const segmentCount = await segments.count();
    check("XDL timeline contains 20 ten-second segments", segmentCount === 20, String(segmentCount));
    await segments.nth(19).click();
    const activeSegment = await page.locator("#segActiveBadge").innerText();
    check("XDL timeline selects the final 200-second segment", activeSegment.includes("S20"));

    await page.locator("#segReadType").selectOption("COUNTER_READ");
    const timelineNote = "Counter-read: <img src=x onerror=window.__xss=1>";
    await page.locator("#segReadText").fill(timelineNote);
    await page.locator("#addSegNoteBtn").click();
    const segmentNoteText = await page.locator("#segNotesList").innerText();
    const notedSegments = await page.locator("#timelineGrid .seg-btn.has-note").count();
    check(
      "XDL timeline records a typed local counter-read",
      segmentNoteText.includes("COUNTER_READ") &&
      segmentNoteText.includes(timelineNote) &&
      notedSegments === 1,
      "noted segments=" + notedSegments
    );
    check(
      "XDL timeline note is rendered as text, not executable HTML",
      await page.locator("#segNotesList img").count() === 0 &&
      await page.evaluate(() => window.__xss === undefined)
    );
    await page.locator("#timelineGrid .seg-btn").first().click();
    const firstSegmentText = await page.locator("#segNotesList").innerText();
    await page.locator("#timelineGrid .seg-btn").nth(19).click();
    const finalSegmentText = await page.locator("#segNotesList").innerText();
    check(
      "XDL timeline notes remain isolated to their selected segment",
      firstSegmentText.includes("No viewer readings yet") &&
      finalSegmentText.includes(timelineNote)
    );

    await page.locator('[data-view="mycelium"]').click();
    await page.locator("#labSendBtn").click();
    const records = await page.locator("#cntRecords").innerText();
    await page.locator("#labReplayBtn").click();
    const replays = await page.locator("#cntReplays").innerText();
    await page.locator("#labTamperBtn").click();
    const quarantine = await page.locator("#cntQuarantine").innerText();
    await page.locator("#labFakeAckBtn").click();
    const remoteAckIgnored = (await page.locator("#labLogList").innerText())
      .includes("REMOTE_DECISION_IGNORED");
    await page.locator("#labLocalAckBtn").click();
    const receiverAck = (await page.locator("#labLogList").innerText())
      .includes("RECEIVER_LOCAL_DECISION");
    check("MYCELIUM first receive", records === "1", records);
    check("MYCELIUM replay is idempotent", replays === "1", replays);
    check("MYCELIUM conflicting bytes quarantined", quarantine === "1", quarantine);
    check("MYCELIUM ignores source-claimed ACK", remoteAckIgnored);
    check("MYCELIUM records receiver-local ACK", receiverAck);
    await page.locator("#labResetBtn").click();
    check(
      "MYCELIUM reset",
      await page.locator("#cntRecords").innerText() === "0" &&
      await page.locator("#cntReplays").innerText() === "0" &&
      await page.locator("#cntQuarantine").innerText() === "0"
    );

    await page.locator("#sporeBody").fill("browser smoke; no personal data");
    await page.locator("#genSporeBtn").click();
    const spore = JSON.parse(await page.locator("#sporePreview").innerText());
    check(
      "Spore local-only JSON contract",
      spore.schema === "oceliu.local_spore_draft.v1" &&
      spore.privacy_mode === "LOCAL_ONLY_NO_PERSONAL_INFO" &&
      spore.content === "browser smoke; no personal data"
    );
    const downloadWait = page.waitForEvent("download");
    await page.locator("#dlSporeBtn").click();
    const download = await downloadWait;
    check(
      "Spore JSON download",
      download.suggestedFilename() === "oceliu_local_spore_draft.json",
      download.suggestedFilename()
    );

    await page.locator('[data-view="inquiry"]').click();
    await page.locator("#g32Ad").fill("3");
    await page.locator("#g32Not").fill("1");
    const ratio = await page.locator("#g32Out").innerText();
    check("G-32 ratio calculates 3/4 as 75%", ratio.includes("75.0%"), ratio);
    const before = await page.locator("#inqCVal").innerText();
    await page.locator("#inqC").evaluate(node => {
      node.value = "90";
      node.dispatchEvent(new Event("input", { bubbles: true }));
    });
    const after = await page.locator("#inqCVal").innerText();
    check("Open Inquiry slider responds", before !== after, before + " -> " + after);

    for (const viewportWidth of [320, 360, 390, 430, 768, 1024, 1440]) {
      await page.setViewportSize({ width: viewportWidth, height: 844 });
      await page.evaluate(() => new Promise(resolve =>
        requestAnimationFrame(() => requestAnimationFrame(resolve))
      ));
      for (const view of ["home", "snack", "works", "mycelium", "inquiry"]) {
        await page.locator('.nav-btn[data-view="' + view + '"]').click();
        await page.evaluate(() => new Promise(resolve =>
          requestAnimationFrame(() => requestAnimationFrame(resolve))
        ));
        const width = await page.evaluate(() => ({
          scroll: document.documentElement.scrollWidth,
          body: document.body.scrollWidth,
          viewport: window.innerWidth
        }));
        check(
          "responsive width " + viewportWidth + "px: " + view,
          width.scroll <= width.viewport && width.body <= width.viewport,
          JSON.stringify(width)
        );
      }
    }
    check("no external CDN/network requests", externalRequests.length === 0);
  } catch (error) {
    fatal = String(error);
  }

  const report = {
    baseURL,
    pass: !fatal && checks.every(item => item.passed) &&
      errors.length === 0 && failedRequests.length === 0,
    checks,
    fatal,
    errors,
    failedRequests,
    externalRequests
  };
  console.log(JSON.stringify(report, null, 2));
  await browser.close();
  if (!report.pass) process.exitCode = 1;
})();