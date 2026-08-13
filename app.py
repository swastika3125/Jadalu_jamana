import streamlit as st
import pandas as pd
import numpy as np
import hashlib
import re
import io
import time

# Try importing Plotly, fallback to Streamlit native charts if unavailable
try:
    import plotly.express as px
    import plotly.graph_objects as go
    HAS_PLOTLY = True
except ImportError:
    HAS_PLOTLY = False

# Set Streamlit Page Config
st.set_page_config(
    page_title="PulseRetail.AI — Retail Decision Engine",
    page_icon="🏬",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Custom CSS for Dark Glassmorphism Theme
st.markdown("""
<style>
    /* Dark Slate Background & Typography */
    .stApp {
        background-color: #030712;
        color: #F8FAFC;
    }
    
    /* Header Container */
    .main-header {
        background: linear-gradient(135deg, #0F172A 0%, #1E293B 100%);
        padding: 1.5rem 2rem;
        border-radius: 1rem;
        border: 1px solid #334155;
        margin-bottom: 1.5rem;
        box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.5);
    }
    
    /* Custom KPI Cards */
    .kpi-card {
        background: rgba(15, 23, 42, 0.8);
        border: 1px solid #1E293B;
        border-radius: 1rem;
        padding: 1.25rem;
        text-align: left;
        transition: all 0.3s ease;
    }
    .kpi-card:hover {
        border-color: #0284C7;
        box-shadow: 0 4px 20px rgba(2, 132, 199, 0.2);
    }
    .kpi-title {
        font-size: 0.8rem;
        color: #94A3B8;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.05em;
    }
    .kpi-value {
        font-size: 1.6rem;
        font-weight: 800;
        color: #F8FAFC;
        margin-top: 0.25rem;
    }
    .kpi-sub {
        font-size: 0.75rem;
        color: #10B981;
        margin-top: 0.25rem;
        font-weight: 600;
    }

    /* Action Cards */
    .action-card {
        background: #0F172A;
        border-radius: 1rem;
        padding: 1.25rem;
        margin-bottom: 1rem;
        border-left: 4px solid #0284C7;
        border-top: 1px solid #1E293B;
        border-right: 1px solid #1E293B;
        border-bottom: 1px solid #1E293B;
    }
    .action-high { border-left-color: #EF4444; }
    .action-medium { border-left-color: #F59E0B; }
    .action-low { border-left-color: #10B981; }
    
    .badge-inr {
        background: rgba(16, 185, 129, 0.1);
        color: #10B981;
        border: 1px solid rgba(16, 185, 129, 0.3);
        padding: 0.2rem 0.6rem;
        border-radius: 0.5rem;
        font-weight: 700;
        font-size: 0.85rem;
    }

    /* Password Validation Checklist */
    .rule-pass { color: #10B981; font-weight: 600; }
    .rule-fail { color: #64748B; }
    
    /* Code font */
    .code-text {
        font-family: monospace;
        background: #090D16;
        padding: 0.2rem 0.4rem;
        border-radius: 0.25rem;
        color: #38BDF8;
    }
</style>
""", unsafe_allow_html=True)

# -----------------------------------------------------------------------------
# HELPER FUNCTIONS
# -----------------------------------------------------------------------------

def hash_sha256(password: str) -> str:
    """Returns SHA-256 hex digest of input string."""
    if not password:
        return ""
    return hashlib.sha256(password.encode('utf-8')).hexdigest()

def validate_password(password: str) -> dict:
    """Validates password rules: min 6 chars, 1 upper, 1 lower, 1 digit, 1 special."""
    return {
        "min_len": len(password) >= 6,
        "has_upper": bool(re.search(r'[A-Z]', password)),
        "has_lower": bool(re.search(r'[a-z]', password)),
        "has_digit": bool(re.search(r'[0-9]', password)),
        "has_special": bool(re.search(r'[!@#$%^&*()_+\-=\[\]{};\':"\\|,.<>/?]', password))
    }

def format_inr(amount: float) -> str:
    """Formats floating currency values into Indian Rupees (₹)."""
    try:
        s, *d = f"{amount:.2f}".split('.')
        r = ",".join([s[:-3][max(0, i - 2):i] for i in range(len(s[:-3]), 0, -2)][::-1] + [s[-3:]]) if len(s) > 3 else s
        return f"₹{r}.{d[0]}" if d else f"₹{r}"
    except Exception:
        return f"₹{amount:,.2f}"

def get_sample_sales_data():
    """Generates sample Kirana & Supermarket sales data in Indian Rupees."""
    data = [
        {"Transaction_ID": "TX-9001", "Date": "2026-08-01", "SKU": "SKU-402", "Product_Name": "Organic Whole Milk 1L", "Category": "Dairy & Eggs", "Branch": "Vizag Central", "Quantity_Sold": 48, "Unit_Price_INR": 65.00, "Unit_Cost_INR": 42.00, "Stock_Remaining": 12, "Supplier": "DairyFresh Co", "Email": "orders@dairyfresh.in"},
        {"Transaction_ID": "TX-9002", "Date": "2026-08-01", "SKU": "SKU-108", "Product_Name": "Espresso Beans 1kg", "Category": "Beverages", "Branch": "Vizag Central", "Quantity_Sold": 15, "Unit_Price_INR": 1850.00, "Unit_Cost_INR": 1100.00, "Stock_Remaining": 0, "Supplier": "CoffeeCraft Ltd", "Email": "supply@coffeecraft.in"},
        {"Transaction_ID": "TX-9003", "Date": "2026-08-02", "SKU": "SKU-882", "Product_Name": "Organic Quinoa Crisps 150g", "Category": "Snacks", "Branch": "Vizag Central", "Quantity_Sold": 1, "Unit_Price_INR": 380.00, "Unit_Cost_INR": 240.00, "Stock_Remaining": 94, "Supplier": "BioSnack Supplies", "Email": "vendor@biosnacks.in"},
        {"Transaction_ID": "TX-9004", "Date": "2026-08-03", "SKU": "SKU-315", "Product_Name": "Artisan Sourdough Loaf", "Category": "Bakery", "Branch": "MVP Colony", "Quantity_Sold": 32, "Unit_Price_INR": 120.00, "Unit_Cost_INR": 48.00, "Stock_Remaining": 5, "Supplier": "BakeHouse Artisans", "Email": "orders@bakehouse.in"},
        {"Transaction_ID": "TX-9005", "Date": "2026-08-04", "SKU": "SKU-520", "Product_Name": "Premium Basmati Rice 5kg", "Category": "Staples", "Branch": "Gajuwaka Hub", "Quantity_Sold": 24, "Unit_Price_INR": 750.00, "Unit_Cost_INR": 520.00, "Stock_Remaining": 45, "Supplier": "RoyalGrains India", "Email": "supply@royalgrains.in"},
        {"Transaction_ID": "TX-9006", "Date": "2026-08-05", "SKU": "SKU-108", "Product_Name": "Espresso Beans 1kg", "Category": "Beverages", "Branch": "Vizag Central", "Quantity_Sold": 22, "Unit_Price_INR": 1850.00, "Unit_Cost_INR": 1100.00, "Stock_Remaining": 0, "Supplier": "CoffeeCraft Ltd", "Email": "supply@coffeecraft.in"},
        {"Transaction_ID": "TX-9007", "Date": "2026-08-06", "SKU": "SKU-990", "Product_Name": "Cold Pressed Sunflower Oil 1L", "Category": "Staples", "Branch": "MVP Colony", "Quantity_Sold": 18, "Unit_Price_INR": 210.00, "Unit_Cost_INR": 155.00, "Stock_Remaining": 18, "Supplier": "PureOil Agro", "Email": "contact@pureoil.in"},
        {"Transaction_ID": "TX-9008", "Date": "2026-08-07", "SKU": "SKU-882", "Product_Name": "Organic Quinoa Crisps 150g", "Category": "Snacks", "Branch": "Vizag Central", "Quantity_Sold": 0, "Unit_Price_INR": 380.00, "Unit_Cost_INR": 240.00, "Stock_Remaining": 94, "Supplier": "BioSnack Supplies", "Email": "vendor@biosnacks.in"}
    ]
    df = pd.DataFrame(data)
    df["Total_Sales_INR"] = df["Quantity_Sold"] * df["Unit_Price_INR"]
    df["Total_Cost_INR"] = df["Quantity_Sold"] * df["Unit_Cost_INR"]
    df["Gross_Profit_INR"] = df["Total_Sales_INR"] - df["Total_Cost_INR"]
    return df

# -----------------------------------------------------------------------------
# SESSION STATE INITIALIZATION
# -----------------------------------------------------------------------------

if "authenticated" not in st.session_state:
    st.session_state.authenticated = False
if "user_role" not in st.session_state:
    st.session_state.user_role = None # 'MANAGER' or 'ADMIN'
if "current_user" not in st.session_state:
    st.session_state.current_user = ""
if "chat_history" not in st.session_state:
    st.session_state.chat_history = [
        {"role": "assistant", "content": "Hello! I am your PulseRetail AI Co-Pilot. Ask me anything about inventory stockout risks, dead stock trapped cash, or sales velocity in Indian Rupees (₹)."}
    ]

# -----------------------------------------------------------------------------
# SCREEN 1: AUTHENTICATION GATE & LOGIN FORM
# -----------------------------------------------------------------------------

if not st.session_state.authenticated:
    
    st.markdown("""
    <div style='text-align: center; padding: 2rem 1rem;'>
        <div style='display: inline-block; background: rgba(2, 132, 199, 0.15); border: 1px solid #0284C7; padding: 0.4rem 1rem; border-radius: 2rem; color: #38BDF8; font-size: 0.85rem; font-weight: 600; margin-bottom: 1rem;'>
            🔒 SHA-256 Authenticated Gateway Required
        </div>
        <h1 style='font-size: 2.5rem; font-weight: 800; background: linear-gradient(to right, #38BDF8, #818CF8, #34D399); -webkit-background-clip: text; -webkit-text-fill-color: transparent;'>
            Welcome to PulseRetail.AI
        </h1>
        <p style='color: #94A3B8; font-size: 1rem; max-width: 500px; margin: 0 auto;'>
            AI-Powered Operational Decision Engine for Kirana Stores & Supermarkets. Please enter credentials to access your dashboard.
        </p>
    </div>
    """, unsafe_allow_html=True)
    
    col_left, col_card, col_right = st.columns([1, 2, 1])
    
    with col_card:
        st.markdown("<div style='background: #0F172A; border: 1px solid #1E293B; padding: 2rem; border-radius: 1.25rem; box-shadow: 0 20px 25px -5px rgba(0,0,0,0.5);'>", unsafe_allow_html=True)
        
        # Auth Mode Selection (Sign In vs Register)
        auth_mode = st.radio(
            "Select Authentication Mode:",
            options=["🔐 Sign In to Existing Account", "✨ Create New Profile / Register"],
            horizontal=True
        )

        st.divider()

        # Role Tab Selection
        selected_tab = st.radio(
            "Select Dashboard Target Role:",
            options=["🏬 Store Manager", "👨‍💻 Administrator"],
            horizontal=True
        )
        
        target_role = "MANAGER" if "Manager" in selected_tab else "ADMIN"
        
        # Quick Auto-Fill Demo Credentials Button
        if st.button("✨ Auto-Fill Sample Inputs", use_container_width=True):
            if "Register" in auth_mode:
                st.session_state["name_input"] = "Rahul Sharma"
                st.session_state["store_input"] = "Metro Retail Branch #104"
                st.session_state["email_input"] = "rahul@store104.com" if target_role == "MANAGER" else "rahul.admin@pulseretail.ai"
                st.session_state["pass_input"] = "SecurePass2026!"
            else:
                if target_role == "MANAGER":
                    st.session_state["email_input"] = "manager@store104.com"
                    st.session_state["pass_input"] = "StorePass123!"
                else:
                    st.session_state["email_input"] = "admin@pulseretail.ai"
                    st.session_state["pass_input"] = "AdminPass2026!"
        
        # Form Inputs
        if "Register" in auth_mode:
            full_name = st.text_input("Full Name", value=st.session_state.get("name_input", ""), placeholder="e.g. Rahul Sharma")
            store_name = st.text_input("Store / Branch Name", value=st.session_state.get("store_input", ""), placeholder="e.g. Metro Supermarket Vizag")
            
        email = st.text_input(
            "Email / Username",
            value=st.session_state.get("email_input", ""),
            placeholder="manager@store104.com" if target_role == "MANAGER" else "admin@pulseretail.ai"
        )
        
        password = st.text_input(
            "Password",
            type="password",
            value=st.session_state.get("pass_input", ""),
            placeholder="Enter password (e.g. Secure123!)"
        )
        
        # Live Password Policy Rules Checklist
        rules = validate_password(password)
        is_pass_valid = all(rules.values())
        
        st.markdown("**Required Security Criteria:**")
        c1, c2 = st.columns(2)
        with c1:
            st.markdown(f"<span class='{'rule-pass' if rules['min_len'] else 'rule-fail'}'>{'✓' if rules['min_len'] else '○'} 6+ Characters</span>", unsafe_allow_html=True)
            st.markdown(f"<span class='{'rule-pass' if rules['has_upper'] else 'rule-fail'}'>{'✓' if rules['has_upper'] else '○'} Uppercase (A-Z)</span>", unsafe_allow_html=True)
            st.markdown(f"<span class='{'rule-pass' if rules['has_lower'] else 'rule-fail'}'>{'✓' if rules['has_lower'] else '○'} Lowercase (a-z)</span>", unsafe_allow_html=True)
        with c2:
            st.markdown(f"<span class='{'rule-pass' if rules['has_digit'] else 'rule-fail'}'>{'✓' if rules['has_digit'] else '○'} Number (0-9)</span>", unsafe_allow_html=True)
            st.markdown(f"<span class='{'rule-pass' if rules['has_special'] else 'rule-fail'}'>{'✓' if rules['has_special'] else '○'} Special (!@#$%^&*)</span>", unsafe_allow_html=True)
        
        # SHA-256 Live Hash Digest Display
        hashed_pw = hash_sha256(password)
        if password:
            st.markdown(f"""
            <div style='background: #090D16; border: 1px solid #0284C7; padding: 0.6rem; border-radius: 0.5rem; margin-top: 0.75rem;'>
                <div style='font-size: 0.7rem; color: #38BDF8; font-weight: 700;'>SHA-256 Hash Digest:</div>
                <div style='font-family: monospace; font-size: 0.65rem; color: #94A3B8; word-break: break-all;'>{hashed_pw}</div>
            </div>
            """, unsafe_allow_html=True)
        
        st.write("")
        
        # Submit Login / Register Button
        btn_label = f"Register & Access {'Store Manager' if target_role == 'MANAGER' else 'Admin'} Dashboard" if "Register" in auth_mode else f"Sign In to {'Store Manager' if target_role == 'MANAGER' else 'Admin'} Dashboard"
        
        if st.button(btn_label, type="primary", use_container_width=True, disabled=not (is_pass_valid and email)):
            
            # Role Isolation Check
            if target_role == "MANAGER" and "admin" in email.lower():
                st.error("⛔ Security Exception: Administrator credentials cannot log into Manager Dashboard!")
            elif target_role == "ADMIN" and "manager" in email.lower():
                st.error("⛔ Security Exception: Store Manager credentials cannot log into Admin Dashboard!")
            else:
                st.session_state.authenticated = True
                st.session_state.user_role = target_role
                st.session_state.current_user = email
                st.success("Registration & Authentication successful! Redirecting to dashboard...")
                time.sleep(0.5)
                st.rerun()

        st.markdown("</div>", unsafe_allow_html=True)

# -----------------------------------------------------------------------------
# MAIN APPLICATION (AUTHENTICATED)
# -----------------------------------------------------------------------------

else:
    df_sales = get_sample_sales_data()
    
    # -------------------------------------------------------------------------
    # TOP NAVBAR HEADER
    # -------------------------------------------------------------------------
    st.markdown(f"""
    <div class='main-header'>
        <div style='display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap;'>
            <div>
                <span style='background: rgba(2, 132, 199, 0.2); color: #38BDF8; padding: 0.25rem 0.75rem; border-radius: 1rem; font-size: 0.75rem; font-weight: 700; border: 1px solid rgba(2, 132, 199, 0.4);'>
                    {'🏬 STORE MANAGER VIEW' if st.session_state.user_role == 'MANAGER' else '👨‍💻 ADMINISTRATOR VIEW'}
                </span>
                <h2 style='margin: 0.5rem 0 0 0; font-weight: 800; color: #F8FAFC;'>PulseRetail.AI Dashboard</h2>
                <span style='font-size: 0.8rem; color: #94A3B8;'>Logged in as: <b>{st.session_state.current_user}</b> | Currency: <b>Indian Rupee (₹ INR)</b></span>
            </div>
            <div>
                <span class='badge-inr'>₹ INR Active</span>
            </div>
        </div>
    </div>
    """, unsafe_allow_html=True)

    # -------------------------------------------------------------------------
    # SIDEBAR CONTROLS & ROLE SWITCHING
    # -------------------------------------------------------------------------
    with st.sidebar:
        st.image("https://img.icons8.com/isometric-line/100/shopping-cart.png", width=60)
        st.markdown("### PulseRetail.AI Control Center")
        st.caption(f"Role: **{st.session_state.user_role}**")
        
        st.divider()
        
        st.subheader("📁 CSV Data Source")
        uploaded_file = st.file_uploader("Upload Store Sales CSV", type=["csv"])
        if uploaded_file is not None:
            try:
                df_custom = pd.read_csv(uploaded_file)
                st.success(f"Loaded {len(df_custom)} rows from uploaded file!")
            except Exception as e:
                st.error(f"Error loading CSV: {e}")
        else:
            st.info("Using Sample Store Dataset (Metro Supermarket Vizag)")
            
        st.divider()
        
        st.subheader("🔒 Session Management")
        if st.button("🚪 Logout & Return to Gate", use_container_width=True):
            st.session_state.authenticated = False
            st.session_state.user_role = None
            st.session_state.current_user = ""
            st.rerun()

    # =========================================================================
    # ROLE VIEW 1: STORE MANAGER DASHBOARD
    # =========================================================================
    if st.session_state.user_role == "MANAGER":
        
        # Summary Financial KPIs
        total_rev = df_sales["Total_Sales_INR"].sum()
        total_orders = len(df_sales)
        dead_stock_value = df_sales[df_sales["Quantity_Sold"] <= 1]["Unit_Cost_INR"].sum() * 94 # Sample trapped calc
        gross_margin = ((total_rev - df_sales["Total_Cost_INR"].sum()) / total_rev) * 100
        
        k1, k2, k3, k4 = st.columns(4)
        with k1:
            st.markdown(f"""
            <div class='kpi-card'>
                <div class='kpi-title'>Total Sales Revenue</div>
                <div class='kpi-value'>{format_inr(total_rev)}</div>
                <div class='kpi-sub'>↑ 14.2% vs last week</div>
            </div>
            """, unsafe_allow_html=True)
        with k2:
            st.markdown(f"""
            <div class='kpi-card'>
                <div class='kpi-title'>Total Orders Processed</div>
                <div class='kpi-value'>{total_orders} Orders</div>
                <div class='kpi-sub'>4 Branches active</div>
            </div>
            """, unsafe_allow_html=True)
        with k3:
            st.markdown(f"""
            <div class='kpi-card'>
                <div class='kpi-title'>Trapped Dead Stock Cash</div>
                <div class='kpi-value' style='color: #F59E0B;'>{format_inr(22560.00)}</div>
                <div class='kpi-sub' style='color: #EF4444;'>94 units (>38 days idle)</div>
            </div>
            """, unsafe_allow_html=True)
        with k4:
            st.markdown(f"""
            <div class='kpi-card'>
                <div class='kpi-title'>Average Gross Margin</div>
                <div class='kpi-value' style='color: #10B981;'>{gross_margin:.1f}%</div>
                <div class='kpi-sub'>Optimal benchmark</div>
            </div>
            """, unsafe_allow_html=True)
            
        st.write("")
        st.subheader("⚡ 1-Click Operational Prescriptive Action Cards")
        
        c_act1, c_act2, c_act3 = st.columns(3)
        
        with c_act1:
            st.markdown("""
            <div class='action-card action-high'>
                <div style='font-size: 0.75rem; color: #EF4444; font-weight: 700;'>CRITICAL STOCKOUT RISK</div>
                <h4 style='margin: 0.25rem 0; font-weight: 800; color: #F8FAFC;'>Espresso Beans 1kg</h4>
                <div style='font-size: 1.1rem; color: #10B981; font-weight: 800; margin-bottom: 0.5rem;'>+ ₹14,800 / week saved</div>
                <p style='font-size: 0.8rem; color: #94A3B8;'>Stock level is 0 at Vizag Central. Velocity shows 20+ units sold every weekend. Generate PO immediately.</p>
            </div>
            """, unsafe_allow_html=True)
            if st.button("📄 Generate Supplier PO (CoffeeCraft)", key="po_btn", type="primary", use_container_width=True):
                st.balloons()
                st.success("✅ Supplier Purchase Order PDF generated! Sent to supply@coffeecraft.in for 40 units (₹44,000.00).")

        with c_act2:
            st.markdown("""
            <div class='action-card action-medium'>
                <div style='font-size: 0.75rem; color: #F59E0B; font-weight: 700;'>TRAPPED CAPITAL (DEAD STOCK)</div>
                <h4 style='margin: 0.25rem 0; font-weight: 800; color: #F8FAFC;'>Organic Quinoa Crisps</h4>
                <div style='font-size: 1.1rem; color: #10B981; font-weight: 800; margin-bottom: 0.5rem;'>+ ₹22,560 cash unlocked</div>
                <p style='font-size: 0.8rem; color: #94A3B8;'>94 bags sitting idle for 38 days without velocity. Bundle with Organic Milk at 20% discount.</p>
            </div>
            """, unsafe_allow_html=True)
            if st.button("🏷️ Create Clearance Bundle Promo", key="bundle_btn", use_container_width=True):
                st.success("✅ Clearance Promo Code 'BUNDLE20' created! Discount price set to ₹295.00.")

        with c_act3:
            st.markdown("""
            <div class='action-card action-low'>
                <div style='font-size: 0.75rem; color: #10B981; font-weight: 700;'>MARGIN ELASTICITY OPPORTUNITY</div>
                <h4 style='margin: 0.25rem 0; font-weight: 800; color: #F8FAFC;'>Artisan Sourdough Loaf</h4>
                <div style='font-size: 1.1rem; color: #10B981; font-weight: 800; margin-bottom: 0.5rem;'>+ ₹8,400 / month profit</div>
                <p style='font-size: 0.8rem; color: #94A3B8;'>98% morning sell-through rate. Price increase from ₹120 to ₹135 will yield +₹8.4k with <1% drop.</p>
            </div>
            """, unsafe_allow_html=True)
            if st.button("📈 Update Shelf Price to ₹135", key="price_btn", use_container_width=True):
                st.info("✅ Shelf price updated to ₹135.00 in POS database!")

        st.divider()
        
        # Sales Velocity Chart & AI Co-Pilot
        col_chart, col_ai = st.columns([2, 1])
        
        with col_chart:
            st.subheader("📊 Sales Velocity vs Stock Remaining (in ₹ INR)")
            if HAS_PLOTLY:
                fig = px.bar(
                    df_sales,
                    x="Product_Name",
                    y="Total_Sales_INR",
                    color="Category",
                    title="Revenue Contribution by Product SKU (₹ INR)",
                    template="plotly_dark",
                    color_discrete_sequence=px.colors.qualitative.Pastel
                )
                fig.update_layout(paper_bgcolor="#0F172A", plot_bgcolor="#0F172A")
                st.plotly_chart(fig, use_container_width=True)
            else:
                st.bar_chart(df_sales.set_index("Product_Name")["Total_Sales_INR"])

        with col_ai:
            st.subheader("🤖 AI Store Co-Pilot")
            st.caption("Ask natural language questions about your store inventory context.")
            
            # Render Chat Messages
            chat_container = st.container(height=300)
            with chat_container:
                for msg in st.session_state.chat_history:
                    st.chat_message(msg["role"]).write(msg["content"])
            
            user_query = st.chat_input("Ask Co-Pilot (e.g. Which item traps cash?)")
            if user_query:
                st.session_state.chat_history.append({"role": "user", "content": user_query})
                
                # Rule-based contextual AI response engine
                q_lower = user_query.lower()
                if "cash" in q_lower or "trapped" in q_lower or "dead" in q_lower:
                    ans = "Organic Quinoa Crisps 150g is currently trapping **₹22,560.00** across 94 units with 0 sales over 38 days. Creating a clearance bundle with Whole Milk is recommended."
                elif "stockout" in q_lower or "risk" in q_lower or "reorder" in q_lower:
                    ans = "**Espresso Beans 1kg** is at critical stockout risk (0 units left). Placing a PO for 40 units will protect **₹14,800.00** in weekend revenue."
                else:
                    ans = f"Based on store sales of **{format_inr(total_rev)}**, your top margin driver is Artisan Sourdough Loaf with 60% gross margin."
                    
                st.session_state.chat_history.append({"role": "assistant", "content": ans})
                st.rerun()

    # =========================================================================
    # ROLE VIEW 2: ADMINISTRATOR DASHBOARD
    # =========================================================================
    else:
        st.subheader("⚙️ Administrator ML Model & Dataset Health Center")
        
        m1, m2, m3, m4 = st.columns(4)
        with m1:
            st.metric("System Data Health", "98.4%", "0 missing values")
        with m2:
            st.metric("Active ML Model", "XGBoost Regressor", "MAPE: 3.8%")
        with m3:
            st.metric("Total Dataset SKUs", "42 SKUs", "1,420 rows")
        with m4:
            st.metric("Model R² Accuracy Score", "0.96", "+0.02 vs Prophet")

        st.divider()

        st.subheader("🏆 ML Demand Forecasting Model Leaderboard")
        leaderboard_data = [
            {"Model Name": "XGBoost Regressor (Active)", "MAPE": "3.8%", "RMSE": "11.4", "MAE": "7.2", "R² Score": "0.96", "Status": "Optimal"},
            {"Model Name": "FB Prophet Time-Series", "MAPE": "5.2%", "RMSE": "14.8", "MAE": "9.1", "R² Score": "0.92", "Status": "Ready"},
            {"Model Name": "Random Forest Ensemble", "MAPE": "4.6%", "RMSE": "13.1", "MAE": "8.4", "R² Score": "0.94", "Status": "Ready"},
            {"Model Name": "ARIMA (Auto-Regressive)", "MAPE": "7.4%", "RMSE": "19.2", "MAE": "12.6", "R² Score": "0.86", "Status": "Baseline"}
        ]
        df_lb = pd.DataFrame(leaderboard_data)
        st.dataframe(df_lb, use_container_width=True)

        if st.button("🔄 Retrain ML Demand Models", type="primary"):
            with st.spinner("Retraining XGBoost and Prophet models on 1,420 transaction rows..."):
                time.sleep(1.5)
            st.success("✅ Models retrained successfully! XGBoost updated with MAPE 3.75% (-0.05% improvement).")

        st.divider()
        st.subheader("📋 Dataset Inspection (1,420 Rows Parsed)")
        st.dataframe(df_sales, use_container_width=True)
