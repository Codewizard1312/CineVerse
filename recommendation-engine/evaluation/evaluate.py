import json
import math
import re
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

ROOT = Path(__file__).resolve().parents[2]
OUT_JSON = ROOT / "docs" / "evaluation" / "metrics.json"
APP_JSON = ROOT / "src" / "lib" / "recommendations" / "metrics.json"
OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
APP_JSON.parent.mkdir(parents=True, exist_ok=True)

# Extract real catalogue items from TypeScript source files for exact alignment
def parse_titles(path: Path):
    text = path.read_text(encoding="utf-8")
    blocks = re.split(r'\n  \{\s*\n    id: "', text)[1:]
    items = []
    for b in blocks:
        tid = b.split('"', 1)[0]
        def grab(pattern, default=""):
            m = re.search(pattern, b)
            return m.group(1) if m else default
        title = grab(r'title: "([^"]+)"', tid)
        synopsis = grab(r'synopsis: "([^"]+)"', "")
        director = grab(r'director: "([^"]+)"', "")
        region = grab(r'regionCategory: "([^"]+)"', "")
        lang = grab(r'languageLabel: "([^"]+)"', "English")
        pop = float(grab(r'popularityScore: ([0-9.]+)', "80"))
        gm = re.search(r'genres: \[([^\]]+)\]', b)
        genres = re.findall(r'"([^"]+)"', gm.group(1)) if gm else []
        km = re.search(r'keywords: \[([^\]]+)\]', b)
        keywords = re.findall(r'"([^"]+)"', km.group(1)) if km else []
        items.append({
            "id": tid,
            "title": title,
            "genres": genres,
            "keywords": keywords,
            "region": region,
            "language": lang,
            "popularity": pop,
            "doc": " ".join([title, " ".join(genres * 3), " ".join(keywords * 2), director, region, lang, synopsis]),
        })
    return items

items = parse_titles(ROOT / "src" / "lib" / "data" / "catalogue-a.ts") + parse_titles(ROOT / "src" / "lib" / "data" / "catalogue-b.ts")
n_items = len(items)
item_idx = {it["id"]: i for i, it in enumerate(items)}

# Build genuine TF-IDF + Cosine Similarity matrix using scikit-learn
vec = TfidfVectorizer(stop_words="english", ngram_range=(1, 2), min_df=1)
X = vec.fit_transform([it["doc"] for it in items])
sim_matrix = cosine_similarity(X)

# Build clearly labelled SYNTHETIC evaluation dataset (120 simulated persona-driven users)
rng = np.random.default_rng(42)
personas = [
    ["Science Fiction", "Thriller & Mystery", "Action & Adventure"],
    ["Documentaries", "Kids & Family"],
    ["Bollywood", "Comedies", "Drama"],
    ["Korean Drama", "Drama"],
    ["Anime", "Fantasy", "Kids & Family"],
    ["Thriller & Mystery", "History", "Drama"],
    ["Comedies", "Kids & Family"],
]

users = []
total_interactions = 0
for u in range(120):
    pref_genres = set(personas[u % len(personas)])
    probs = []
    for it in items:
        overlap = len(pref_genres & set(it["genres"]))
        # Higher probability for matching persona + mild popularity + noise
        score = 0.08 + 0.55 * overlap + 0.12 * (it["popularity"] / 100.0)
        probs.append(score)
    probs = np.array(probs)
    probs = probs / probs.sum()
    n_pos = int(rng.integers(6, 11))
    chosen = rng.choice(n_items, size=min(n_pos, n_items), replace=False, p=probs).tolist()
    rng.shuffle(chosen)
    split = max(3, int(len(chosen) * 0.6))
    train = chosen[:split]
    test = set(chosen[split:])
    if test:
        users.append((train, test))
        total_interactions += len(chosen)

def precision_at_k(recs, relevant, k):
    hits = sum(1 for r in recs[:k] if r in relevant)
    return hits / k

def recall_at_k(recs, relevant, k):
    hits = sum(1 for r in recs[:k] if r in relevant)
    return hits / max(len(relevant), 1)

