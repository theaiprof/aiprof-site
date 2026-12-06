import sys, time, os
from playwright.sync_api import sync_playwright

def run_once(page, concede_path):
    """concede_path: 'defend' | 'concede_help' | 'concede_unresolved'"""
    def primary():
        page.click("button.primary"); time.sleep(0.15)

    primary()  # Begin
    page.click(".opt >> nth=1")
    primary()  # lock predict, run
    primary()  # continue to R2
    primary()  # run dial
    primary()  # continue to R3
    page.click("#r3predict .opt >> nth=0")
    if concede_path == "concede_help":
        # start from a deliberately bad card (0% normal-fare share, mirrors the raw 2016 rule) so at
        # least one single-setting swap toward the Auditor's recommendation can plausibly help.
        page.fill("#normalShare", "0")
        page.evaluate("document.getElementById('normalShare').dispatchEvent(new Event('input'))")
    primary()  # lock + run R3
    primary()  # continue to R5
    primary()  # face auditor

    opts = page.query_selector_all("#diagOpts .opt")
    for i in range(len(opts)):
        page.click(f"#diagOpts .opt >> nth={i}")
        time.sleep(0.1)
        if "matches" in page.inner_text("#diagResult"):
            break

    if concede_path == "defend":
        page.click("#defendOpt")
        time.sleep(0.15)
    else:
        page.click("#concedeOpt")
        time.sleep(0.15)
        tried = []
        settings = ["normalShare","step","cap","lateDiscount","routeSwitch"]
        helped = False
        for s in settings:
            page.select_option("#concedeSetting", s)
            page.click("button.primary")
            time.sleep(0.15)
            # on success, #concedeControls (and #concedeResult inside it) is removed entirely and the
            # result moves to #concedeResolved — check whichever one still exists.
            resolved = page.query_selector("#concedeResolved")
            resolved_txt = resolved.inner_text() if resolved else ""
            if "holds up" in resolved_txt:
                tried.append((s, True))
                helped = True
                break
            result_el = page.query_selector("#concedeResult")
            txt = result_el.inner_text() if result_el else ""
            tried.append((s, "holds up" in txt))
        if concede_path == "concede_help" and not helped:
            raise AssertionError(f"expected some setting to help, tried: {tried}")
        if concede_path == "concede_unresolved" and helped:
            pass  # fine either way, but we specifically want to exercise the escape hatch when NOT helped
        if not helped:
            page.click("button:has-text('Record as unresolved')")
            time.sleep(0.15)

    body = page.inner_text("#stanceBody")
    assert "Ghost Overlay" in body or "CAG Ghost Overlay" in body, "ghost overlay missing after stance resolved: " + body[:300]
    assert "Closing" in body, "closing question missing: " + body[:300]
    page.fill("#closingText", "Occupancy and passengers carried matter most for a public operator.")
    page.click("button.primary")  # finish
    time.sleep(0.2)
    final = page.inner_text("main")
    assert "S42" in final and "[#" in final, "coherence code missing: " + final[-300:]
    return final[-250:]


for path in ["defend", "concede_help", "concede_unresolved"]:
    errors = []
    with sync_playwright() as p:
        b = p.chromium.launch()
        page = b.new_page(viewport={"width":390,"height":844})
        page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
        page.on("pageerror", lambda exc: errors.append(f"PAGEERROR: {exc}"))
        page.goto("file://" + os.getcwd() + "/play.html")
        time.sleep(0.2)
        try:
            tail = run_once(page, path)
            print(f"[{path}] OK ->", tail.replace("\n"," "))
        except Exception as e:
            print(f"[{path}] FAILED:", e)
        b.close()
    print(f"[{path}] console/page errors:", errors if errors else "none")
    print()
