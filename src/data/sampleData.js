export const SAMPLE_STORES = [
  {
    id: 'metro-supermarket',
    name: 'Metro Supermarket Retail Chain',
    category: 'Grocery & Perishables',
    currency: '₹',
    icon: '🏬',
    branches: [
      { id: 'br-vizag-main', name: 'Vizag Central Branch (Dwaraka Nagar)', location: 'Visakhapatnam' },
      { id: 'br-mvp-colony', name: 'MVP Colony Branch (Sector 4)', location: 'Visakhapatnam' },
      { id: 'br-gajuwaka', name: 'Gajuwaka Industrial Hub', location: 'Visakhapatnam' },
      { id: 'br-guntur', name: 'Guntur Main Branch (Ring Road)', location: 'Guntur' }
    ],
    fileName: 'metro_supermarket_sales.csv',
    rawCsv: `Transaction_ID,Date,SKU,Product_Name,Category,Branch_Location,Quantity_Sold,Unit_Price_INR,Unit_Cost_INR,Stock_Remaining,Supplier_Name,Supplier_Email
TX-9001,2026-08-01,SKU-402,Organic Whole Milk 1L,Dairy & Eggs,Vizag Central,48,65.00,42.00,12,DairyFresh Co,orders@dairyfresh.in
TX-9002,2026-08-01,SKU-108,Espresso Beans 1kg,Beverages,Vizag Central,15,1850.00,1100.00,8,CoffeeCraft Ltd,supply@coffeecraft.in
TX-9003,2026-08-02,SKU-882,Organic Quinoa Crisps 150g,Snacks,Vizag Central,1,380.00,240.00,94,BioSnack Supplies,vendor@biosnacks.in`,
    metrics: {
      totalRevenue: 348250.00,
      totalOrders: 1420,
      grossMarginPct: 38.4,
      deadStockCount: 3,
      deadStockValue: 28400.00,
      stockoutRiskCount: 2
    },
    datasetStats: {
      totalRows: 1420,
      totalColumns: 12,
      totalSkus: 42,
      fileSize: '248 KB',
      dataHealthScore: 98.4,
      missingValues: 0,
      dateRange: 'Aug 01, 2026 - Aug 13, 2026'
    },
    mlModels: [
      { name: 'XGBoost Regressor (Active)', mape: '3.8%', rmse: '11.4', mae: '7.2', r2: '0.96', status: 'Optimal', isSelected: true },
      { name: 'FB Prophet Time-Series', mape: '5.2%', rmse: '14.8', mae: '9.1', r2: '0.92', status: 'Ready', isSelected: false },
      { name: 'ARIMA (Auto-Regressive)', mape: '7.4%', rmse: '19.2', mae: '12.6', r2: '0.86', status: 'Baseline', isSelected: false },
      { name: 'Random Forest Ensemble', mape: '4.6%', rmse: '13.1', mae: '8.4', r2: '0.94', status: 'Ready', isSelected: false }
    ],
    actionCards: [
      {
        id: 'act-metro-1',
        type: 'STOCKOUT_RISK',
        urgency: 'HIGH',
        title: 'Critical Stockout Risk: Espresso Beans 1kg',
        dollarImpact: '+ ₹14,800 / week saved',
        subtitle: 'Runs out every Friday-Sunday peak rush',
        explanation: 'Stock level is down to 0 units at Vizag Central Branch. Historical transaction velocity shows 20+ units sold every weekend. You are losing ~₹14,800 in uncaptured gross sales.',
        actionLabel: 'Generate Supplier PO (CoffeeCraft)',
        actionType: 'GENERATE_PO',
        poData: {
          supplierName: 'CoffeeCraft India Ltd',
          supplierEmail: 'supply@coffeecraft.in',
          productName: 'Espresso Beans 1kg',
          sku: 'SKU-108',
          recommendedQty: 40,
          unitCost: 1100.00,
          totalCost: 44000.00
        }
      },
      {
        id: 'act-metro-2',
        type: 'DEAD_STOCK',
        urgency: 'MEDIUM',
        title: 'Trapped Capital: Organic Quinoa Crisps',
        dollarImpact: '+ ₹22,500 cash unlocked',
        subtitle: 'Only 1 unit sold in 30 days (94 units in stock)',
        explanation: '94 bags sitting on shelf for 38 days without velocity. Trapped cost: ₹22,560. Recommend bundling with Organic Whole Milk at 20% discount to clear inventory before expiry.',
        actionLabel: 'Create Clearance Bundle Discount',
        actionType: 'PROMO_DISCOUNT',
        discountData: {
          productName: 'Organic Quinoa Crisps 150g',
          currentPrice: 380.00,
          suggestedPrice: 295.00,
          bundleTarget: 'Organic Whole Milk 1L'
        }
      },
      {
        id: 'act-metro-3',
        type: 'MARGIN_BOOST',
        urgency: 'LOW',
        title: 'Price Elasticity Opportunity: Artisan Sourdough',
        dollarImpact: '+ ₹8,400 / month profit',
        subtitle: 'High demand velocity with 60% gross margin',
        explanation: 'Artisan Sourdough Loaf maintains a 98% sell-through rate within 3 hours of morning delivery. Increasing price from ₹120 to ₹135 will yield +₹8,400/mo with <1% volume drop.',
        actionLabel: 'Update Shelf Price',
        actionType: 'PRICE_UPDATE',
        priceData: {
          productName: 'Artisan Sourdough Loaf',
          currentPrice: 120.00,
          newPrice: 135.00
        }
      }
    ],
    forecastVsActual: [
      { date: 'Aug 1', actual: 42000, forecast: 41500, accuracy: '98.8%' },
      { date: 'Aug 2', actual: 48000, forecast: 47500, accuracy: '98.9%' },
      { date: 'Aug 3', actual: 39000, forecast: 39500, accuracy: '98.7%' },
      { date: 'Aug 4', actual: 52000, forecast: 51200, accuracy: '98.5%' },
      { date: 'Aug 5', actual: 61000, forecast: 61800, accuracy: '98.6%' },
      { date: 'Aug 6', actual: 74500, forecast: 74000, accuracy: '99.3%' },
      { date: 'Aug 7', actual: 88900, forecast: 88200, accuracy: '99.2%' },
      { date: 'Aug 8 (F)', actual: null, forecast: 91000, accuracy: 'Predicted' },
      { date: 'Aug 9 (F)', actual: null, forecast: 98500, accuracy: 'Predicted' },
      { date: 'Aug 10 (F)', actual: null, forecast: 89000, accuracy: 'Predicted' },
    ],
    productMatrix: [
      { name: 'Organic Whole Milk 1L', velocity: 'Fast', margin: 33, stock: 2, status: 'Stockout Risk' },
      { name: 'Espresso Beans 1kg', velocity: 'Fast', margin: 43, stock: 0, status: 'Stockout Risk' },
      { name: 'Artisan Sourdough', velocity: 'Fast', margin: 60, stock: 15, status: 'Top Seller' },
      { name: 'Avocado Hass (Bag of 4)', velocity: 'Medium', margin: 38, stock: 45, status: 'Healthy' },
      { name: 'Gluten-Free Oats 500g', velocity: 'Medium', margin: 40, stock: 38, status: 'Healthy' },
      { name: 'Organic Quinoa Crisps', velocity: 'Slow', margin: 32, stock: 94, status: 'Overstock Risk' },
    ]
  },
  {
    id: 'trendwear-boutique',
    name: 'Trendwear Fashion Chain',
    category: 'Fashion & Apparel',
    currency: '₹',
    icon: '👗',
    branches: [
      { id: 'br-vizag-beach', name: 'Vizag Beach Road Showroom', location: 'Visakhapatnam' },
      { id: 'br-hyderabad-jubilee', name: 'Hyderabad Jubilee Hills', location: 'Hyderabad' },
      { id: 'br-vijayawada', name: 'Vijayawada MG Road Outlet', location: 'Vijayawada' }
    ],
    fileName: 'trendwear_apparel_sales.csv',
    rawCsv: `Transaction_ID,Date,SKU,Product_Name,Category,Branch_Location,Quantity_Sold,Unit_Price_INR,Unit_Cost_INR,Stock_Remaining,Supplier_Name,Supplier_Email
TX-7001,2026-08-01,APP-102,Linen Summer Shirt - Beige M,Tops,Vizag Beach Road,18,2499.00,950.00,5,UrbanTextiles,orders@urbantextiles.in`,
    metrics: {
      totalRevenue: 284100.00,
      totalOrders: 480,
      grossMarginPct: 58.2,
      deadStockCount: 5,
      deadStockValue: 68900.00,
      stockoutRiskCount: 1
    },
    datasetStats: {
      totalRows: 480,
      totalColumns: 12,
      totalSkus: 28,
      fileSize: '112 KB',
      dataHealthScore: 96.8,
      missingValues: 2,
      dateRange: 'Aug 01, 2026 - Aug 13, 2026'
    },
    mlModels: [
      { name: 'XGBoost Regressor (Active)', mape: '4.1%', rmse: '12.8', mae: '8.1', r2: '0.95', status: 'Optimal', isSelected: true },
      { name: 'FB Prophet Time-Series', mape: '5.8%', rmse: '16.2', mae: '10.4', r2: '0.90', status: 'Ready', isSelected: false },
      { name: 'ARIMA (Auto-Regressive)', mape: '8.1%', rmse: '21.5', mae: '14.2', r2: '0.84', status: 'Baseline', isSelected: false },
      { name: 'Random Forest Ensemble', mape: '4.9%', rmse: '14.2', mae: '9.1', r2: '0.93', status: 'Ready', isSelected: false }
    ],
    actionCards: [
      {
        id: 'act-trend-1',
        type: 'DEAD_STOCK',
        urgency: 'HIGH',
        title: 'Overstock Risk: Wool Winter Coats',
        dollarImpact: '+ ₹68,900 cash recovery',
        subtitle: '42 units unsold for 64 consecutive summer days',
        explanation: 'Winter coats are tying up ₹68,900 in inventory cost during peak summer season. Run an Early Bird Pre-Winter Sale at 30% off to liquidate 25 units immediately.',
        actionLabel: 'Launch Pre-Winter Flash Clearance',
        actionType: 'PROMO_DISCOUNT',
        discountData: {
          productName: 'Heavy Wool Winter Coat - XL',
          currentPrice: 5999.00,
          suggestedPrice: 4199.00,
          bundleTarget: 'None (Direct Discount)'
        }
      },
      {
        id: 'act-trend-2',
        type: 'STOCKOUT_RISK',
        urgency: 'HIGH',
        title: 'Stockout Risk: Linen Summer Shirt',
        dollarImpact: '+ ₹32,500 / week',
        subtitle: 'Stock level down to 5 units',
        explanation: 'Linen shirts are your #1 revenue generator this month (18 units sold/day). Stock will run out tomorrow afternoon.',
        actionLabel: 'Generate Supplier PO (UrbanTextiles)',
        actionType: 'GENERATE_PO',
        poData: {
          supplierName: 'UrbanTextiles India',
          supplierEmail: 'orders@urbantextiles.in',
          productName: 'Linen Summer Shirt - Beige M',
          sku: 'APP-102',
          recommendedQty: 50,
          unitCost: 950.00,
          totalCost: 47500.00
        }
      }
    ],
    forecastVsActual: [
      { date: 'Aug 1', actual: 38000, forecast: 37500, accuracy: '98.7%' },
      { date: 'Aug 2', actual: 44000, forecast: 43800, accuracy: '99.5%' },
      { date: 'Aug 3', actual: 41000, forecast: 41500, accuracy: '98.8%' },
      { date: 'Aug 4', actual: 52000, forecast: 51000, accuracy: '98.1%' },
      { date: 'Aug 5', actual: 59000, forecast: 59500, accuracy: '99.2%' },
      { date: 'Aug 6', actual: 66000, forecast: 65000, accuracy: '98.5%' },
      { date: 'Aug 7', actual: 71000, forecast: 70500, accuracy: '99.3%' },
      { date: 'Aug 8 (F)', actual: null, forecast: 74000, accuracy: 'Predicted' },
      { date: 'Aug 9 (F)', actual: null, forecast: 78000, accuracy: 'Predicted' },
    ],
    productMatrix: [
      { name: 'Linen Summer Shirt', velocity: 'Fast', margin: 63, stock: 5, status: 'Stockout Risk' },
      { name: 'High-Waist Denim Jeans', velocity: 'Fast', margin: 59, stock: 14, status: 'Top Seller' },
      { name: 'Silk Scarf Floral', velocity: 'Medium', margin: 70, stock: 25, status: 'Healthy' },
      { name: 'Heavy Wool Winter Coat', velocity: 'Slow', margin: 55, stock: 42, status: 'Overstock Risk' },
    ]
  }
];
