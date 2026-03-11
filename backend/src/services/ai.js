const { GoogleGenerativeAI } = require('@google/generative-ai');

const generateSummary = async (data) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured.');
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

  // Convert the array of objects into a JSON string for the prompt
  // If the dataset is too large, we might need a more sophisticated summarization or map-reduce approach
  // For the prompt requirement, we assume a reasonable amount of data to fit context limits.
  const dataString = JSON.stringify(data.slice(0, 1000)); // slice to prevent token overflow just in case

  const prompt = `
    You are an expert Sales Analyst. I will provide you with a JSON array of sales data.
    Please analyze this data and provide a concise, professional executive summary of the performance.
    
    In the summary:
    1. Highlight total revenue and units sold (aggregate the data).
    2. Identify top-performing regions and product categories.
    3. Point out any notable trends or cancelled orders.
    4. Keep it exactly between 3 to 5 paragraphs.
    
    Data:
    ${dataString}
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    return text;
  } catch (error) {
    throw new Error(`AI Summarization Error: ${error.message}`);
  }
};

module.exports = { generateSummary };
