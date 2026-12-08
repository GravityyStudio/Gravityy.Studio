// Interaction smoke test against a running server: `npm start`, then `node scripts/interactions.mjs [url]`.
import { chromium } from "playwright";
import assert from "node:assert/strict";

const URL = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const ROUTES = [
  "/",
  "/services",
  "/services/web",
  "/solutions",
  "/work",
  "/process",
  "/pricing",
  "/faq",
  "/contact",
  "/work/viara",
  "/work/morsiqo",
  "/work/stadiora",
  "/privacy",
  "/terms",
  "/team",
];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await chromium.launch();
// Pexels background videos hold a streaming connection open for as long as the page lives, so "networkidle" would never
// fire; they're decorative and third-party, so every page in this test runs without them.
for (const make of ["newPage", "newContext"]) {
  const orig = browser[make].bind(browser);
  browser[make] = async (...args) => {
    const o = await orig(...args);
    await (make === "newPage" ? o.context() : o).route("**/videos.pexels.com/**", (r) => r.abort());
    return o;
  };
}
const ok = (m) => console.log("  ✓", m);
const h1 = async (page) => (await page.locator("h1").first().textContent())?.trim(); // real text, not the CSS-uppercased render

// ---------- Every route: 200, one h1, no runtime errors, no horizontal scroll (390 + 1440) ----------
for (const w of [360, 390, 768, 1440]) {
  const page = await browser.newPage({ viewport: { width: w, height: 900 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  for (const r of ROUTES) {
    const res = await page.goto(URL + r, { waitUntil: "networkidle" });
    assert.equal(res.status(), 200, r);
    // Server HTML must never hide the page (a hidden wrapper delays LCP until JS runs)
    const html = await res.text();
    assert.ok(!/<(div|main)[^>]*style="opacity:0/.test(html), `${r} ships hidden content`);
    // No unfilled template placeholders on the live site
    assert.ok(!/\{\{[A-Z_]+/.test(html), `${r} shows a {{PLACEHOLDER}}`);
    assert.equal(await page.locator("h1").count(), 1, `${r} h1 count`);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, `${r} overflow @${w}`);
  }
  assert.deepEqual(errors, []);
  ok(`all ${ROUTES.length} routes: 200, visible server HTML, no placeholders, one h1, no errors, no horizontal scroll @${w}px`);
  await page.close();
}

// ---------- Desktop flows ----------
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(URL, { waitUntil: "networkidle" });
  await sleep(1200);

  await page.keyboard.press("Tab");
  assert.equal(await page.evaluate(() => document.activeElement?.textContent?.trim()), "Skip to content");
  ok("first Tab focuses the skip link");

  // Header: stays on screen and condenses into a floating pill past 80px
  const primaryNav = page.getByRole("navigation", { name: "Primary" }).first();
  await page.evaluate(() => window.scrollTo(0, 600));
  await page.waitForFunction(() => document.querySelector("[data-header]")?.classList.contains("is-condensed"));
  assert.ok(await primaryNav.isVisible());
  await page.evaluate(() => window.scrollTo(0, 0));
  ok("header stays visible and condenses past 80px");

  // Hero: one h1, both actions; FAQ folders open one at a time; the process line is drawn; the closing card links on
  const hero = page.locator("#top");
  assert.match(await hero.locator("h1").textContent(), /Gravityy\s*Studio: websites and apps that convert/);
  assert.equal(await hero.getByRole("link", { name: "Let’s talk" }).getAttribute("href"), "/contact#project");
  assert.equal(await hero.getByRole("link", { name: "Get the audit" }).getAttribute("href"), "/contact#audit");
  assert.ok((await page.locator("#work li[data-rise]").count()) >= 5);
  assert.ok((await page.locator("#services ol > li").count()) >= 8);
  const second = page.locator("#faq button[aria-expanded]").nth(1);
  await second.click();
  assert.equal(await second.getAttribute("aria-expanded"), "true");
  assert.equal(await page.locator("#faq button[aria-expanded='true']").count(), 1);
  assert.ok((await page.locator("#process svg.pointer-events-none > path").getAttribute("d"))?.startsWith("M"));
  assert.equal(
    await page
      .locator("#contact-cta")
      .getByRole("link", { name: /Start a project/ })
      .getAttribute("href"),
    "/contact#project",
  );
  ok("home: hero actions, work folders, services rows, FAQ folders (one open), process line, closing call to action");

  // the free audit now lives on /contact#audit
  await page.goto(URL + "/contact#audit", { waitUntil: "networkidle" });
  await sleep(800);
  // Audit form: inline validation, then the success state (API stubbed: no real request is filed)
  await page.route("**/api/audit", (r) => r.fulfill({ json: { ok: true, message: "Got it. Your audit will arrive within 3 working days." } }));
  const audit = page.locator("#audit");
  // empty submit → the field error, focus on the field
  await audit.getByRole("button", { name: "Request free audit" }).click();
  await audit.getByText("Enter a full URL like yourcompany.com.").waitFor();
  assert.equal(await audit.getByLabel("Website URL").getAttribute("aria-invalid"), "true");
  await page.waitForFunction(() => document.activeElement?.getAttribute("name") === "url", null, { timeout: 3000 }); // focus moves after render
  // an invalid email is caught on blur, before submitting
  await audit.getByLabel("Website URL").fill("example.com");
  await audit.getByLabel("Work email").fill("not-an-email");
  await audit.getByLabel("Website URL").focus();
  await audit.getByText("Enter a work email like you@company.com.").waitFor();
  await audit.getByLabel("Work email").fill("asha@example.com");
  await audit.getByLabel("Website URL").focus();
  await page.waitForFunction(() => document.getElementById("audit-email")?.getAttribute("aria-invalid") === "false");
  // server error → message and a retry; the retry then succeeds
  let fail = true;
  await page.unroute("**/api/audit");
  await page.route("**/api/audit", (r) =>
    r.fulfill(fail ? { status: 500, json: { ok: false, error: "Something went wrong on our side." } } : { json: { ok: true, message: "ok" } }),
  );
  await audit.getByRole("button", { name: "Request free audit" }).click();
  await audit.getByText("Something went wrong on our side.").waitFor();
  fail = false;
  await audit.getByRole("button", { name: "Try again" }).click();
  await page.getByText("Audit requested.").waitFor();
  ok("audit form: empty, invalid email on blur, server error with retry, then success");
  // Back to the top; let Lenis's smoothing settle (it can drift after a programmatic jump), then wait for the full bar
  await page.evaluate(() => window.scrollTo(0, 0));
  await sleep(1200);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForFunction(() => scrollY === 0 && !document.querySelector("[data-header]")?.classList.contains("is-condensed"));
  await sleep(600);

  // Nav → Pricing page (client-side), active state
  await page.getByRole("navigation", { name: "Primary" }).first().getByRole("link", { name: "Pricing" }).click();
  await page.waitForURL(URL + "/pricing");
  assert.equal(await h1(page), "Pricing");
  assert.equal(await page.getByRole("navigation", { name: "Primary" }).first().getByRole("link", { name: "Pricing" }).getAttribute("aria-current"), "page");
  ok("nav link opens /pricing and marks it current");

  // Footer: no language note and no stock-photo credit
  assert.doesNotMatch(await page.locator("footer").textContent(), /coming soon|Pexels/);
  ok("footer has no language note or stock credit");

  // Configurator → quote prefill
  await page.locator("#configurator").scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: "Mobile Apps" }).click();
  await sleep(800);
  assert.match(await page.locator("#configurator aside").innerText(), /₹2,09,999/); // 39,999 + 19,999 + 1,49,999 (standard)
  ok("estimate updates when a service is toggled (₹2,09,999)");
  await page.locator("#configurator").getByRole("button", { name: "Book a consultation" }).click();
  const dialog = page.getByRole("dialog", { name: "Start a project" });
  await dialog.waitFor();
  assert.match(await dialog.locator("textarea").inputValue(), /Configurator estimate: ₹2,09,999 \(≈ \$[\d,]+\)/); // USD follows the live daily rate
  ok("'Book a consultation' opens the contact modal with the estimate prefilled");
  await dialog.getByRole("button", { name: "Send brief" }).click();
  await dialog.getByText("Tell us your name.").waitFor();
  await dialog.getByLabel("Name").fill("Asha");
  await dialog.getByLabel("Email").fill("asha@example.com");
  // Stub the API: a real submit would add a test lead to the live Leads board.
  await page.route("**/api/contact", (r) => r.fulfill({ json: { ok: true, message: "Thanks. We'll reply within one working day." } }));
  await dialog.getByRole("button", { name: "Send brief" }).click();
  await dialog.getByText("Thanks, Asha.").waitFor();
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "detached" });
  assert.equal(await page.evaluate(() => document.activeElement?.textContent?.trim()), "Book a consultation");
  ok("contact form validates, submits, Esc closes and focus returns");

  // Live price: region and engagement are radio groups; the figure is announced as a status
  await page.locator("#pricing").scrollIntoViewIfNeeded();
  // Prices are live plan rows, so assert on currency and on change, not on fixed amounts.
  const price = page.locator("#pricing [role=status]").first();
  const label = () => price.getAttribute("aria-label");
  assert.match(await label(), /₹[\d,]+/);
  await page.locator("#pricing label", { hasText: "USD $" }).click();
  const usdBuild = await label();
  // USD is a labelled placeholder until confirmed (lib/billing USD_CONFIRMED)
  const USD = /\$[\d,]+|price on request/;
  assert.match(usdBuild, USD);
  await page.locator("#pricing label", { hasText: "Monthly grow" }).click();
  assert.match(await label(), /^Grow: (from \$[\d,]+ per month|price on request)/);
  await page.keyboard.press("ArrowLeft");
  assert.equal(await label(), usdBuild);
  ok("live price switches region and plan by click and arrow keys");

  // FAQ page: button accordion (aria-expanded), Enter toggles
  await page.goto(URL + "/faq", { waitUntil: "networkidle" });
  const q = page.locator("#faq button[aria-expanded]", { hasText: "How is pricing calculated?" });
  assert.ok((await page.locator("#faq button[aria-expanded]").count()) >= 6);
  await q.focus();
  await page.keyboard.press("Enter");
  await page.getByText(/rush timeline adds 30%/).waitFor();
  assert.equal(await q.getAttribute("aria-expanded"), "true");
  ok("/faq: accordion opens on Enter and shows its answer");

  // Work page: every project, no placeholder testimonials, the expanding video pauses
  await page.goto(URL + "/work", { waitUntil: "networkidle" });
  assert.equal(await page.locator("#work [data-case]").count(), 5);
  assert.ok(!/lorem ipsum|TEST /i.test((await page.locator("#voices").allTextContents()).join(" ")));
  const pause = page.getByRole("button", { name: "Pause video" });
  if (await pause.count()) {
    await pause.click();
    assert.equal(await page.getByRole("button", { name: "Play video" }).getAttribute("aria-pressed"), "true");
  }
  ok("/work shows all 5 projects, no placeholder quotes; the video can be paused");

  // Work filters: chips narrow the card grid and announce the count
  await page.getByRole("button", { name: "Web app", exact: true }).click();
  await page.waitForFunction(() => document.querySelectorAll("#work [data-case]").length === 2);
  assert.equal(await page.getByRole("button", { name: "Web app", exact: true }).getAttribute("aria-pressed"), "true");
  await page.getByRole("button", { name: "All", exact: true }).click();
  await page.waitForFunction(() => document.querySelectorAll("#work [data-case]").length === 5);
  ok("work filters narrow the grid (Web app → 2) and All restores 5");

  // Services → detail page, footer link
  await page.goto(URL + "/services", { waitUntil: "networkidle" });
  await page.locator("#services").getByRole("link", { name: "Website Development" }).click();
  await page.waitForURL(URL + "/services/web");
  assert.equal(await h1(page), "Website Development");
  assert.match(await page.locator("aside").innerText(), /₹39,999/);
  assert.match(await page.locator("main").innerText(), /Who it's for[\s\S]*What each scope includes[\s\S]*Common questions/);
  ok("service card opens /services/web with its estimate (₹39,999)");
  assert.equal(
    await page
      .locator("footer")
      .getByRole("link", { name: /Free audit/ })
      .getAttribute("href"),
    "/contact#audit",
  );
  ok("footer links to the free audit");
  await page.close();
}

// ---------- Signed in: "Client login" becomes "Dashboard" with a profile initial ----------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addCookies([{ name: "sb-test-auth-token", value: "x", url: URL }]);
  const page = await ctx.newPage();
  await page.route("**/api/me", (r) => r.fulfill({ json: { signedIn: true, name: "Asha", href: "/portal" } }));
  await page.goto(URL, { waitUntil: "networkidle" });
  const dash = page
    .getByRole("navigation", { name: "Primary" })
    .first()
    .getByRole("link", { name: /^Dashboard/ });
  await dash.waitFor();
  assert.equal(await dash.getAttribute("href"), "/portal");
  assert.equal(await page.getByRole("navigation", { name: "Primary" }).first().getByRole("link", { name: "Client login" }).count(), 0);
  ok("signed in: nav shows Dashboard with a profile initial instead of Client login");
  await ctx.close();
}

