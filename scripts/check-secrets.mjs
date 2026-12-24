// בודק שלא נשמרו במאגר מפתחות, סיסמאות או קובצי סביבה. מדפיס רק שם קובץ וסוג, לעולם לא את הערך עצמו.
import { execFileSync } from "node:child_process";
import fs from "node:fs";

const files = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8", maxBuffer: 1e8 }).split("\0").filter(Boolean);
const RULES = [
  ["מפתח פרטי", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["מפתח Google", /AIza[0-9A-Za-z_-]{35}/],
  ["מפתח GitHub", /gh[pousr]_[A-Za-z0-9]{36}|github_pat_[A-Za-z0-9_]{60}/],
  ["מפתח AI", /sk-(?:ant-|proj-)?[A-Za-z0-9_-]{32,}/],
  ["מפתח AWS", /AKIA[0-9A-Z]{16}/],
  ["אסימון Slack", /xox[abprs]-[A-Za-z0-9-]{20,}/],
  ["כתובת מסד עם סיסמה", /(?:postgres|mysql|mongodb)(?:ql)?(?:\+srv)?:\/\/[^\s:"'`<]+:(?!pass|<|\$|\*|USER|PASS)[^\s@"'`]{6,}@/i],
];
const bad = [];
for (const f of files) {
  if (/(^|\/)\.env(\.|$)/.test(f) && !/example/.test(f)) bad.push([f, "קובץ סביבה"]);
  if (/\.(db|db-journal|pem|p12|pfx|key)$/.test(f)) bad.push([f, "קובץ מסד או מפתח"]);
  if (/\.(webp|png|jpe?g|pdf|woff2?|ico)$/.test(f) || !fs.existsSync(f) || fs.statSync(f).size > 3e6) continue;
  const text = fs.readFileSync(f, "utf8");
  for (const [name, re] of RULES) if (re.test(text)) bad.push([f, name]);
}
for (const [f, why] of bad) console.log(`✗ ${f}: ${why}`);
console.log(bad.length ? `\n${bad.length} ממצאים` : `נבדקו ${files.length} קבצים, לא נמצאו סודות`);
process.exit(bad.length ? 1 : 0);
