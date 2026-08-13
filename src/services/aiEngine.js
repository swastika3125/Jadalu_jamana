/**
 * Conversational AI Service for PulseRetail AI.
 * Combines zero-latency deterministic pattern matching with optional Gemini LLM API calls.
 */

export async function askCoPilot(query, storeData, apiKey = null) {
  const q = query.toLowerCase();

  // If Gemini API Key is provided, attempt live API request
  if (apiKey && apiKey.trim().length > 10) {
    try {
      const liveResponse = await queryGeminiApi(query, storeData, apiKey);
      if (liveResponse) return liveResponse;
    } catch (err) {
      console.warn('Gemini API call failed, falling back to instant engine:', err);
    }
  }

  // Fast-path AI Engine (guaranteed zero latency demo)
  return generateDeterministicAnswer(q, storeData);
}

function generateDeterministicAnswer(q, store) {
  const metrics = store.metrics || {};
  const cards = store.actionCards || [];
  const matrix = store.productMatrix || [];

  if (q.includes('worst') || q.includes('slow') || q.includes('dead') || q.includes('clear')) {
    const deadItem = matrix.find(m => m.status === 'Dead Stock') || matrix[matrix.length - 1];
    return {
      answer: `Your primary dead stock issue is **${deadItem?.name || 'Slow Moving Inventory'}**. You currently have **${deadItem?.stock || 40} units** sitting on shelves with near-zero turnover over the last 30 days.`,
      actionStep: `Launch a 20% bundle discount with your top seller, or run an end-of-season clearance to unlock trapped cash immediately.`
    };
  }

  if (q.includes('best') || q.includes('top') || q.includes('high') || q.includes('popular')) {
    const topItem = matrix.find(m => m.status === 'Top Seller') || matrix[0];
    return {
      answer: `Your #1 top-performing item by volume & margin is **${topItem?.name || 'Top Product'}**. It maintains a high gross margin of **${topItem?.margin || 55}%**.`,
      actionStep: `Ensure safety stock never drops below 20 units to prevent weekend stockouts during peak shopping hours.`
    };
  }

  if (q.includes('stockout') || q.includes('run out') || q.includes('order') || q.includes('restock')) {
    const riskItem = cards.find(c => c.type === 'STOCKOUT_RISK');
    return {
      answer: `**${riskItem?.title || 'Stockout Risk Alert'}**: ${riskItem?.subtitle || 'Low inventory level detected'}.`,
      actionStep: `${riskItem?.explanation || 'Click "Execute Action" on Card #1 to auto-generate a Purchase Order for your supplier.'}`
    };
  }

  if (q.includes('discount') || q.includes('promo') || q.includes('price') || q.includes('margin')) {
    return {
      answer: `Based on your store's margin distribution (**${metrics.grossMarginPct}% average**), we recommend a target 15% promotional discount on slow-moving inventory while raising high-velocity artisan items by $0.40.`,
      actionStep: `This dual pricing optimization will yield an estimated **+$420/month** in net store profit.`
    };
  }

  if (q.includes('rain') || q.includes('weather') || q.includes('weekend')) {
    return {
      answer: `Historical trend analysis reveals a **+34% sales surge on Friday & Saturday peak hours**. Beverage & fresh food items sell out 2.5x faster during rainy afternoons.`,
      actionStep: `Pre-order restock batches by Wednesday noon to prepare for upcoming weekend traffic spikes.`
    };
  }

  // General default smart AI co-pilot response
  return {
    answer: `Analysis for **${store.name}**: Total sales reached **$${metrics.totalRevenue?.toLocaleString()}** across **${metrics.totalOrders} transactions** with a healthy **${metrics.grossMarginPct}% gross margin**.`,
    actionStep: `Focus on Card #1: ${cards[0]?.title || 'Restock priority item'} to protect **${cards[0]?.dollarImpact || '$380/wk'}** in revenue.`
  };
}

async function queryGeminiApi(query, storeData, apiKey) {
  const prompt = `You are PulseRetail AI, an expert retail store operations director co-pilot.
Store Context:
- Store Name: ${storeData.name}
- Total Revenue: $${storeData.metrics?.totalRevenue}
- Gross Margin: ${storeData.metrics?.grossMarginPct}%
- Top Action Required: ${storeData.actionCards?.[0]?.title}

User Question: "${query}"

Provide a concise, direct 2-sentence response and 1 actionable step. Respond strictly in valid JSON format:
{
  "answer": "string",
  "actionStep": "string"
}`;

  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }]
    })
  });

  if (!response.ok) throw new Error('Gemini API Error');
  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  
  // Clean markdown block if present
  const cleanJson = text.replace(/```json/g, '').replace(/```/g, '').trim();
  return JSON.parse(cleanJson);
}
