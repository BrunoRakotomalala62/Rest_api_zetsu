const axios = require('axios');

const meta = {
  name: 'glm-4.5-air',
  path: '/glm?air=&uid=',
  method: 'get',
  category: 'ai',
  author: 'OpenRouter'
};

async function onStart({ req, res }) {
  const { air, uid } = req.query;
  
  if (!air || !uid) {
    return res.status(400).json({
      status: false,
      error: 'Both air and uid parameters are required',
      example: '/api/glm?air=Bonjour comment ça va ?&uid=123'
    });
  }
  
  // Support both OPENROUTER_API_KEY and OPENROUTE_API_KEY for compatibility
  const apiKey = process.env.OPENROUTER_API_KEY || process.env.OPENROUTE_API_KEY;
  
  if (!apiKey) {
    return res.status(500).json({
      status: false,
      error: 'OPENROUTER_API_KEY or OPENROUTE_API_KEY not configured'
    });
  }
  
  try {
    const response = await axios({
      method: 'POST',
      url: 'https://openrouter.ai/api/v1/chat/completions',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://rapido-api.replit.app',
        'X-Title': 'Rapido API'
      },
      data: {
        model: 'z-ai/glm-4.5-air:free',
        messages: [
          {
            role: 'user',
            content: air
          }
        ]
      }
    });
    
    const aiResponse = response.data.choices[0].message.content;
    
    res.json({
      status: true,
      uid: uid,
      model: 'z-ai/glm-4.5-air:free',
      query: air,
      response: aiResponse,
      usage: response.data.usage
    });
    
  } catch (error) {
    console.error('GLM-4.5-Air API Error:', error.response?.data || error.message);
    res.status(500).json({
      status: false,
      error: 'Failed to get response from GLM-4.5-Air',
      details: error.response?.data?.error || error.message
    });
  }
}

module.exports = { meta, onStart };
