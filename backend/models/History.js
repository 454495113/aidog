const pool = require('./db');

const History = {
  // 添加喂食记录
  async addFoodRecord(amount = 10) {
    const [result] = await pool.query(
      'INSERT INTO food_records (amount) VALUES (?)',
      [amount]
    );
    return result.insertId;
  },

  // 添加互动记录
  async addInteractionRecord(type, effect = 0) {
    const [result] = await pool.query(
      'INSERT INTO interaction_records (interaction_type, effect) VALUES (?, ?)',
      [type, effect]
    );
    return result.insertId;
  },

  // 使用事务添加互动记录（保证原子性）
  async addRecordWithTransaction(type, effect = 0, amount = 10) {
    const connection = await pool.getConnection();
    
    try {
      await connection.beginTransaction();
      
      if (type === '喂食') {
        await connection.query(
          'INSERT INTO food_records (amount) VALUES (?)',
          [amount]
        );
      }
      
      await connection.query(
        'INSERT INTO interaction_records (interaction_type, effect) VALUES (?, ?)',
        [type, effect]
      );
      
      await connection.commit();
      return true;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },

  // 获取所有互动记录
  async getAllInteractions() {
    const [rows] = await pool.query(
      'SELECT * FROM interaction_records ORDER BY interaction_time DESC'
    );
    return rows;
  },

  // 获取所有喂食记录
  async getAllFoodRecords() {
    const [rows] = await pool.query(
      'SELECT * FROM food_records ORDER BY feed_time DESC'
    );
    return rows;
  }
};

module.exports = History;