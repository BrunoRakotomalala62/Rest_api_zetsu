const axios = require('axios');

const meta = {
  name: 'Sherlock',
  path: '/sherlock?uid=&prompt=&imageUrl=',
  method: 'get',
  category: 'ai',
  author: 'OpenRouter'
};

function toBoldUnicode(text) {
  const boldMap = {
    'A': '𝗔', 'B': '𝗕', 'C': '𝗖', 'D': '𝗗', 'E': '𝗘', 'F': '𝗙', 'G': '𝗚', 'H': '𝗛', 'I': '𝗜', 'J': '𝗝',
    'K': '𝗞', 'L': '𝗟', 'M': '𝗠', 'N': '𝗡', 'O': '𝗢', 'P': '𝗣', 'Q': '𝗤', 'R': '𝗥', 'S': '𝗦', 'T': '𝗧',
    'U': '𝗨', 'V': '𝗩', 'W': '𝗪', 'X': '𝗫', 'Y': '𝗬', 'Z': '𝗭',
    'a': '𝗮', 'b': '𝗯', 'c': '𝗰', 'd': '𝗱', 'e': '𝗲', 'f': '𝗳', 'g': '𝗴', 'h': '𝗵', 'i': '𝗶', 'j': '𝗷',
    'k': '𝗸', 'l': '𝗹', 'm': '𝗺', 'n': '𝗻', 'o': '𝗼', 'p': '𝗽', 'q': '𝗾', 'r': '𝗿', 's': '𝘀', 't': '𝘁',
    'u': '𝘂', 'v': '𝘃', 'w': '𝘄', 'x': '𝘅', 'y': '𝘆', 'z': '𝘇',
    '0': '𝟬', '1': '𝟭', '2': '𝟮', '3': '𝟯', '4': '𝟰', '5': '𝟱', '6': '𝟲', '7': '𝟳', '8': '𝟴', '9': '𝟵'
  };
  return text.split('').map(char => boldMap[char] || char).join('');
}

function formatMarkdownToBold(text) {
  return text.replace(/^#{1,6}\s+(.+)$/gm, (match, title) => {
    return '\n' + toBoldUnicode(title) + '\n';
  });
}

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
  
  const apiKey = process.env.OPENROUTER_API_KEY;
  
  if (!apiKey) {
    return res.status(500).json({
      status: false,
      error: 'OPENROUTER_API_KEY not configured'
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
    const formattedResponse = formatMarkdownToBold(aiResponse);
    
    res.json({
      status: true,
      uid: uid,
      model: response.data.model,
      mode: imageUrl ? 'vision' : 'text',
      prompt: prompt,
      imageUrl: imageUrl || null,
      response: formattedResponse,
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
