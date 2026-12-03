const crypto = require('crypto');
const { pool, query, warnDbFallback } = require('../config/db');

// In-memory health activities fallback for offline/testing development
const memoryActivities = [];

/**
 * Health Activity Model & Repository
 * Stores chronological patient clinical timeline entries
 */
class HealthActivityModel {
  static async createActivity({
    id = `act-${crypto.randomUUID().slice(0, 8)}`,
    user_id,
    type,
    title,
    summary,
    tag = 'Clinical',
    severity = 'Normal'
  }) {
    const now = new Date();
    const record = {
      id,
      user_id,
      type: type.trim(),
      title: title.trim(),
      timestamp: now,
      summary: summary.trim(),
      tag: tag.trim(),
      severity: severity.trim(),
      created_at: now
    };

    if (pool) {
      try {
        const sql = `
          INSERT INTO health_activities (
            id, user_id, type, title, timestamp, summary, tag, severity, created_at
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
          RETURNING *;
        `;
        const values = [
          record.id,
          record.user_id,
          record.type,
          record.title,
          record.timestamp,
          record.summary,
          record.tag,
          record.severity,
          record.created_at
        ];
        const res = await query(sql, values);
        return res.rows[0];
      } catch (err) {
        warnDbFallback('HealthActivityModel', `DB write failed (${err.message})`);
      }
    }

    memoryActivities.push(record);
    return record;
  }

  static async getActivitiesByUser(userId, { type } = {}) {
    if (pool) {
      try {
        const params = [userId];
        let sql = `SELECT * FROM health_activities WHERE user_id = $1`;
        if (type) {
          sql += ` AND LOWER(type) = $2`;
          params.push(type.toLowerCase().trim());
        }
        sql += ` ORDER BY timestamp DESC;`;
        const res = await query(sql, params);
        return res.rows;
      } catch (err) {
        warnDbFallback('HealthActivityModel', `DB query failed (${err.message})`);
      }
    }

    let list = memoryActivities.filter((a) => a.user_id === userId);
    if (type) {
      const t = type.toLowerCase().trim();
      list = list.filter((a) => a.type.toLowerCase() === t);
    }
    return list.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }

  static clearMemoryStore() {
    memoryActivities.length = 0;
  }
}

module.exports = HealthActivityModel;
