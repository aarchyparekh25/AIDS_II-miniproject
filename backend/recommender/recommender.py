import sys
import json
import os
import pandas as pd
import numpy as np
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity
import pickle

# Paths computed relative to this file, so script is CWD-agnostic
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.abspath(os.path.join(BASE_DIR, "..", ".."))

DATA_PATH = os.environ.get(
    "DATASET_PATH",
    os.path.join(ROOT_DIR, "dataset", "arxiv_data.csv")
)
CACHE_PATH = os.environ.get(
    "EMBED_CACHE_PATH",
    os.path.join(ROOT_DIR, "dataset", "embeddings_cache.pkl")
)
MODEL_NAME = os.environ.get("SBERT_MODEL", "all-MiniLM-L6-v2")
MAX_ROWS = int(os.environ.get("MAX_ROWS", "0") or 0)  # 0 means no limit


def load_dataset(path):
    if not os.path.exists(path):
        raise FileNotFoundError(f"Dataset not found at {path}")

    _, ext = os.path.splitext(path.lower())
    # Load CSV, JSON array, or JSONL (line-delimited JSON)
    if ext == ".csv":
        df = pd.read_csv(path)
    elif ext in {".json", ".jsonl"}:
        # Try JSONL first for .jsonl; for .json try array, then fallback to lines
        try:
            if ext == ".jsonl":
                df = pd.read_json(path, lines=True)
            else:
                df = pd.read_json(path)
        except ValueError:
            # Fallback to line-delimited
            df = pd.read_json(path, lines=True)
    else:
        raise ValueError(f"Unsupported dataset extension: {ext}. Use .csv, .json, or .jsonl")

    # Map arXiv snapshot fields if present
    if "category" not in df.columns and "categories" in df.columns:
        df["category"] = df["categories"].astype(str).str.split().str[0]
    # Fallback identifier when doi is missing
    if "doi" not in df.columns and "id" in df.columns:
        df["doi"] = df["id"].astype(str)

    required_cols = {"title", "abstract", "doi"}
    missing = required_cols - set(df.columns)
    if missing:
        raise ValueError(f"Missing required fields in dataset: {missing}")
    # Optional category
    if "category" not in df.columns:
        df["category"] = None

    return df[["title", "abstract", "doi", "category"]].dropna(subset=["title", "abstract", "doi"]).reset_index(drop=True)


def compute_or_load_embeddings(df, model):
    if os.path.exists(CACHE_PATH):
        try:
            with open(CACHE_PATH, "rb") as f:
                cache = pickle.load(f)
            if cache.get("model") == MODEL_NAME and cache.get("count") == len(df):
                return cache["embeddings"]
        except Exception:
            pass
    embeddings = model.encode(
        df["abstract"].tolist(),
        convert_to_numpy=True,
        show_progress_bar=False,
        normalize_embeddings=True,
    )
    try:
        os.makedirs(os.path.dirname(CACHE_PATH), exist_ok=True)
        with open(CACHE_PATH, "wb") as f:
            pickle.dump({"model": MODEL_NAME, "count": len(df), "embeddings": embeddings}, f)
    except Exception:
        pass
    return embeddings


def main():
    try:
        stdin = sys.stdin.read()
        payload = json.loads(stdin or "{}")
        query = payload.get("query", "").strip()
        category = payload.get("category")
        top_k = int(payload.get("top_k", 5))
        if not query:
            print("[]")
            return

        df = load_dataset(DATA_PATH)
        if category:
            df = df[df["category"] == category]
            if len(df) == 0:
                print("[]")
                return

        model = SentenceTransformer(MODEL_NAME)
        # Optional throttle for large datasets during dev
        if MAX_ROWS and len(df) > MAX_ROWS:
            df = df.head(MAX_ROWS).reset_index(drop=True)
        paper_embeddings = compute_or_load_embeddings(df, model)
        query_emb = model.encode([query], convert_to_numpy=True, normalize_embeddings=True)
        scores = cosine_similarity(query_emb, paper_embeddings)[0]
        idx = np.argsort(-scores)[:top_k]
        results = []
        for i in idx:
            row = df.iloc[int(i)]
            results.append({
                "title": str(row["title"]),
                "abstract": str(row["abstract"])[:400] + ("..." if len(str(row["abstract"])) > 400 else ""),
                "doi": str(row["doi"]),
                "score": float(scores[int(i)])
            })
        print(json.dumps(results))
    except Exception as e:
        print(json.dumps({"error": str(e)}))
        sys.stderr.write(str(e))
        sys.exit(1)


if __name__ == "__main__":
    main()
