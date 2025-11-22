const db = require('../db');
const { customAlphabet } = require('nanoid');
const nanoid = customAlphabet('0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ', 6);

const createLink = async ({ url, code }) => {
    if (!code) code = nanoid();
    // ensure length between 6 and 8 if generated, adjust if you want 7 or 8
    const insert = `INSERT INTO links (code, url) VALUES ($1,$2) RETURNING code, url, created_at`;
    try {
        const r = await db.query(insert, [code, url]);
        return r.rows[0];
    } catch (err) {
        if (err.code === '23505') { // unique violation
            const e = new Error('Short code already in use. Please choose another.');
            e.status = 409;
            throw e;
        }
        throw err;
    }
};

const listLinks = async () => {
    const r = await db.query('SELECT code, url, total_clicks, last_clicked, created_at FROM links ORDER BY created_at DESC');
    return r.rows;
};

const getLink = async (code) => {
    const r = await db.query('SELECT code, url, total_clicks, last_clicked, created_at FROM links WHERE code=$1', [code]);
    return r.rows[0];
};

const deleteLink = async (code) => {
    const r = await db.query('DELETE FROM links WHERE code=$1 RETURNING code', [code]);
    return r.rowCount;
};

// Atomic increment used by redirect route:
const incrementAndGet = async (code) => {
    const r = await db.query(
        `UPDATE links SET total_clicks = total_clicks + 1, last_clicked = NOW()
     WHERE code=$1 RETURNING url, total_clicks, last_clicked`,
        [code]
    );
    return r.rows[0];
};

module.exports = { createLink, listLinks, getLink, deleteLink, incrementAndGet };
