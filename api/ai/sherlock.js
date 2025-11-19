const axios = require('axios');

const meta = {
  name: 'Sherlock',
  path: '/sherlock?uid=&prompt=',
  method: 'get',
  category: 'ai',
  author: 'OpenRouter'
};

async function onStart({ req, res }) {
  const { uid, prompt, imageUrl } = req.query;
  
  if (!uid || !prompt) {
    return res.status(400).json({
      status: false,
      error: 'Both uid and prompt parameters are required',
      example: '/api/sherlock?uid=123&prompt=Hello',
      exampleWithImage: '/api/sherlock?uid=123&prompt=Describe this image&imageUrl=https://example.com/image.jpg'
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
    // Build message content based on whether image is provided
    let messageContent;
    
    if (imageUrl) {
      // Vision mode: send image + prompt
      messageContent = [
        {
          type: "text",
          text: prompt
        },
        {
          type: "image_url",
          image_url: {
            url: imageUrl
          }
        }
      ];
    } else {
      // Text-only mode
      messageContent = prompt;
    }
    
    const response = await axios({
      method: 'POST',
      url: 'https://openrouter.ai/api/v1/chat/completions',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://rapido-api.replit.app',
        'X-Title': 'Rapido API - Sherlock'
      },
      data: {
        // Use Sherlock Dash Alpha - free multimodal model with vision support
        model: 'openrouter/sherlock-dash-alpha',
        messages: [
          {
            role: 'user',
            content: messageContent
          }
        ]
      }
    });
    
    const aiResponse = response.data.choices[0].message.content;
    
    res.json({
      status: true,
      uid: uid,
      model: response.data.model,
      mode: imageUrl ? 'vision' : 'text',
      prompt: prompt,
      imageUrl: imageUrl || null,
      response: aiResponse,
      usage: response.data.usage
    });
    
  } catch (error) {
    console.error('Sherlock API Error:', error.response?.data || error.message);
    res.status(500).json({
      status: false,
      error: 'Failed to get response from Sherlock',
      details: error.response?.data?.error || error.message
    });
  }
}

module.exports = { meta, onStart };