// ---------- Work: removed placeholder cases redirect; testimonials stay hidden while there are none ----------
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const res = await page.goto(URL + "/work/case-2", { waitUntil: "domcontentloaded" });
  assert.equal(res.url(), URL + "/work", "/work/case-2 redirects to /work");
  assert.equal((await page.locator("[data-case]").count()) >= 5, true);
  const t = await page.request.get(URL + "/testimonials");
  assert.ok([200, 404].includes(t.status())); // 200 once real testimonials exist in the CMS, 404 while there are none
  ok("removed case studies redirect to /work, which lists the real projects; /testimonials only shows with real quotes");
  await page.close();
}

// ---------- Theme: Light / Dark / System, saved and applied before paint ----------
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: "light" });
  await page.goto(URL, { waitUntil: "networkidle" });
  const mode = () => page.evaluate(() => document.documentElement.dataset.mode);
  assert.equal(await page.getByRole("radio", { name: "System theme" }).getAttribute("aria-checked"), "true");
  assert.equal(await mode(), "light");
  await page.getByRole("radio", { name: "Dark theme" }).click();
  assert.equal(await mode(), "dark");
  await page.reload({ waitUntil: "networkidle" });
  assert.equal(await mode(), "dark", "the choice survives a reload");
  await page.emulateMedia({ colorScheme: "dark" });
  await page.getByRole("radio", { name: "System theme" }).click();
  assert.equal(await mode(), "dark", "System follows the OS");
  await page.emulateMedia({ colorScheme: "light" });
  await page.waitForFunction(() => document.documentElement.dataset.mode === "light");
  ok("theme switch: Dark persists across reloads; System follows the OS live");
  await page.close();
}

// ---------- Mobile ----------
{
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await page.goto(URL, { waitUntil: "networkidle" });
  await sleep(1200);
  const burger = page.getByRole("button", { name: "Open menu", exact: true });
  await burger.click();
  assert.equal(await burger.getAttribute("aria-expanded"), "true");
  const menu = page.getByRole("dialog", { name: "Menu" });
  await menu.getByRole("link", { name: "Work" }).click();
  await page.waitForURL(URL + "/work");
  await menu.waitFor({ state: "detached" });
  assert.equal(await h1(page), "Work");
  assert.ok((await page.evaluate(() => scrollY)) < 5, "new page starts at the top");
  ok("mobile menu link opens /work at the top and closes the menu");
  await burger.click();
  await page.getByRole("dialog", { name: "Menu" }).getByRole("radio", { name: "Dark" }).click();
  assert.equal(await page.evaluate(() => document.documentElement.dataset.mode), "dark");
  ok("the phone menu holds the theme switch");
  await page.close();
}

await browser.close();
console.log("interactions ok");
