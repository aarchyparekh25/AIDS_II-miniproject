import os
import random
import numpy as np
import pandas as pd


def generate_indian_authors(n_min=2, n_max=4):
    surnames = [
        "Sharma", "Gupta", "Patel", "Kumar", "Singh", "Iyer", "Agarwal", "Menon", "Mukherjee", "Mehta",
        "Reddy", "Nair", "Chatterjee", "Raman", "Das", "Bose", "Chauhan", "Jain", "Bhatt", "Bhatia",
        "Verma", "Saxena", "Ghosh", "Banerjee", "Kulkarni", "Joshi", "Kapoor", "Khan", "Srivastava", "Tripathi"
    ]
    initials = [
        "A.", "B.", "C.", "D.", "E.", "F.", "G.", "H.", "I.", "J.", "K.", "L.", "M.", "N.", "O.", "P.", "Q.", "R.", "S.", "T.", "U.", "V.", "W.", "X.", "Y.", "Z."
    ]
    k = random.randint(n_min, n_max)
    authors = []
    for _ in range(k):
        surname = random.choice(surnames)
        init = random.choice(initials)
        authors.append(f"{surname}, {init}")
    return ", ".join(authors)


def make_title(domain, topic):
    adjectives = ["Efficient", "Robust", "Scalable", "Practical", "Generalizable", "Adaptive", "Interpretable", "Lightweight", "Accurate", "Real-Time"]
    verbs = ["Modeling", "Analysis", "Optimization", "Evaluation", "Detection", "Generation", "Reasoning", "Synthesis", "Forecasting", "Understanding"]
    return f"{random.choice(adjectives)} {topic} {random.choice(verbs)} for {domain} Applications"


def make_abstract(domain, topic):
    phrases = [
        f"This paper presents a {random.choice(['novel', 'comprehensive', 'unified', 'modular'])} approach to {topic.lower()} in {domain}.",
        f"We demonstrate consistent improvements across benchmark datasets from 2022 to 2025.",
        f"The method leverages domain-specific priors and modern optimization techniques.",
        f"Extensive experiments validate the effectiveness and practicality of the proposed approach."
    ]
    return " ".join(random.sample(phrases, k=2))


def ieee_citation(authors, title, venue, year, doi):
    return f"{authors}, \"{title},\" {venue}, {year}. DOI: {doi}"


def synthesize_domain(domain_tag, start_id, count):
    if domain_tag == "ML":
        domain_name = "Machine Learning and AI"
        topics = [
            "Transformers", "Graph Neural Networks", "Reinforcement Learning", "Generative Models", "AutoML",
            "Federated Learning", "Explainable AI", "Time Series Forecasting", "Anomaly Detection", "Computer Vision",
            "Natural Language Processing", "Causal Inference", "Bayesian Methods", "Optimization", "Multimodal Learning"
        ]
        venues_journal = [
            "IEEE Transactions on Pattern Analysis and Machine Intelligence", "Neural Networks", "Machine Learning Journal",
            "IEEE Transactions on Neural Networks and Learning Systems", "Pattern Recognition", "Journal of Machine Learning Research"
        ]
        venues_conf = [
            "NeurIPS", "ICML", "ICLR", "AAAI", "KDD", "CVPR", "ACL"
        ]
    else:
        domain_name = "Software Engineering"
        topics = [
            "Program Analysis", "Code Generation", "Software Testing", "DevOps", "Microservices",
            "Requirements Engineering", "Software Architecture", "Refactoring", "Static Analysis", "Bug Prediction",
            "Code Review Automation", "API Mining", "Empirical SE", "Model-Driven Engineering", "SRE"
        ]
        venues_journal = [
            "IEEE Transactions on Software Engineering", "Empirical Software Engineering", "Journal of Systems and Software",
            "ACM Transactions on Software Engineering and Methodology", "Information and Software Technology"
        ]
        venues_conf = [
            "ICSE", "FSE/ESEC", "ASE", "ISSTA", "ICSME", "MSR", "SANER"
        ]

    records = []
    years = [2022, 2023, 2024, 2025]
    pub_types = ["Journal", "Conference"]
    for i in range(count):
        idx = start_id + i
        paper_id = f"{domain_tag}{idx}"
        topic = random.choice(topics)
        pub_type = random.choice(pub_types)
        if pub_type == "Journal":
            venue = random.choice(venues_journal)
        else:
            venue = random.choice(venues_conf)
        title = make_title(domain_name, topic)
        abstract = make_abstract(domain_name, topic)
        authors = generate_indian_authors()
        year = random.choice(years)
        doi = f"https://doi.org/10.1234/{domain_tag.lower()}.{year}.{idx:03d}"
        citation = ieee_citation(authors, title, venue, year, doi)
        link_doi = doi
        records.append({
            "ID": paper_id,
            "Title": title,
            "Abstract": abstract,
            "Authors": authors,
            "Year": int(year),
            "Venue": venue,
            "Domain": domain_tag,
            "Publication_Type": pub_type,
            "Link/DOI": link_doi,
            "formatted_citation": citation,
        })
    return records


def main():
    random.seed(42)
    np.random.seed(42)

    ml_records = synthesize_domain("ML", 1, 150)
    se_records = synthesize_domain("SE", 1, 150)

    all_records = ml_records + se_records
    random.shuffle(all_records)

    df = pd.DataFrame(all_records, columns=[
        "ID", "Title", "Abstract", "Authors", "Year", "Venue", "Domain", "Publication_Type", "Link/DOI", "formatted_citation"
    ])

    base_dir = os.path.dirname(os.path.abspath(__file__))
    out_csv = os.path.join(base_dir, "ai_se_papers_300_2022_2025.csv")
    df.to_csv(out_csv, index=False)


if __name__ == "__main__":
    main()
