export const subscriptions = [
  {
    id: 1,
    name: "Netflix",
    amount: 15.99,
    frequency: "monthly",
    nextCharge: "2025-07-18",
    logo: "https://logo.clearbit.com/netflix.com",
    category: "Entertainment",
    status: "active",
    lastUsed: "2025-07-14",
    usageScore: 85,
    healthScore: 92,
    priceHistory: [15.99, 13.99, 13.99],
    priceChange: "+18%",
    alternatives: [
      { name: "Hulu", price: 7.99, savings: 8.00 },
      { name: "Apple TV+", price: 6.99, savings: 9.00 }
    ],
    cancelUrl: "https://netflix.com/cancel",
    features: ["4K", "Multiple screens", "Downloads"],
    yearlyEquivalent: 191.88,
    costPerUse: 0.53,
    daysUnused: 1,
    cancellationDifficulty: "easy",
    familyPlanAvailable: true,
    annualDiscountAvailable: false
  },
  {
    id: 2,
    name: "Spotify",
    amount: 9.99,
    frequency: "monthly",
    nextCharge: "2025-07-22",
    logo: "https://logo.clearbit.com/spotify.com",
    category: "Entertainment",
    status: "active",
    lastUsed: "2025-07-15",
    usageScore: 95,
    healthScore: 88,
    priceHistory: [9.99, 9.99, 7.99],
    priceChange: "+25%",
    alternatives: [
      { name: "Apple Music", price: 10.99, savings: -1.00 },
      { name: "YouTube Music", price: 9.99, savings: 0.00 }
    ],
    cancelUrl: "https://spotify.com/cancel",
    features: ["Offline", "No ads", "High quality"],
    yearlyEquivalent: 119.88,
    costPerUse: 0.33,
    daysUnused: 0,
    cancellationDifficulty: "easy",
    familyPlanAvailable: true,
    annualDiscountAvailable: true
  },
  {
    id: 3,
    name: "ChatGPT Plus",
    amount: 20.00,
    frequency: "monthly",
    nextCharge: "2025-07-16",
    logo: "https://logo.clearbit.com/openai.com",
    category: "Productivity",
    status: "active",
    lastUsed: "2025-07-15",
    usageScore: 75,
    healthScore: 85,
    priceHistory: [20.00, 20.00, 20.00],
    priceChange: null,
    alternatives: [
      { name: "Claude Pro", price: 20.00, savings: 0.00 },
      { name: "Google Bard", price: 0.00, savings: 20.00 }
    ],
    cancelUrl: "https://chat.openai.com/settings",
    features: ["GPT-4", "Priority access", "No limits"],
    yearlyEquivalent: 240.00,
    costPerUse: 1.33,
    daysUnused: 0,
    cancellationDifficulty: "easy",
    familyPlanAvailable: false,
    annualDiscountAvailable: false
  },
  {
    id: 4,
    name: "Adobe Creative Cloud",
    amount: 52.99,
    frequency: "monthly",
    nextCharge: "2025-07-25",
    logo: "https://logo.clearbit.com/adobe.com",
    category: "Creative",
    status: "active",
    lastUsed: "2025-05-29",
    usageScore: 15,
    healthScore: 23,
    priceHistory: [52.99, 49.99, 49.99],
    priceChange: "+6%",
    alternatives: [
      { name: "Canva Pro", price: 12.99, savings: 40.00 },
      { name: "Figma", price: 12.00, savings: 40.99 }
    ],
    cancelUrl: "https://adobe.com/cancel",
    features: ["Photoshop", "Illustrator", "Premiere Pro"],
    yearlyEquivalent: 635.88,
    costPerUse: 17.66,
    daysUnused: 47,
    cancellationDifficulty: "hard",
    familyPlanAvailable: false,
    annualDiscountAvailable: true
  },
  {
    id: 5,
    name: "GitHub Pro",
    amount: 4.00,
    frequency: "monthly",
    nextCharge: "2025-07-20",
    logo: "https://logo.clearbit.com/github.com",
    category: "Development",
    status: "active",
    lastUsed: "2025-07-15",
    usageScore: 90,
    healthScore: 95,
    priceHistory: [4.00, 4.00, 4.00],
    priceChange: null,
    alternatives: [
      { name: "GitLab Premium", price: 4.00, savings: 0.00 },
      { name: "Bitbucket", price: 3.00, savings: 1.00 }
    ],
    cancelUrl: "https://github.com/settings/billing",
    features: ["Private repos", "Advanced tools", "Insights"],
    yearlyEquivalent: 48.00,
    costPerUse: 0.13,
    daysUnused: 0,
    cancellationDifficulty: "easy",
    familyPlanAvailable: false,
    annualDiscountAvailable: true
  },
  {
    id: 6,
    name: "Figma",
    amount: 12.00,
    frequency: "monthly",
    nextCharge: "2025-07-19",
    logo: "https://logo.clearbit.com/figma.com",
    category: "Design",
    status: "active",
    lastUsed: "2025-07-13",
    usageScore: 80,
    healthScore: 88,
    priceHistory: [12.00, 12.00, 12.00],
    priceChange: null,
    alternatives: [
      { name: "Sketch", price: 10.00, savings: 2.00 },
      { name: "Adobe XD", price: 9.99, savings: 2.01 }
    ],
    cancelUrl: "https://figma.com/settings",
    features: ["Collaboration", "Prototyping", "Dev handoff"],
    yearlyEquivalent: 144.00,
    costPerUse: 0.80,
    daysUnused: 2,
    cancellationDifficulty: "easy",
    familyPlanAvailable: true,
    annualDiscountAvailable: true
  },
  {
    id: 7,
    name: "Apple Music",
    amount: 10.99,
    frequency: "monthly",
    nextCharge: "2025-07-28",
    logo: "https://logo.clearbit.com/apple.com",
    category: "Entertainment",
    status: "active",
    lastUsed: "2025-07-12",
    usageScore: 45,
    healthScore: 65,
    priceHistory: [10.99, 9.99, 9.99],
    priceChange: "+10%",
    alternatives: [
      { name: "Spotify", price: 9.99, savings: 1.00 },
      { name: "YouTube Music", price: 9.99, savings: 1.00 }
    ],
    cancelUrl: "https://music.apple.com/cancel",
    features: ["Lossless", "Spatial Audio", "No ads"],
    yearlyEquivalent: 131.88,
    costPerUse: 1.22,
    daysUnused: 3,
    cancellationDifficulty: "easy",
    familyPlanAvailable: true,
    annualDiscountAvailable: false
  },
  {
    id: 8,
    name: "AWS",
    amount: 247.83,
    frequency: "monthly",
    nextCharge: "2025-07-30",
    logo: "https://logo.clearbit.com/aws.amazon.com",
    category: "Development",
    status: "active",
    lastUsed: "2025-07-15",
    usageScore: 100,
    healthScore: 70,
    priceHistory: [247.83, 412.50, 89.23],
    priceChange: "-40%",
    alternatives: [
      { name: "Google Cloud", price: 200.00, savings: 47.83 },
      { name: "Azure", price: 220.00, savings: 27.83 }
    ],
    cancelUrl: "https://aws.amazon.com/billing",
    features: ["EC2", "S3", "Lambda", "RDS"],
    yearlyEquivalent: 2973.96,
    costPerUse: 8.26,
    daysUnused: 0,
    cancellationDifficulty: "hard",
    familyPlanAvailable: false,
    annualDiscountAvailable: true
  },
  {
    id: 9,
    name: "Notion",
    amount: 8.00,
    frequency: "monthly",
    nextCharge: "2025-07-17",
    logo: "https://logo.clearbit.com/notion.so",
    category: "Productivity",
    status: "active",
    lastUsed: "2025-07-14",
    usageScore: 70,
    healthScore: 82,
    priceHistory: [8.00, 8.00, 5.00],
    priceChange: "+60%",
    alternatives: [
      { name: "Obsidian", price: 0.00, savings: 8.00 },
      { name: "Roam Research", price: 15.00, savings: -7.00 }
    ],
    cancelUrl: "https://notion.so/settings",
    features: ["Databases", "AI", "Collaboration"],
    yearlyEquivalent: 96.00,
    costPerUse: 0.53,
    daysUnused: 1,
    cancellationDifficulty: "medium",
    familyPlanAvailable: false,
    annualDiscountAvailable: true
  },
  {
    id: 10,
    name: "Disney+",
    amount: 7.99,
    frequency: "monthly",
    nextCharge: "2025-07-24",
    logo: "https://logo.clearbit.com/disneyplus.com",
    category: "Entertainment",
    status: "active",
    lastUsed: "2025-06-20",
    usageScore: 25,
    healthScore: 45,
    priceHistory: [7.99, 7.99, 6.99],
    priceChange: "+14%",
    alternatives: [
      { name: "Hulu + Disney+", price: 9.99, savings: -2.00 },
      { name: "Cancel", price: 0.00, savings: 7.99 }
    ],
    cancelUrl: "https://disneyplus.com/cancel",
    features: ["Marvel", "Star Wars", "Pixar", "4K"],
    yearlyEquivalent: 95.88,
    costPerUse: 3.20,
    daysUnused: 25,
    cancellationDifficulty: "easy",
    familyPlanAvailable: false,
    annualDiscountAvailable: true
  }
];

