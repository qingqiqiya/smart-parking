const express = require('express');
const router = express.Router();
const { User } = require('../models/MongoModels');

router.post('/register', async (req, res) => {
  const { username, email, password, phone } = req.body;

  if (!phone) {
    return res.status(400).json({ message: '手机号必须填写' });
  }

  try {
    const existingUser = await User.findOne({
      $or: [{ username }, { email }, { phone }]
    });

    if (existingUser) {
      return res.status(400).json({ message: '用户名、邮箱或手机号已存在' });
    }

    const user = new User({
      username,
      email,
      password,
      phone,
      plateNumbers: [],
      role: 'user'
    });

    await user.save();

    res.status(201).json({
      token: `token_${user._id}`,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        phone: user.phone,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: '注册失败' });
  }
});

router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  try {
    const user = await User.findOne({
      $or: [{ username }, { phone: username }]
    });

    if (!user) {
      return res.status(400).json({ message: '用户名/手机号或密码错误' });
    }

    if (user.password !== password) {
      return res.status(400).json({ message: '用户名/手机号或密码错误' });
    }

    res.json({
      token: `token_${user._id}`,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        phone: user.phone,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: '登录失败' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }
    res.json({
      id: user._id,
      username: user.username,
      email: user.email,
      phone: user.phone,
      plateNumbers: user.plateNumbers,
      role: user.role
    });
  } catch (error) {
    res.status(500).json({ message: '获取用户信息失败' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }

    res.json({
      id: user._id,
      username: user.username,
      email: user.email,
      phone: user.phone,
      plateNumbers: user.plateNumbers,
      role: user.role
    });
  } catch (error) {
    res.status(500).json({ message: '更新用户信息失败' });
  }
});

module.exports = router;