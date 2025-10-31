import json
import os
import pickle
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity


BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ASSETS_DIR = os.path.join(BASE_DIR, "recommender_assets")
VEC_PATH = os.path.join(ASSETS_DIR, "tfidf_vectorizer.pkl")
FEATS_PATH = os.path.join(ASSETS_DIR, "papers_features.pkl")
META_PATH = os.path.join(ASSETS_DIR, "papers_metadata.json")


def load_assets():
    with open(VEC_PATH, "rb") as f:
        vectorizer = pickle.load(f)
    with open(FEATS_PATH, "rb") as f:
        features = pickle.load(f)
    with open(META_PATH, "r", encoding="utf-8") as f:
        metadata = json.load(f)
    return vectorizer, features, metadata


def filter_indices_by_pub_type(metadata, pub_type_filter):
    if pub_type_filter == "Both":
        return list(range(len(metadata)))
    if pub_type_filter not in {"Journal", "Conference"}:
        raise ValueError("pub_type_filter must be 'Journal', 'Conference', or 'Both'")
    return [i for i, m in enumerate(metadata) if m.get("Publication_Type") == pub_type_filter]


def get_recommendations(query: str, pub_type_filter: str, top_n: int = 5):
    vectorizer, features, metadata = load_assets()
    idxs = filter_indices_by_pub_type(metadata, pub_type_filter)
    if len(idxs) == 0:
        return json.dumps([])

    q = vectorizer.transform([query])

    sub_feats = features[idxs]
    sims = cosine_similarity(q, sub_feats).ravel()

    top_n = int(top_n) if top_n is not None else 5
    top_n = max(1, min(top_n, len(idxs)))

    top_local = np.argsort(-sims)[:top_n]
    top_global = [idxs[i] for i in top_local]

    results = [metadata[i] for i in top_global]
    return json.dumps(results, ensure_ascii=False)


if __name__ == "__main__":
    try:
        import sys
        payload_raw = sys.stdin.read() or ""
        if payload_raw.strip():
            payload = json.loads(payload_raw)
            query = payload.get("query", "")
            pub_type_filter = payload.get("pub_type_filter", "Both")
            top_n = int(payload.get("top_n", 5))
            if not query:
                print("[]")
            else:
                print(get_recommendations(query=query, pub_type_filter=pub_type_filter, top_n=top_n))
        else:
            # Fallback demo when run directly without stdin
            print(get_recommendations(query="LLM code generation", pub_type_filter="Journal", top_n=5))
    except Exception as e:
        print(json.dumps({"error": str(e)}))