export const getTotalMonthlySpend = () => {
  return subscriptions.reduce((total, sub) => total + sub.amount, 0);
};

export const getActiveSubscriptions = () => {
  return subscriptions.filter(sub => sub.status === 'active');
};

export const getInactiveSubscriptions = () => {
  return subscriptions.filter(sub => sub.status === 'inactive');
};

export const getUpcomingCharges = () => {
  const today = new Date();
  const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
  
  return subscriptions.filter(sub => {
    const chargeDate = new Date(sub.nextCharge);
    return chargeDate >= today && chargeDate <= nextWeek;
  });
};

// AI Recommendations Logic
export const generateRecommendations = () => {
  const recommendations = [];
  
  // Zombie Detection - Unused subscriptions
  subscriptions.forEach(sub => {
    if (sub.daysUnused > 30 && sub.status === 'active') {
      recommendations.push({
        id: `cancel-${sub.id}`,
        type: "cancel",
        priority: "high",
        title: `Cancel ${sub.name}`,
        subtitle: `No usage in ${sub.daysUnused} days`,
        savings: sub.amount * 12,
        confidence: Math.min(95, 60 + sub.daysUnused),
        action: "Cancel Now",
        subscription: sub
      });
    }
  });
  
  // Duplicate Detection - Multiple entertainment services
  const entertainmentSubs = subscriptions.filter(sub => 
    sub.category === 'Entertainment' && sub.status === 'active'
  );
  
  if (entertainmentSubs.length > 2) {
    const totalSavings = Math.min(...entertainmentSubs.map(s => s.amount)) * 12;
    recommendations.push({
      id: 'consolidate-entertainment',
      type: "consolidate",
      priority: "medium",
      title: "Too Many Entertainment Services",
      subtitle: `You have ${entertainmentSubs.length} entertainment subscriptions`,
      savings: totalSavings,
      confidence: 75,
      action: "Optimize",
      subscriptions: entertainmentSubs
    });
  }
  
  // Music Service Duplicates
  const musicServices = subscriptions.filter(sub => 
    (sub.name.includes('Spotify') || sub.name.includes('Apple Music')) && sub.status === 'active'
  );
  
  if (musicServices.length > 1) {
    const savings = Math.min(...musicServices.map(s => s.amount)) * 12;
    recommendations.push({
      id: 'consolidate-music',
      type: "consolidate",
      priority: "high",
      title: "Duplicate Music Services",
      subtitle: `Paying for both ${musicServices.map(s => s.name).join(' and ')}`,
      savings: savings,
      confidence: 90,
      action: "Pick One",
      subscriptions: musicServices
    });
  }
  
  // Price Increase Detection
  subscriptions.forEach(sub => {
    if (sub.priceChange && sub.priceChange.includes('+')) {
      const bestAlternative = sub.alternatives?.find(alt => alt.savings > 0);
      if (bestAlternative) {
        recommendations.push({
          id: `price-alert-${sub.id}`,
          type: "price_alert",
          priority: "medium",
          title: `${sub.name} Price Increased`,
          subtitle: `Up ${sub.priceChange} • Consider alternatives`,
          savings: bestAlternative.savings * 12,
          confidence: 70,
          action: "Compare Options",
          subscription: sub,
          alternative: bestAlternative
        });
      }
    }
  });
  
  // Family Plan Opportunities
  subscriptions.forEach(sub => {
    if (sub.familyPlanAvailable && sub.usageScore > 60) {
      const familyPlanSavings = sub.amount * 0.6 * 12; // Assume 60% savings with family plan
      recommendations.push({
        id: `family-plan-${sub.id}`,
        type: "optimize",
        priority: "low",
        title: `${sub.name} Family Plan Available`,
        subtitle: `Share with family and save money`,
        savings: familyPlanSavings,
        confidence: 60,
        action: "Start Family Plan",
        subscription: sub
      });
    }
  });
  
  return recommendations
    .sort((a, b) => {
      // Sort by priority first, then by savings
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority];
      if (priorityDiff !== 0) return priorityDiff;
      return b.savings - a.savings;
    })
    .slice(0, 3); // Return top 3 recommendations
};

