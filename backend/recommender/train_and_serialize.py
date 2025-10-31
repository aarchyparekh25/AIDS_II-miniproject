import os
import json
import pickle
import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


def main():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    assets_dir = os.path.join(base_dir, "recommender_assets")
    os.makedirs(assets_dir, exist_ok=True)

    csv_path = os.path.join(base_dir, "ai_se_papers_300_2022_2025.csv")
    if not os.path.exists(csv_path):
        raise FileNotFoundError(f"CSV not found at {csv_path}. Please run generate_dataset.py first.")

    df = pd.read_csv(csv_path)

    df["Title"] = df["Title"].astype(str)
    df["Abstract"] = df["Abstract"].astype(str)
    df["content"] = (df["Title"].fillna("") + " " + df["Abstract"].fillna("")).astype(str)

    vectorizer = TfidfVectorizer(stop_words='english')
    features = vectorizer.fit_transform(df["content"].tolist())

    vec_path = os.path.join(assets_dir, "tfidf_vectorizer.pkl")
    with open(vec_path, "wb") as f:
        pickle.dump(vectorizer, f)

    feats_path = os.path.join(assets_dir, "papers_features.pkl")
    with open(feats_path, "wb") as f:
        pickle.dump(features, f)

    meta_cols = [
        "ID", "Title", "Authors", "Year", "Venue", "Publication_Type", "Link/DOI", "formatted_citation", "Domain"
    ]
    metadata = df[meta_cols].to_dict(orient="records")

    meta_path = os.path.join(assets_dir, "papers_metadata.json")
    with open(meta_path, "w", encoding="utf-8") as f:
        json.dump(metadata, f, ensure_ascii=False)


if __name__ == "__main__":
    main()
