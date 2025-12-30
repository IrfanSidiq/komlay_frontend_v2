export const MOCK_USERS = [
  { id: 1, full_name: "Admin User", email: "admin@company.com", role: "ADMIN", password: "admin123" },
  { id: 2, full_name: "John Sales", email: "sales@company.com", role: "SALES", password: "sales123" },
  { id: 3, full_name: "Jane Finance", email: "finance@company.com", role: "FINANCE", password: "finance123" },
  {
    id: 4,
    full_name: "Bob Procurement",
    email: "procurement@company.com",
    role: "PROCUREMENT",
    password: "procurement123",
  },
  { id: 5, full_name: "Alice Manager", email: "manager@company.com", role: "MANAGER", password: "manager123" },
]

export const MOCK_PRODUCTS = [
  { id: 1, name: "Laptop Pro 15", sku: "LP-001", price: 1299.99 },
  { id: 2, name: "Wireless Mouse", sku: "WM-002", price: 49.99 },
  { id: 3, name: "Mechanical Keyboard", sku: "MK-003", price: 159.99 },
  { id: 4, name: '27" Monitor 4K', sku: "MN-004", price: 499.99 },
  { id: 5, name: "USB-C Hub", sku: "UH-005", price: 79.99 },
  { id: 6, name: "Webcam HD", sku: "WC-006", price: 129.99 },
]

export const MOCK_CUSTOMERS = [
  { id: 1, name: "Acme Corporation", email: "contact@acme.com", phone: "+1 555-0100", address: "123 Business Ave, NY" },
  { id: 2, name: "TechStart Inc", email: "info@techstart.io", phone: "+1 555-0101", address: "456 Innovation Dr, SF" },
  {
    id: 3,
    name: "Global Solutions",
    email: "sales@globalsol.com",
    phone: "+1 555-0102",
    address: "789 Enterprise Blvd, LA",
  },
  {
    id: 4,
    name: "Digital Dreams",
    email: "hello@digitaldreams.co",
    phone: "+1 555-0103",
    address: "321 Creative St, Seattle",
  },
]

export const MOCK_INVOICES = [
  {
    id: 1,
    customer_id: 1,
    customer: MOCK_CUSTOMERS[0],
    items: [
      { product_id: 1, product_name: "Laptop Pro 15", quantity: 5, unit_price: 1299.99, subtotal: 6499.95 },
      { product_id: 2, product_name: "Wireless Mouse", quantity: 5, unit_price: 49.99, subtotal: 249.95 },
    ],
    total_amount: 6749.9,
    invoice_date: "2024-12-01T10:00:00Z",
  },
  {
    id: 2,
    customer_id: 2,
    customer: MOCK_CUSTOMERS[1],
    items: [{ product_id: 4, product_name: '27" Monitor 4K', quantity: 10, unit_price: 499.99, subtotal: 4999.9 }],
    total_amount: 4999.9,
    invoice_date: "2024-12-02T14:30:00Z",
  },
  {
    id: 3,
    customer_id: 3,
    customer: MOCK_CUSTOMERS[2],
    items: [
      { product_id: 3, product_name: "Mechanical Keyboard", quantity: 20, unit_price: 159.99, subtotal: 3199.8 },
      { product_id: 5, product_name: "USB-C Hub", quantity: 20, unit_price: 79.99, subtotal: 1599.8 },
    ],
    total_amount: 4799.6,
    invoice_date: "2024-12-03T09:15:00Z",
  },
]

export const MOCK_CATEGORIES = [
  { id: 1, name: "Office Supplies" },
  { id: 2, name: "Equipment" },
  { id: 3, name: "Travel" },
  { id: 4, name: "Software Licenses" },
  { id: 5, name: "Marketing" },
]

