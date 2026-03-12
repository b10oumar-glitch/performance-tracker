from __future__ import annotations

import io
import os
from pathlib import Path
from typing import Optional

import numpy as np
import pandas as pd
from fastapi import FastAPI, File, HTTPException, Query, UploadFile
from fastapi.middleware.cors import CORSMiddleware

# ── App setup ────────────────────────────────────────────────────────────────
app = FastAPI(title="Performance Tracker API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR = Path(__file__).parent
DATA_DIR = BASE_DIR / "data"
DATA_DIR.mkdir(exist_ok=True)

# In-memory data store
store: dict[str, Optional[pd.DataFrame]] = {"visibility": None, "perf": None}


def load_data() -> None:
    vis_path = DATA_DIR / "x_visibility.csv"
    perf_path = DATA_DIR / "x_perf.csv"
    if vis_path.exists():
        store["visibility"] = pd.read_csv(vis_path)
        print(f"[startup] visibility loaded: {len(store['visibility']):,} rows")
    if perf_path.exists():
        store["perf"] = pd.read_csv(perf_path)
        print(f"[startup] perf loaded: {len(store['perf']):,} rows")


load_data()


# ── Helpers ──────────────────────────────────────────────────────────────────
def prev_week(w: str) -> str:
    yr, wk = w.split("-W")
    yr, wk = int(yr), int(wk)
    if wk == 1:
        yr -= 1
        wk = 52
    else:
        wk -= 1
    return f"{yr}-W{wk:02d}"


def get_last_n_weeks(current: str, n: int) -> list[str]:
    result, w = [], current
    for _ in range(n):
        result.append(w)
        w = prev_week(w)
    return list(reversed(result))


def wow(curr_val: float, prev_val: float) -> Optional[float]:
    if prev_val == 0:
        return None
    return round((curr_val - prev_val) / abs(prev_val) * 100, 1)


def s(series: pd.Series) -> int:
    return int(series.sum()) if len(series) > 0 else 0


def sm(series: pd.Series) -> float:
    return float(series.mean()) if len(series) > 0 else 0.0


# ── /api/weeks ───────────────────────────────────────────────────────────────
@app.get("/api/weeks")
def api_weeks():
    weeks: set[str] = set()
    if store["visibility"] is not None:
        weeks.update(store["visibility"]["year_week"].unique().tolist())
    if store["perf"] is not None:
        weeks.update(store["perf"]["Week"].unique().tolist())
    return {"weeks": sorted(weeks)}


# ── /api/overview ────────────────────────────────────────────────────────────
@app.get("/api/overview")
def api_overview(week: str = "2026-W05", vendor: str = "all"):
    df = store["visibility"]
    if df is None:
        raise HTTPException(503, "No visibility data loaded")

    pw = prev_week(week)
    curr = df[df["year_week"] == week].copy()
    prev_df = df[df["year_week"] == pw].copy()

    if vendor != "all":
        curr = curr[curr["vendor"] == vendor]
        prev_df = prev_df[prev_df["vendor"] == vendor]

    # KPI cards
    kpis = []
    for key, label, fmt in [
        ("impression", "Impressions", "number"),
        ("views", "Views", "number"),
        ("click", "Clicks", "number"),
        ("CR", "Conv. Rate", "pct"),
        ("CTR", "CTR", "pct"),
    ]:
        if fmt == "number":
            c, p = s(curr[key]), s(prev_df[key])
        else:
            c = round(sm(curr[key]), 5)
            p = round(sm(prev_df[key]), 5)
        kpis.append({"metric": label, "key": key, "format": fmt,
                     "value": c, "prev": p, "wow": wow(c, p)})

    # By-category table
    categories = sorted(df["category"].unique().tolist())
    table = []
    for cat in categories:
        c_c = curr[curr["category"] == cat]
        p_c = prev_df[prev_df["category"] == cat]
        if len(c_c) == 0:
            continue
        imp, views, clicks = s(c_c["impression"]), s(c_c["views"]), s(c_c["click"])
        cr, ctr = round(sm(c_c["CR"]), 5), round(sm(c_c["CTR"]), 5)
        p_imp, p_views, p_clicks = s(p_c["impression"]), s(p_c["views"]), s(p_c["click"])
        p_cr, p_ctr = round(sm(p_c["CR"]), 5), round(sm(p_c["CTR"]), 5)
        table.append({
            "category": cat,
            "impressions": imp, "impressions_wow": wow(imp, p_imp),
            "views": views, "views_wow": wow(views, p_views),
            "clicks": clicks, "clicks_wow": wow(clicks, p_clicks),
            "cr": cr, "cr_wow": wow(cr, p_cr),
            "ctr": ctr, "ctr_wow": wow(ctr, p_ctr),
        })

    vendors = ["all"] + sorted(df["vendor"].unique().tolist())
    return {"week": week, "prev_week": pw, "vendor": vendor,
            "kpis": kpis, "table": table, "vendors": vendors}


# ── /api/homepage ────────────────────────────────────────────────────────────
@app.get("/api/homepage")
def api_homepage(week: str = "2026-W05"):
    df = store["visibility"]
    if df is None:
        raise HTTPException(503, "No visibility data loaded")

    pw = prev_week(week)
    hp = df[df["page_type"] == "homepage"]
    curr = hp[hp["year_week"] == week]
    prev_df = hp[hp["year_week"] == pw]

    kpis = []
    for key, label, fmt in [
        ("impression", "Impressions", "number"),
        ("views", "Views", "number"),
        ("click", "Clicks", "number"),
        ("CR", "Conv. Rate", "pct"),
        ("CTR", "CTR", "pct"),
    ]:
        if fmt == "number":
            c, p = s(curr[key]), s(prev_df[key])
        else:
            c, p = round(sm(curr[key]), 5), round(sm(prev_df[key]), 5)
        kpis.append({"metric": label, "key": key, "format": fmt,
                     "value": c, "prev": p, "wow": wow(c, p)})

    # By-vendor table
    table = []
    for vendor in sorted(df["vendor"].unique()):
        c_v = curr[curr["vendor"] == vendor]
        p_v = prev_df[prev_df["vendor"] == vendor]
        if len(c_v) == 0:
            continue
        imp, views, clicks = s(c_v["impression"]), s(c_v["views"]), s(c_v["click"])
        cr, ctr = round(sm(c_v["CR"]), 5), round(sm(c_v["CTR"]), 5)
        table.append({
            "vendor": vendor,
            "impressions": imp, "impressions_wow": wow(imp, s(p_v["impression"])),
            "views": views, "views_wow": wow(views, s(p_v["views"])),
            "clicks": clicks, "clicks_wow": wow(clicks, s(p_v["click"])),
            "cr": cr, "cr_wow": wow(cr, round(sm(p_v["CR"]), 5)),
            "ctr": ctr, "ctr_wow": wow(ctr, round(sm(p_v["CTR"]), 5)),
        })

    # Trend (last 8 weeks)
    trend = []
    for tw in get_last_n_weeks(week, 8):
        tw_d = hp[hp["year_week"] == tw]
        trend.append({
            "week": tw,
            "impressions": s(tw_d["impression"]),
            "clicks": s(tw_d["click"]),
            "ctr": round(sm(tw_d["CTR"]), 5),
        })

    return {"week": week, "prev_week": pw,
            "kpis": kpis, "table": table, "trend": trend}


# ── /api/placements ──────────────────────────────────────────────────────────
@app.get("/api/placements")
def api_placements(week: str = "2026-W05", placement: str = "cart"):
    df = store["visibility"]
    if df is None:
        raise HTTPException(503, "No visibility data loaded")

    pw = prev_week(week)
    plmt = df[df["page_type"] == placement]
    curr = plmt[plmt["year_week"] == week]
    prev_df = plmt[plmt["year_week"] == pw]

    kpis = []
    for key, label, fmt in [
        ("impression", "Impressions", "number"),
        ("views", "Views", "number"),
        ("click", "Clicks", "number"),
        ("CR", "Conv. Rate", "pct"),
        ("CTR", "CTR", "pct"),
    ]:
        if fmt == "number":
            c, p = s(curr[key]), s(prev_df[key])
        else:
            c, p = round(sm(curr[key]), 5), round(sm(prev_df[key]), 5)
        kpis.append({"metric": label, "key": key, "format": fmt,
                     "value": c, "prev": p, "wow": wow(c, p)})

    # By-category table
    table = []
    for cat in sorted(df["category"].unique()):
        c_c = curr[curr["category"] == cat]
        p_c = prev_df[prev_df["category"] == cat]
        if len(c_c) == 0:
            continue
        imp, views, clicks = s(c_c["impression"]), s(c_c["views"]), s(c_c["click"])
        cr, ctr = round(sm(c_c["CR"]), 5), round(sm(c_c["CTR"]), 5)
        table.append({
            "category": cat,
            "impressions": imp, "impressions_wow": wow(imp, s(p_c["impression"])),
            "views": views, "views_wow": wow(views, s(p_c["views"])),
            "clicks": clicks, "clicks_wow": wow(clicks, s(p_c["click"])),
            "cr": cr, "cr_wow": wow(cr, round(sm(p_c["CR"]), 5)),
            "ctr": ctr, "ctr_wow": wow(ctr, round(sm(p_c["CTR"]), 5)),
        })

    placements = sorted(df["page_type"].unique().tolist())
    return {"week": week, "prev_week": pw, "placement": placement,
            "placements": placements, "kpis": kpis, "table": table}


# ── /api/channel-perf ────────────────────────────────────────────────────────
@app.get("/api/channel-perf")
def api_channel_perf(week: str = "2026-W05"):
    df = store["perf"]
    if df is None:
        raise HTTPException(503, "No perf data loaded")

    pw = prev_week(week)
    curr = df[df["Week"] == week]
    prev_df = df[df["Week"] == pw]

    kpis = []
    for key, label, fmt in [
        ("# Gross Orders", "Gross Orders", "number"),
        ("GMV ($)", "GMV ($)", "currency"),
        ("Customers", "Customers", "number"),
        ("Gross CR", "Gross CR", "pct"),
        ("% Vendor Cancelled Rate", "Cancel Rate", "pct"),
        ("Return Rate", "Return Rate", "pct"),
    ]:
        if fmt in ("number", "currency"):
            c = round(float(curr[key].sum()), 2) if len(curr) > 0 else 0
            p = round(float(prev_df[key].sum()), 2) if len(prev_df) > 0 else 0
        else:
            c = round(float(curr[key].mean()), 5) if len(curr) > 0 else 0
            p = round(float(prev_df[key].mean()), 5) if len(prev_df) > 0 else 0
        kpis.append({"metric": label, "key": key, "format": fmt,
                     "value": c, "prev": p, "wow": wow(c, p)})

    # By-channel table
    ch_col = "Channel Hierarchy - Channel One"
    table = []
    for ch in sorted(df[ch_col].unique()):
        c_ch = curr[curr[ch_col] == ch]
        p_ch = prev_df[prev_df[ch_col] == ch]
        if len(c_ch) == 0:
            continue
        orders = int(c_ch["# Gross Orders"].sum())
        items = int(c_ch["Gross Items"].sum())
        gmv = round(float(c_ch["GMV ($)"].sum()), 2)
        pvs = int(c_ch["Pvs"].sum())
        customers = int(c_ch["Customers"].sum())
        cr = round(float(c_ch["Gross CR"].mean()), 5)
        p_orders = int(p_ch["# Gross Orders"].sum()) if len(p_ch) > 0 else 0
        p_gmv = round(float(p_ch["GMV ($)"].sum()), 2) if len(p_ch) > 0 else 0
        p_cr = round(float(p_ch["Gross CR"].mean()), 5) if len(p_ch) > 0 else 0
        table.append({
            "channel": ch,
            "orders": orders, "orders_wow": wow(orders, p_orders),
            "items": items,
            "gmv": gmv, "gmv_wow": wow(gmv, p_gmv),
            "pvs": pvs,
            "customers": customers,
            "cr": cr, "cr_wow": wow(cr, p_cr),
        })

    # Trend (last 8 weeks)
    trend = []
    for tw in get_last_n_weeks(week, 8):
        tw_d = df[df["Week"] == tw]
        trend.append({
            "week": tw,
            "orders": int(tw_d["# Gross Orders"].sum()) if len(tw_d) > 0 else 0,
            "gmv": round(float(tw_d["GMV ($)"].sum()), 2) if len(tw_d) > 0 else 0,
            "cr": round(float(tw_d["Gross CR"].mean()), 5) if len(tw_d) > 0 else 0,
        })

    return {"week": week, "prev_week": pw,
            "kpis": kpis, "table": table, "trend": trend}


# ── /api/upload/* ────────────────────────────────────────────────────────────
@app.post("/api/upload/visibility")
async def upload_visibility(file: UploadFile = File(...)):
    content = await file.read()
    try:
        df = pd.read_csv(io.BytesIO(content))
        required = ["year_week", "category", "vendor", "page_type",
                    "impression", "views", "click", "CR", "CTR"]
        missing = [c for c in required if c not in df.columns]
        if missing:
            raise HTTPException(400, f"Missing columns: {missing}")
        store["visibility"] = df
        df.to_csv(DATA_DIR / "x_visibility.csv", index=False)
        return {"status": "ok", "rows": len(df),
                "weeks": sorted(df["year_week"].unique().tolist())}
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(400, str(exc)) from exc


@app.post("/api/upload/perf")
async def upload_perf(file: UploadFile = File(...)):
    content = await file.read()
    try:
        df = pd.read_csv(io.BytesIO(content))
        store["perf"] = df
        df.to_csv(DATA_DIR / "x_perf.csv", index=False)
        return {"status": "ok", "rows": len(df),
                "weeks": sorted(df["Week"].unique().tolist())}
    except Exception as exc:
        raise HTTPException(400, str(exc)) from exc


# ── /api/sql-query ───────────────────────────────────────────────────────────
@app.get("/api/sql-query")
def api_sql_query():
    return {
        "visibility_query": """\
SELECT
    year_week,
    category,
    vendor,
    page_type,
    SUM(impression)  AS total_impressions,
    SUM(views)       AS total_views,
    SUM(click)       AS total_clicks,
    AVG(CR)          AS avg_cr,
    AVG(CTR)         AS avg_ctr
FROM x_visibility
WHERE year_week = :week
  AND (:vendor = 'all' OR vendor = :vendor)
GROUP BY year_week, category, vendor, page_type
ORDER BY category, vendor""",
        "perf_query": """\
SELECT
    Week,
    "Channel Hierarchy - Channel One"  AS channel,
    "Channel Hierarchy - Channel Two"  AS sub_channel,
    "Product Hierarchy - BI Cat 1"     AS bi_cat,
    SUM("# Gross Orders")              AS total_orders,
    SUM("Gross Items")                 AS total_items,
    SUM(Pvs)                           AS total_pvs,
    SUM("GMV ($)")                     AS total_gmv,
    SUM(Customers)                     AS total_customers,
    AVG("Gross CR")                    AS avg_cr
FROM x_perf
WHERE Week = :week
GROUP BY Week, channel, sub_channel, bi_cat
ORDER BY channel, sub_channel""",
    }
