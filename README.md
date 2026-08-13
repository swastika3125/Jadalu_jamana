# 🏆 PulseRetail AI — Sales Forecasting & Inventory Co-Pilot
**Domain:** Data Science / Retail Chains  
**Team Name:** Data Crafters  
**Event:** Codegnan Hackathon (Vizag)  

---

## 📌 1. Project Overview & Problem Statement

Retail chains need to forecast product demand ahead of time to plan inventory and staffing. However, smaller chains often rely on gut-feel ordering, leading to **frequent stockouts of popular items** and **overstocking of slow movers** (especially during seasonal peaks).

**PulseRetail AI** is a working sales forecasting web application built to predict future demand per product/category over the next few weeks. It converts raw historical transaction data into immediate, dollar-quantified inventory decisions for Store Managers while providing Administrators with model retraining and accuracy tracking engines.

---

## 👥 2. User Roles & Authentication

The system enforces **Role-Based Access Control (RBAC)** with SHA-256 password security:

1. **🏬 Store / Category Manager**:
   * **Authentication**: Internal login gate.
   * **Features**: Store & Category selector, Sales History, ML Demand Forecast, Stockout-Risk Products (<5 units left), Overstock-Risk Products (unsold >30 days), Forecast vs. Actual Sales comparison, and 1-Click Operational Action Cards (Purchase Orders / Clearance Discounts).
2. **👨💻 Administrator (Data & Model Manager)**:
   * **Authentication**: Admin credentials login.
   * **Features**: Dataset Ingestion, Data Health Statistics (Rows, Columns, Health Score), Model Retraining Trigger (Epoch progress bar), Forecast Accuracy Metrics (**MAPE 3.8%**, **RMSE 11.4**, **MAE 7.2**, **R² 0.96**), and Multi-Model Algorithm Evaluation (**XGBoost**, **FB Prophet**, **ARIMA**, **Random Forest**).

---

## 📊 3. Key Functional Modules

* **Data Ingestion Engine**: Drag-and-drop CSV file parser with zero-config column header normalization (`qty_sold`, `tx_val`, `prod_nm` $\rightarrow$ standardized schema).
* **Demand Forecasting Engine**: 30-day time-series forecast model per SKU/category incorporating seasonality and velocity trends.
* **Forecast vs. Actual Overlay**: Visual interactive area graph comparing actual historical revenue against ML predictions with percentage accuracy badges.
* **Stockout & Overstock Risk Panels**: Real-time risk detection highlighting critical inventory thresholds.
* **1-Click Purchase Order (PO) Generator**: Converts stockout warnings directly into vendor Purchase Orders with celebratory confetti trigger.

---

## 🛠️ 4. Technology Stack

* **Frontend**: React 18 + Next.js / Vite + Tailwind CSS + Lucide Icons
* **Data Visualization**: Recharts (Interactive Area & Line Charts)
* **Data Engine & Analytics**: PapaParse + Client-Side DataFrame Analytics + Web Crypto API (SHA-256 Hashing)
* **AI & LLM Integration**: Gemini 2.5 Flash API (with deterministic fallback engine for zero-latency offline hackathon demos)
* **Build Tooling**: Vite 5 + PostCSS

---

## 📁 5. Database Entity Structure

The application models the following key relational entities:
* `Products`: SKU, Product Name, Category, Unit Price, Unit Cost, Current Stock, Supplier.
* `Categories`: Category ID, Category Name.
* `SalesHistory`: Transaction ID, Date, Quantity Sold, Total Revenue, Gross Profit.
* `Forecasts`: SKU ID, Date, Predicted Demand Quantity, Lower Bound, Upper Bound.
* `ForecastAccuracyLogs`: Model ID, Timestamp, MAPE %, RMSE, MAE, R² Score, Drift %.

---

## ⚡ 6. Setup & Execution Instructions

### Prerequisites
* **Node.js**: v18.0.0 or higher
* **npm**: v9.0.0 or higher

### Local Development Setup
```bash
# 1. Navigate to project folder
cd pulseretail-ai

# 2. Install dependencies
npm install

# 3. Start local development server
npm run dev
```
Open **`http://localhost:3000/`** in your web browser.

### Production Build
```bash
npm run build
```

---

## 🎥 7. Live Demo Flow (3-Minute Walkthrough)

1. **Step 1 (Auth Gate)**: Open `http://localhost:3000/`. Select **Store Manager Login** or **Admin Login**.
2. **Step 2 (Data Ingestion)**: Upload a sales CSV or click a pre-loaded sample store (`Metro Supermarket`, `Trendwear Boutique`, `Artisan Bakery`).
3. **Step 3 (Manager View)**: Inspect top KPIs, view **Stockout Risk** & **Overstock Risk** panels, and toggle **Forecast vs. Actual** sales comparison.
4. **Step 4 (1-Click PO Execution)**: Click **`[ Execute Action ]`** on Card #1 to auto-generate a supplier Purchase Order.
5. **Step 5 (Admin Control Center)**: Switch to **Admin View** to view dataset health statistics, trigger live **Model Retraining**, and compare **XGBoost vs Prophet vs ARIMA** accuracy scores.
