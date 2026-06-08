const express = require('express');
const router = express.Router();
const PetStats = require('../models/PetStats');
const History = require('../models/History');

// 获取宠物状态
router.get('/stats', async (req, res) => {
  try {
    let pet = await PetStats.getLatest();
    
    if (!pet) {
      // 如果没有记录，创建一条新记录（带默认名字）
      const id = await PetStats.create(100, 100, 0, '小狗狗');
      pet = await PetStats.getLatest();
    }
    
    res.json(pet);
  } catch (error) {
    console.error('Error fetching pet stats:', error);
    res.status(500).json({ error: 'Database error' });
  }
});

// 喂食
router.post('/feed', async (req, res) => {
  try {
    let pet = await PetStats.getLatest();
    
    if (!pet) {
      return res.status(404).json({ error: 'Pet not found' });
    }
    
    const amount = 10;
    const newHunger = Math.min(100, pet.hunger + amount);
    
    // 使用事务确保数据一致性
    const connection = await require('../models/db').getConnection();
    
    try {
      await connection.beginTransaction();
      
      // 更新宠物状态
      await connection.query(
        'UPDATE pet_stats SET hunger = ? WHERE id = ?',
        [newHunger, pet.id]
      );
      
      // 添加喂食记录
      await connection.query(
        'INSERT INTO food_records (amount) VALUES (?)',
        [amount]
      );
      
      // 添加互动记录
      await connection.query(
        'INSERT INTO interaction_records (interaction_type, effect) VALUES (?, ?)',
        ['喂食', amount]
      );
      
      await connection.commit();
      res.json({ success: true, hunger: newHunger });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Error feeding pet:', error);
    res.status(500).json({ error: 'Database error' });
  }
});

// 抚摸
router.post('/pet', async (req, res) => {
  try {
    let pet = await PetStats.getLatest();
    
    if (!pet) {
      return res.status(404).json({ error: 'Pet not found' });
    }
    
    const happinessEffect = 10;
    const intimacyEffect = 5;
    const newHappiness = Math.min(100, pet.happiness + happinessEffect);
    const newIntimacy = Math.min(100, pet.intimacy + intimacyEffect);
    
    // 使用事务确保数据一致性
    const connection = await require('../models/db').getConnection();
    
    try {
      await connection.beginTransaction();
      
      // 更新宠物状态
      await connection.query(
        'UPDATE pet_stats SET happiness = ?, intimacy = ? WHERE id = ?',
        [newHappiness, newIntimacy, pet.id]
      );
      
      // 添加互动记录（抚摸）
      await connection.query(
        'INSERT INTO interaction_records (interaction_type, effect) VALUES (?, ?)',
        ['抚摸', happinessEffect + intimacyEffect]
      );
      
      await connection.commit();
      res.json({ success: true, happiness: newHappiness, intimacy: newIntimacy });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Error petting pet:', error);
    res.status(500).json({ error: 'Database error' });
  }
});

// 遛狗
router.post('/walk', async (req, res) => {
  try {
    let pet = await PetStats.getLatest();
    
    if (!pet) {
      return res.status(404).json({ error: 'Pet not found' });
    }
    
    // 随机触发彩蛋事件
    const random = Math.random();
    let result = '';
    let happinessChange = 5;
    let intimacyChange = 5;
    
    if (random < 0.33) {
      // 找到骨头，愉悦度+1
      result = '找到骨头';
      happinessChange += 1;
    } else if (random < 0.66) {
      // 交到新朋友，亲密度+10
      result = '交到朋友';
      intimacyChange += 10;
    } else {
      // 什么也没发生
      result = '安静散步';
    }
    
    const newHappiness = Math.min(100, pet.happiness + happinessChange);
    const newIntimacy = Math.min(100, pet.intimacy + intimacyChange);
    
    // 使用事务确保数据一致性
    const connection = await require('../models/db').getConnection();
    
    try {
      await connection.beginTransaction();
      
      // 更新宠物状态
      await connection.query(
        'UPDATE pet_stats SET happiness = ?, intimacy = ? WHERE id = ?',
        [newHappiness, newIntimacy, pet.id]
      );
      
      // 添加互动记录（遛狗）
      await connection.query(
        'INSERT INTO interaction_records (interaction_type, effect) VALUES (?, ?)',
        ['遛狗', happinessChange + intimacyChange]
      );
      
      await connection.commit();
      res.json({ 
        success: true, 
        result,
        happiness: newHappiness, 
        intimacy: newIntimacy 
      });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Error walking pet:', error);
    res.status(500).json({ error: 'Database error' });
  }
});

// 获取历史统计数据（过去7天）
router.get('/history', async (req, res) => {
  try {
    const pool = require('../models/db');
    const [rows] = await pool.query(`
      SELECT 
        DATE(created_at) as date,
        AVG(hunger) as hunger,
        AVG(happiness) as happiness,
        AVG(intimacy) as intimacy
      FROM pet_stats 
      WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
      GROUP BY DATE(created_at)
      ORDER BY date ASC
    `);
    
    res.json(rows);
  } catch (error) {
    console.error('Error fetching pet history:', error);
    res.status(500).json({ error: 'Database error' });
  }
});

// 获取互动历史记录
router.get('/interactions', async (req, res) => {
  try {
    const interactions = await History.getAllInteractions();
    res.json(interactions);
  } catch (error) {
    console.error('Error fetching interactions:', error);
    res.status(500).json({ error: 'Database error' });
  }
});

// 获取喂食历史记录
router.get('/food-records', async (req, res) => {
  try {
    const records = await History.getAllFoodRecords();
    res.json(records);
  } catch (error) {
    console.error('Error fetching food records:', error);
    res.status(500).json({ error: 'Database error' });
  }
});

// 给狗狗取名
router.post('/name', async (req, res) => {
  try {
    const { name } = req.body;
    
    if (!name || name.trim() === '') {
      return res.status(400).json({ error: '名字不能为空' });
    }
    
    let pet = await PetStats.getLatest();
    
    if (!pet) {
      // 如果没有记录，创建一条新记录并设置名字
      const id = await PetStats.create(100, 100, 0, name.trim());
      pet = await PetStats.getLatest();
    } else {
      // 更新名字
      await PetStats.updateName(pet.id, name.trim());
      pet = await PetStats.getLatest();
    }
    
    res.json({ success: true, name: pet.name });
  } catch (error) {
    console.error('Error updating pet name:', error);
    res.status(500).json({ error: 'Database error' });
  }
});

module.exports = router;