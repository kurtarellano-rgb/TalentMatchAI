// Run only against a disposable, empty local installation from the project root.
const { chromium } = require("playwright");
const password = require("node:crypto").randomBytes(20).toString("hex");
if (!process.env.HR_SIGNUP_CODE)
  throw Error("Provide the test signup code through HR_SIGNUP_CODE.")(
    async () => {
      const b = await chromium.launch({});
      const p = await b.newPage();
      p.on("pageerror", (e) => console.error(e.message));
      p.on("response", (r) => {
        if (r.url().includes("/api/")) console.log(r.status(), r.url());
      });
      p.setDefaultTimeout(20000);
      try {
        await p.goto("http://127.0.0.1:5173/", {
          waitUntil: "domcontentloaded",
        });
        const click = (name) =>
          p.getByRole("button", { name, exact: true }).first().click();
        const fill = (sel, v) => p.fill(sel, v);
        await click("Create account");
        await fill("[name=firstName]", "Alex");
        await fill("[name=lastName]", "Test");
        await fill("#email", "alex" + Date.now() + "@example.com");
        await fill("#password", password);
        await fill("#confirm", password);
        await fill("#invitation", process.env.HR_SIGNUP_CODE);
        await click("Create account");
        await p.waitForSelector("text=Account created.");
        await fill("#password", password);
        await click("Sign in");
        await p.waitForSelector("text=Register RRF");
        await p.reload({ waitUntil: "domcontentloaded" });
        await click("Directory");
        await fill("[name=code]", "EX");
        await fill('input[placeholder="Business unit name"]', "Engineering");
        await click("Add unit");
        await p.waitForSelector("text=Directory updated.");
        await p.selectOption("select[name=businessUnitId]", { index: 1 });
        await fill('[placeholder="Project name"]', "Example Portal");
        await click("Add project");
        await p.waitForSelector('.hr-row strong:text-is("Example Portal")');
        await click("Job Vacancies");
        await click("+ Register RRF");
        await p.setInputFiles("input[type=file]", "samples/Example-RRF.xlsx");
        await p.waitForSelector("text=Draft saved.");
        await click("Back to Job Vacancies");
        await click("Continue draft");
        const req = p.locator(".vf-requirement-row input").first();
        await req.fill("");
        await click("Next Section");
        await p.waitForSelector(
          "text=Enter at least one required qualification",
        );
        await req.fill("Java");
        await click("Next Section");
        await click("Next Section");
        await click("Confirm & Open Vacancy");
        await p.waitForSelector("text=Add application");
        await click("Applicants");
        await p.setInputFiles("input[type=file]", "samples/Example-Resume.pdf");
        await click("Save applicant");
        await p.waitForSelector("text=Applicant saved.");
        await click("Add application");
        await p.selectOption("select[aria-label=Vacancy]", { index: 1 });
        await click("Create application");
        await p.waitForSelector("blockquote");
        console.log(await p.locator("blockquote").allTextContents());
        await p.selectOption(
          'select[aria-label="Application stage"]',
          "Interview",
        );
        await click("Save review");
        await p.waitForSelector("text=HR review saved.");
        await click("Reports & Analytics");
        await p.waitForSelector("text=Vacancy breakdown");
        await click("Activity Log");
        await p.waitForSelector("text=HR review · Interview");
        await click("Sign out");
        await p.waitForSelector("#email");
        console.log("PASS");
      } catch (e) {
        process.exitCode = 1;
        console.error(e.message);
      } finally {
        await b.close();
      }
    },
  )();