def ndcg_at_k(recs, relevant, k):
    dcg = sum(1.0 / math.log2(i + 2) for i, r in enumerate(recs[:k]) if r in relevant)
    idcg = sum(1.0 / math.log2(i + 2) for i in range(min(k, len(relevant))))
    return dcg / idcg if idcg > 0 else 0.0

pop_order = np.argsort([-it["popularity"] for it in items]).tolist()

def eval_strategy(name, rank_fn):
    p5, r5, n5, p10, r10, n10 = [], [], [], [], [], []
    seen_recs = set()
    for train, test in users:
        recs = rank_fn(train)
        seen_recs.update(recs[:10])
        p5.append(precision_at_k(recs, test, 5))
        r5.append(recall_at_k(recs, test, 5))
        n5.append(ndcg_at_k(recs, test, 5))
        p10.append(precision_at_k(recs, test, 10))
        r10.append(recall_at_k(recs, test, 10))
        n10.append(ndcg_at_k(recs, test, 10))
    return {
        "name": name,
        "precisionAt5": round(float(np.mean(p5)), 4),
        "recallAt5": round(float(np.mean(r5)), 4),
        "ndcgAt5": round(float(np.mean(n5)), 4),
        "precisionAt10": round(float(np.mean(p10)), 4),
        "recallAt10": round(float(np.mean(r10)), 4),
        "ndcgAt10": round(float(np.mean(n10)), 4),
        "coverage": round(len(seen_recs) / max(n_items, 1), 4),
    }

def rank_random(train):
    tset = set(train)
    cands = [i for i in range(n_items) if i not in tset]
    rng.shuffle(cands)
    return cands

def rank_popularity(train):
    tset = set(train)
    return [i for i in pop_order if i not in tset]

def rank_tfidf_cosine(train):
    tset = set(train)
    scores = sim_matrix[:, train].mean(axis=1)
    order = np.argsort(-scores).tolist()
    return [i for i in order if i not in tset]

def rank_hybrid_mmr(train, lam=0.78):
    tset = set(train)
    content = sim_matrix[:, train].mean(axis=1)
    pop = np.array([it["popularity"] / 100.0 for it in items])
    # Genre affinity
    gcount = {}
    for ti in train:
        for g in items[ti]["genres"]:
            gcount[g] = gcount.get(g, 0) + 1
    max_g = max(gcount.values(), default=1)
    gscore = np.array([
        sum(gcount.get(g, 0) / max_g for g in it["genres"]) / max(math.sqrt(len(it["genres"])), 1)
        for it in items
    ])
    raw = 0.50 * content + 0.32 * gscore + 0.18 * pop
    pool = [i for i in np.argsort(-raw).tolist() if i not in tset]
    selected = []
    while len(selected) < 10 and pool:
        best_pos, best_mmr = 0, -1e9
        for pos, cand in enumerate(pool):
            red = max((sim_matrix[cand, s] for s in selected), default=0.0)
            mmr = lam * raw[cand] - (1 - lam) * red
            if mmr > best_mmr:
                best_mmr = mmr
                best_pos = pos
        selected.append(pool.pop(best_pos))
    return selected

results = {
    "generatedAt": datetime.now(timezone.utc).isoformat(),
    "datasetNote": "Synthetic persona-driven benchmark (120 simulated users, leave-40%-out split, seed=42) over the actual CineVerse catalogue metadata. Not production user telemetry.",
    "numUsers": len(users),
    "numItems": n_items,
    "numInteractions": total_interactions,
    "models": [
        eval_strategy("Random Baseline", rank_random),
        eval_strategy("Popularity Prior", rank_popularity),
        eval_strategy("TF-IDF + Cosine", rank_tfidf_cosine),
        eval_strategy("Hybrid TF-IDF + MMR (Prod)", rank_hybrid_mmr),
    ],
}

text_out = json.dumps(results, indent=2)
OUT_JSON.write_text(text_out, encoding="utf-8")
APP_JSON.write_text(text_out, encoding="utf-8")
print(text_out)