// Calculate health score for subscription
export const calculateHealthScore = (subscription) => {
  let score = 50; // Base score
  
  // Usage factor (0-40 points)
  const usagePoints = Math.min(40, subscription.usageScore * 0.4);
  score += usagePoints;
  
  // Price stability (0-20 points)
  const priceStability = subscription.priceChange?.includes('+') ? 0 : 20;
  score += priceStability;
  
  // Value factor (0-20 points)
  const valuePoints = subscription.costPerUse < 1 ? 20 : 10;
  score += valuePoints;
  
  // Recent usage boost (0-20 points)
  const recencyPoints = Math.max(0, 20 - subscription.daysUnused);
  score += recencyPoints;
  
  return Math.min(100, Math.max(0, Math.round(score)));
};

// Get health score color
export const getHealthScoreColor = (score) => {
  if (score >= 80) return '#16a34a'; // Green
  if (score >= 60) return '#f59e0b'; // Yellow
  return '#dc2626'; // Red
};

// Get usage score color and label
export const getUsageInfo = (usageScore) => {
  if (usageScore >= 80) return { color: '#16a34a', label: 'Heavy Use' };
  if (usageScore >= 40) return { color: '#f59e0b', label: 'Moderate Use' };
  return { color: '#dc2626', label: 'Light Use' };
};
