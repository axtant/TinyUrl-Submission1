// simple migration runner using pg
const fs = require('fs');
const path = require('path');
const db = require('./index');

(async () => {
    const sql = fs.readFileSync(path.join(__dirname, 'migrations', '001_create_links.sql')).toString();
    await db.query(sql);
    console.log('migrations applied');
    process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
