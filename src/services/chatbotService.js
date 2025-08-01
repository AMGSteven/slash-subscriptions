import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: import.meta.env.VITE_OPENAI_API_KEY,
  dangerouslyAllowBrowser: true // Note: In production, API calls should be made from a backend
});

export class ChatbotService {
  constructor() {
    this.conversationHistory = [];
  }

  async analyzeSubscriptionData(subscriptionData, userQuestion) {
    try {
      const {
        subscriptions,
        totalSpending,
        subscriptionsByCategory,
        upcomingPayments,
        connectedAccounts,
        hasRealData
      } = subscriptionData;

      // Create a comprehensive data summary for the AI
      const dataContext = this.formatSubscriptionDataForAI({
        subscriptions,
        totalSpending,
        subscriptionsByCategory,
        upcomingPayments,
        connectedAccounts,
        hasRealData
      });

      const systemPrompt = `You are a sophisticated AI financial assistant that specializes in subscription management and spending analysis. 
      You have access to the user's real subscription data from their connected bank accounts and manual entries.
      
      Your capabilities:
      - Analyze spending patterns and trends
      - Identify optimization opportunities
      - Provide personalized financial insights
      - Suggest ways to save money
      - Compare subscriptions and recommend alternatives
      - Alert about duplicate or unused subscriptions
      - Help with budgeting and financial planning
      
      Always provide specific, actionable insights based on the actual data. Be helpful, accurate, and focus on practical advice.
      If asked about something not in the data, explain what data you have access to.`;

      const userPrompt = `User's Subscription Data:
${dataContext}

User Question: ${userQuestion}

Please analyze the user's subscription data and provide helpful, specific insights and recommendations.`;

      const response = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        max_tokens: 800,
        temperature: 0.7,
      });

      const answer = response.choices[0].message.content;
      
      // Store in conversation history
      this.conversationHistory.push({
        question: userQuestion,
        answer: answer,
        timestamp: new Date().toISOString(),
        dataType: 'subscription_analysis'
      });