export const MOCK_REQUESTS = [
  {
    id: 1,
    title: "New office chairs for team expansion",
    description:
      "We need to purchase 10 ergonomic office chairs for the new team members joining next month. The current chairs are outdated and causing back problems for several employees.",
    amount: 2500,
    status: "WAITING" as const,
    category: MOCK_CATEGORIES[1],
    requester_id: 4,
    requester: MOCK_USERS[3],
    created_at: "2024-12-01T10:00:00Z",
  },
  {
    id: 2,
    title: "Q1 Marketing campaign materials",
    description:
      "Budget allocation for Q1 marketing campaign including digital ads, print materials, and promotional items for the upcoming trade show.",
    amount: 1200,
    status: "APPROVED" as const,
    category: MOCK_CATEGORIES[4],
    requester_id: 4,
    requester: MOCK_USERS[3],
    created_at: "2024-11-28T14:30:00Z",
    approved_by: MOCK_USERS[4],
    approved_at: "2024-11-29T09:00:00Z",
  },
  {
    id: 3,
    title: "Annual software license renewal",
    description:
      "Renewal of enterprise software licenses including Microsoft 365, Adobe Creative Cloud, and project management tools for the entire organization.",
    amount: 5000,
    status: "COMPLETED" as const,
    category: MOCK_CATEGORIES[3],
    requester_id: 4,
    requester: MOCK_USERS[3],
    created_at: "2024-11-15T08:00:00Z",
    approved_by: MOCK_USERS[4],
    approved_at: "2024-11-16T11:00:00Z",
  },
  {
    id: 4,
    title: "Conference travel expenses",
    description:
      "Travel and accommodation expenses for 3 team members to attend the annual tech conference in San Francisco.",
    amount: 800,
    status: "REJECTED" as const,
    rejection_reason: "Budget constraints this quarter. Please resubmit for Q2 consideration.",
    category: MOCK_CATEGORIES[2],
    requester_id: 4,
    requester: MOCK_USERS[3],
    created_at: "2024-11-20T16:00:00Z",
    rejected_by: MOCK_USERS[4],
    rejected_at: "2024-11-21T10:30:00Z",
  },
  {
    id: 5,
    title: "Office supplies restock",
    description:
      "Monthly restock of office supplies including paper, pens, notebooks, and printer cartridges for all departments.",
    amount: 350,
    status: "WAITING" as const,
    category: MOCK_CATEGORIES[0],
    requester_id: 4,
    requester: MOCK_USERS[3],
    created_at: "2024-12-02T09:15:00Z",
  },
]

export const MOCK_FINANCE_SUMMARY = {
  total_income: 16549.4,
  total_expense: 8700.0,
  net_profit: 7849.4,
}

export const MOCK_FINANCE_TRANSACTIONS = {
  incomes: [
    {
      id: 1,
      customer_name: "Acme Corporation",
      original_invoice_id: 1,
      total_amount: 6749.9,
      transaction_date: "2024-12-01T10:00:00Z",
    },
    {
      id: 2,
      customer_name: "TechStart Inc",
      original_invoice_id: 2,
      total_amount: 4999.9,
      transaction_date: "2024-12-02T14:30:00Z",
    },
    {
      id: 3,
      customer_name: "Global Solutions",
      original_invoice_id: 3,
      total_amount: 4799.6,
      transaction_date: "2024-12-03T09:15:00Z",
    },
  ],
  expenses: [
    {
      id: 1,
      category_name: "Marketing",
      reason: "Q1 Marketing campaign materials",
      amount: 1200,
      transaction_date: "2024-11-15T08:00:00Z",
    },
    {
      id: 2,
      category_name: "Software Licenses",
      reason: "Annual software license renewal",
      amount: 5000,
      transaction_date: "2024-11-20T12:00:00Z",
    },
    {
      id: 3,
      category_name: "Equipment",
      reason: "Server maintenance",
      amount: 2500,
      transaction_date: "2024-11-25T16:00:00Z",
    },
  ],
}

export function generateMockToken(user: (typeof MOCK_USERS)[0]) {
  const payload = {
    user_id: user.id,
    role: user.role,
    exp: Math.floor(Date.now() / 1000) + 86400,
  }
  const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }))
  const body = btoa(JSON.stringify(payload))
  const signature = btoa("mock-signature")
  return `${header}.${body}.${signature}`
}
