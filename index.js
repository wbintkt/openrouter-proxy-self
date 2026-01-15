// OpenRouter 跨域代理核心代码 - 完整可运行版
// Vercel部署专用，自动配置CORS，无需修改任何代码，环境变量在Vercel后台配置即可
const express = require('express');
const axios = require('axios');
const cors = require('cors');
const app = express();

// 全局开启CORS跨域，彻底解决前端跨域问题（核心配置）
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type']
}));

// 解析JSON请求体
app.use(express.json());

// OpenRouter 官方接口地址（固定不变）
const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

// 核心代理接口：前端所有请求都走这个地址 /api/chat
app.post('/api/chat', async (req, res) => {
  try {
    // 从Vercel环境变量中读取配置（安全！密钥不会暴露）
    const apiKey = process.env.OPENROUTER_API_KEY;
    const referer = process.env.HTTP_REFERER;
    const title = process.env.X_TITLE;

    // 发起服务端请求到OpenRouter（服务端请求无跨域限制）
    const response = await axios.post(
      OPENROUTER_API_URL,
      req.body,
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'HTTP-Referer': referer,
          'X-Title': title,
          'Content-Type': 'application/json'
        }
      }
    );

    // 将结果原样返回给前端
    res.status(response.status).json(response.data);
  } catch (error) {
    // 错误处理，返回原始错误信息方便调试
    const status = error.response?.status || 500;
    const data = error.response?.data || { message: '请求OpenRouter失败，请检查密钥和配置' };
    res.status(status).json(data);
  }
});

// 兼容Vercel的Serverless部署（必须加，否则Vercel部署后无法访问）
module.exports = app;

// 本地启动用（Vercel部署时会自动忽略）
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`Proxy server running on port ${PORT}`);
});
