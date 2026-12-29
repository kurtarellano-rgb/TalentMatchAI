// Windows and macOS/Linux. Keep secrets outside the frontend build.
const fs = require('node:fs');
const path = require('node:path');
const { randomBytes } = require('node:crypto');
const backend = path.join(__dirname, 'backend');
const target = path.join(backend, '.env');
if (fs.existsSync(target)) {
  console.log('Kept your existing backend/.env. Check HR_SIGNUP_CODE and database settings.');
} else {
  const template = fs.readFileSync(path.join(backend,'.env.example'),'utf8');
  fs.writeFileSync(target, template.replace('HR_SIGNUP_CODE=', 'HR_SIGNUP_CODE='+randomBytes(24).toString('hex')), {flag:'wx', mode:0o600});
  console.log('Created backend/.env. Fill in DB_PASSWORD and check DB_URL and DB_USERNAME. Use the generated HR_SIGNUP_CODE when creating an account.');
}
