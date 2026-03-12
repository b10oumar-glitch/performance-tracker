"""
Generate demo CSV data for performance-tracker.
x_visibility.csv  ~35 712 rows
x_perf.csv        ~3 720 rows
"""
import os
import numpy as np
import pandas as pd

np.random.seed(42)

OUTDIR = os.path.join(os.path.dirname(__file__), "data")
os.makedirs(OUTDIR, exist_ok=True)

# ── weeks 2025-W01 → 2026-W10 (62 weeks) ────────────────────────────────────
weeks = [f"{y}-W{w:02d}" for y in [2025, 2026]
         for w in range(1, 53 if y == 2025 else 11)]

CATEGORIES = [
    "Electronics", "Fashion", "Home & Kitchen", "Sports & Outdoors",
    "Beauty", "Books", "Toys & Games", "Automotive",
    "Food & Grocery", "Health", "Garden", "Jewelry",
]
VENDORS = ["VendorA", "VendorB", "VendorC", "VendorD",
           "VendorE", "VendorF", "VendorG", "VendorH"]
PAGE_TYPES = ["homepage", "cart", "search", "category", "product", "checkout"]


# ── x_visibility ─────────────────────────────────────────────────────────────
def category_factor(cat):
    """Simulate different base levels per category."""
    factors = {
        "Electronics": 2.0, "Fashion": 1.8, "Home & Kitchen": 1.5,
        "Sports & Outdoors": 1.2, "Beauty": 1.3, "Books": 0.8,
        "Toys & Games": 1.1, "Automotive": 0.9, "Food & Grocery": 1.4,
        "Health": 1.0, "Garden": 0.7, "Jewelry": 0.6,
    }
    return factors.get(cat, 1.0)


def week_trend(wk: str) -> float:
    """Light upward trend over time."""
    yr, w = wk.split("-W")
    total = (int(yr) - 2025) * 52 + int(w)
    return 1.0 + total * 0.003


vis_rows = []
for wk in weeks:
    trend = week_trend(wk)
    for cat in CATEGORIES:
        cf = category_factor(cat)
        for vendor in VENDORS:
            for pt in PAGE_TYPES:
                base = int(np.random.randint(4_000, 30_000) * cf * trend)
                imp = max(base, 100)
                views = int(imp * np.random.uniform(0.25, 0.65))
                clicks = int(views * np.random.uniform(0.02, 0.18))
                cr = round(np.random.uniform(0.008, 0.06) * cf, 5)
                ctr = round(clicks / max(views, 1), 5)
                vis_rows.append((wk, cat, vendor, pt, imp, views, clicks, cr, ctr))

df_vis = pd.DataFrame(vis_rows, columns=[
    "year_week", "category", "vendor", "page_type",
    "impression", "views", "click", "CR", "CTR",
])
vis_path = os.path.join(OUTDIR, "x_visibility.csv")
df_vis.to_csv(vis_path, index=False)
print(f"[visibility] {len(df_vis):,} rows → {vis_path}")


# ── x_perf ───────────────────────────────────────────────────────────────────
COUNTRIES = ["United States", "Canada", "Mexico"]
CHANNELS = ["Online", "Marketplace", "Direct", "Affiliate", "Social"]
CH2_MAP = {
    "Online":      ["Web", "Mobile App", "Tablet"],
    "Marketplace": ["Amazon", "eBay", "Etsy"],
    "Direct":      ["Email", "SMS", "Push"],
    "Affiliate":   ["Influencer", "Partner", "Blog"],
    "Social":      ["Facebook", "Instagram", "TikTok"],
}
BI_CATS = ["Electronics", "Fashion", "Home", "Sports"]

perf_rows = []
for wk_idx, wk in enumerate(weeks, 1):
    trend = week_trend(wk)
    for country in COUNTRIES:
        for ch in CHANNELS:
            ch2 = np.random.choice(CH2_MAP[ch])
            for bi_cat in BI_CATS:
                base_orders = int(np.random.randint(80, 1_500) * trend)
                orders = max(base_orders, 10)
                items = int(orders * np.random.uniform(1.2, 2.8))
                pvs = np.random.randint(3_000, 40_000)
                gmv = round(orders * np.random.uniform(40, 250), 2)
                customers = int(orders * np.random.uniform(0.75, 1.0))
                atc_rate = round(np.random.uniform(0.04, 0.28), 5)
                pv_to_atc = round(np.random.uniform(0.01, 0.14), 5)
                cancel = round(np.random.uniform(0.005, 0.09), 5)
                ret = round(np.random.uniform(0.01, 0.18), 5)
                gcr = round(np.random.uniform(0.008, 0.06), 5)
                perf_rows.append((
                    country, ch, ch2, bi_cat, wk_idx,
                    orders, items, pvs, gmv, wk, customers,
                    atc_rate, pv_to_atc, cancel, ret, gcr,
                ))

df_perf = pd.DataFrame(perf_rows, columns=[
    "Country Name",
    "Channel Hierarchy - Channel One",
    "Channel Hierarchy - Channel Two",
    "Product Hierarchy - BI Cat 1",
    "Week order",
    "# Gross Orders", "Gross Items", "Pvs", "GMV ($)", "Week",
    "Customers",
    "% Gross Items/Add to Cart",
    "% Add to Cart/Pageviews",
    "% Vendor Cancelled Rate",
    "Return Rate",
    "Gross CR",
])
perf_path = os.path.join(OUTDIR, "x_perf.csv")
df_perf.to_csv(perf_path, index=False)
print(f"[perf]       {len(df_perf):,} rows → {perf_path}")