      return answer;
    } catch (error) {
      console.error('Error calling OpenAI API:', error);
      throw new Error('Failed to get AI response. Please check your API key and try again.');
    }
  }

  formatSubscriptionDataForAI(data) {
    const { subscriptions, totalSpending, subscriptionsByCategory, upcomingPayments, hasRealData } = data;
    
    let context = `=== SUBSCRIPTION ANALYSIS DATA ===\n\n`;
    
    // Data source info
    context += `Data Source: ${hasRealData ? 'Real bank account data via Plaid' : 'Demo/Manual data only'}\n`;
    context += `Total Subscriptions: ${subscriptions.length}\n`;
    context += `Monthly Spending: $${totalSpending.toFixed(2)}\n`;
    context += `Annual Spending: $${(totalSpending * 12).toFixed(2)}\n\n`;
    
    // Individual subscriptions
    context += `=== INDIVIDUAL SUBSCRIPTIONS ===\n`;
    subscriptions.forEach(sub => {
      context += `• ${sub.name || sub.cleanName || 'Unknown Service'}\n`;
      context += `  - Amount: $${sub.amount}/month\n`;
      context += `  - Category: ${sub.category || 'Uncategorized'}\n`;
      context += `  - Status: ${sub.status || 'active'}\n`;
      context += `  - Next Charge: ${sub.nextCharge ? new Date(sub.nextCharge).toLocaleDateString() : 'Unknown'}\n`;
      if (sub.frequency && sub.frequency !== 'monthly') {
        context += `  - Frequency: ${sub.frequency}\n`;
      }
      if (sub.source === 'plaid') {
        context += `  - Detected from bank account\n`;
      }
      context += `\n`;
    });
    
    // Category breakdown
    context += `=== SPENDING BY CATEGORY ===\n`;
    Object.entries(subscriptionsByCategory).forEach(([category, subs]) => {
      const categoryTotal = subs.reduce((sum, sub) => sum + (sub.amount || 0), 0);
      context += `• ${category}: $${categoryTotal.toFixed(2)}/month (${subs.length} subscription${subs.length > 1 ? 's' : ''})\n`;
    });
    
    // Upcoming payments
    if (upcomingPayments.length > 0) {
      context += `\n=== UPCOMING PAYMENTS (Next 30 Days) ===\n`;
      upcomingPayments.slice(0, 10).forEach(sub => {
        context += `• ${sub.name}: $${sub.amount} on ${new Date(sub.nextCharge).toLocaleDateString()}\n`;
      });
    }
    
    return context;
  }

  async analyzePageContent(pageContent, userQuestion) {
    try {
      const systemPrompt = `You are an AI assistant that analyzes web page content and answers user questions about it. 
      You have been given the content of a web page and should provide helpful, accurate answers based on that content.
      If the question cannot be answered from the provided content, politely explain that you need more information.`;

      const userPrompt = `Page Content:
${pageContent}

User Question: ${userQuestion}

Please analyze the page content and provide a helpful answer to the user's question.`;

      const response = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        max_tokens: 500,
        temperature: 0.7,
      });

      const answer = response.choices[0].message.content;
      
      // Store in conversation history
      this.conversationHistory.push({
        question: userQuestion,
        answer: answer,
        timestamp: new Date().toISOString(),
        dataType: 'page_content'
      });

      return answer;
    } catch (error) {
      console.error('Error calling OpenAI API:', error);
      throw new Error('Failed to get AI response. Please check your API key and try again.');
    }
  }

  async continueConversation(userMessage, subscriptionData = null) {
    try {
      let systemContent = `You are a sophisticated AI financial assistant specializing in subscription management.`;
      
      if (subscriptionData) {
        systemContent += ` You have access to the user's subscription data and should provide specific insights based on their actual financial information.`;
      }
      
      const messages = [
        { 
          role: "system", 
          content: systemContent
        }
      ];

      // Add recent conversation history
      this.conversationHistory.slice(-5).forEach(item => {
        messages.push({ role: "user", content: item.question });
        messages.push({ role: "assistant", content: item.answer });
      });

      // Add current subscription context if available
      if (subscriptionData) {
        const contextSummary = this.formatSubscriptionDataForAI(subscriptionData);
        messages.push({ 
          role: "system", 
          content: `Current Subscription Data: ${contextSummary.substring(0, 1000)}...` 
        });
      }

      messages.push({ role: "user", content: userMessage });

      const response = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: messages,
        max_tokens: 800,
        temperature: 0.7,
      });

      const answer = response.choices[0].message.content;
      
      this.conversationHistory.push({
        question: userMessage,
        answer: answer,
        timestamp: new Date().toISOString(),
        dataType: subscriptionData ? 'subscription_analysis' : 'general'
      });

      return answer;
    } catch (error) {
      console.error('Error in conversation:', error);
      throw new Error('Failed to continue conversation. Please try again.');
    }
  }

  getConversationHistory() {
    return this.conversationHistory;
  }

  clearHistory() {
    this.conversationHistory = [];
  }
}

// Function to extract text content from the current page
export function extractPageContent() {
  // Remove script and style elements
  const elementsToRemove = document.querySelectorAll('script, style, nav, header, footer');
  const clonedDoc = document.cloneNode(true);
  
  elementsToRemove.forEach(el => {
    if (clonedDoc.contains(el)) {
      clonedDoc.removeChild(el);
    }
  });

  // Get main content areas
  const contentSelectors = [
    'main',
    '[role="main"]', 
    '.content',
    '.main-content',
    'article',
    '.article',
    '#content',
    'body'
  ];

  let content = '';
  
  for (const selector of contentSelectors) {
    const element = document.querySelector(selector);
    if (element) {
      content = element.innerText || element.textContent || '';
      break;
    }
  }

  // Fallback to body content if no specific content area found
  if (!content) {
    content = document.body.innerText || document.body.textContent || '';
  }

  // Clean up the content
  return content
    .replace(/\s+/g, ' ') // Replace multiple whitespace with single space
    .replace(/\n+/g, '\n') // Replace multiple newlines with single newline
    .trim()
    .substring(0, 4000); // Limit content length to stay within token limits
}
