const pool = require('./db');

const PetStats = {
  // 获取最新的一条宠物状态
  async getLatest() {
    const [rows] = await pool.query('SELECT * FROM pet_stats ORDER BY id DESC LIMIT 1');
    return rows[0];
  },

  // 创建新宠物记录
  async create(hunger = 100, happiness = 100, intimacy = 0, name = '小狗狗') {
    const [result] = await pool.query(
      'INSERT INTO pet_stats (hunger, happiness, intimacy, name) VALUES (?, ?, ?, ?)',
      [hunger, happiness, intimacy, name]
    );
    return result.insertId;
  },

  // 更新宠物状态
  async update(id, fields) {
    const updates = [];
    const values = [];
    
    for (const [key, value] of Object.entries(fields)) {
      updates.push(`${key} = ?`);
      values.push(value);
    }
    
    values.push(id);
    await pool.query(
      `UPDATE pet_stats SET ${updates.join(', ')} WHERE id = ?`,
      values
    );
  },

  // 更新狗狗名字
  async updateName(id, name) {
    await pool.query(
      'UPDATE pet_stats SET name = ? WHERE id = ?',
      [name, id]
    );
  }
};

module.exports = PetStats;
