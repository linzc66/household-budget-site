// HomeLedger demo data — a fictional household, November 2026.
// Every figure below is invented demo content typed by hand for this
// entry; it is not real financial data of any person.

export const HOUSEHOLD = {
  name: "Maple Street Household",
  members: ["Ana", "Ben", "Mia", "Leo"],
  month: "November 2026",
  currency: "USD",
};

// Monthly budget per spending category, in dollars.
export const CATEGORIES = [
  { id: "housing", label: "Housing", budget: 1850, color: "#2f6f4f", icon: "⌂" },
  { id: "groceries", label: "Groceries", budget: 720, color: "#4a9b6d", icon: "◉" },
  { id: "dining", label: "Dining Out", budget: 260, color: "#c98a2e", icon: "✿" },
  { id: "transport", label: "Transport", budget: 340, color: "#3d7ea6", icon: "➤" },
  { id: "utilities", label: "Utilities", budget: 290, color: "#7a6fb0", icon: "⚡" },
  { id: "entertainment", label: "Entertainment", budget: 180, color: "#c65b7c", icon: "♪" },
  { id: "health", label: "Health", budget: 220, color: "#5ba8a0", icon: "+" },
  { id: "shopping", label: "Shopping", budget: 300, color: "#a06b3d", icon: "▣" },
  { id: "education", label: "Education", budget: 260, color: "#6d8f3a", icon: "✎" },
  { id: "other", label: "Other", budget: 150, color: "#8a8a8a", icon: "•" },
];

// [day, description, category, amount, kind] — kind is "out" or "in".
// Amounts are dollars. November 2026, in the order they happened.
export const TRANSACTIONS = [
  [1, "Ana — monthly salary", "income", 4800, "in"],
  [1, "Mortgage payment", "housing", 1650, "out"],
  [1, "Home insurance (monthly share)", "housing", 118, "out"],
  [2, "Weekly shop — GreenMart", "groceries", 142, "out"],
  [3, "Electricity bill", "utilities", 96, "out"],
  [3, "Bus passes — Ben & Ana", "transport", 68, "out"],
  [4, "Dinner — Trattoria Verde", "dining", 54, "out"],
  [5, "Ben — monthly salary", "income", 4200, "in"],
  [5, "Kids' school lunch plan", "education", 120, "out"],
  [6, "Pharmacy — cold medicine", "health", 23, "out"],
  [7, "Weekly shop — GreenMart", "groceries", 128, "out"],
  [8, "Cinema — family movie night", "entertainment", 46, "out"],
  [9, "Petrol — family car", "transport", 52, "out"],
  [10, "Water bill", "utilities", 41, "out"],
  [11, "Mia — piano lesson", "education", 45, "out"],
  [12, "Takeaway — Thai Garden", "dining", 38, "out"],
  [13, "Weekly shop — GreenMart", "groceries", 156, "out"],
  [14, "Winter coats — Mia & Leo", "shopping", 132, "out"],
  [15, "Internet & phone", "utilities", 89, "out"],
  [15, "Ben — freelance design work", "income", 350, "in"],
  [16, "Dentist check-up — Leo", "health", 64, "out"],
  [17, "Groceries — corner market", "groceries", 87, "out"],
  [18, "Train tickets — weekend trip", "transport", 74, "out"],
  [19, "Lunch out — Ana & Ben", "dining", 31, "out"],
  [20, "Weekly shop — GreenMart", "groceries", 149, "out"],
  [21, "Streaming subscriptions", "entertainment", 24, "out"],
  [22, "New school shoes — Leo", "shopping", 58, "out"],
  [23, "Petrol — family car", "transport", 48, "out"],
  [24, "Heating bill", "utilities", 63, "out"],
  [25, "Groceries — corner market", "groceries", 92, "out"],
  [25, "Board games — family night", "entertainment", 39, "out"],
  [26, "Leo — football club fees", "education", 60, "out"],
  [27, "Thanksgiving groceries", "groceries", 118, "out"],
  [27, "Dinner — Bistro Nord", "dining", 67, "out"],
  [28, "Vitamins & first aid", "health", 31, "out"],
  [28, "Gift — birthday present", "other", 42, "out"],
  [28, "Transfer to savings", "savings", 1000, "out"],
];

// Savings goals, in dollars.
export const GOALS = [
  { id: "emergency", label: "Emergency fund", target: 6000, saved: 4150, note: "3 months of essential spending" },
  { id: "trip", label: "Summer trip to the coast", target: 2400, saved: 950, note: "Train, stay and food for four" },
  { id: "car", label: "Replace the family car", target: 12000, saved: 2300, note: "Saving $400 a month" },
];

// Bills coming up next, in dollars.
export const UPCOMING_BILLS = [
  { due: "Dec 1", label: "Mortgage payment", amount: 1650 },
  { due: "Dec 3", label: "Electricity (estimated)", amount: 98 },
  { due: "Dec 5", label: "Internet & phone", amount: 89 },
  { due: "Dec 10", label: "School lunch plan", amount: 120 },
  { due: "Dec 15", label: "Home insurance (monthly share)", amount: 118 },
];

// Spending in earlier months, for the trend chart (dollars).
export const PAST_MONTHS = [
  { month: "Jun", income: 9350, spent: 4680 },
  { month: "Jul", income: 9350, spent: 5120 },
  { month: "Aug", income: 9700, spent: 5440 },
  { month: "Sep", income: 9350, spent: 4890 },
  { month: "Oct", income: 9350, spent: 5010 },
];

export const TIPS = [
  "Groceries ran $152 over budget — the big Thanksgiving shop pushed it past the $720 limit.",
  "Dining out is on pace to finish about $70 under budget this month.",
  "Transport is $98 under budget: two car-free weekends helped.",
  "The emergency fund is 69% full — two more months at this pace.",
];
