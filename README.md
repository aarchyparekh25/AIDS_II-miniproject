# Smart Research Paper Recommender System

A full‑stack system with a React frontend and Node.js/Express backend that integrates a Python TF‑IDF model for paper recommendations across ML/AI/Data Science and Software Engineering domains (2022–2025).

## Project Structure

```
backend/
  controller/
  routes/
  index.js
  recommender/
    generate_dataset.py
    train_and_serialize.py
    recommender_search.py
    recommender.py              # optional SBERT script (not used by API)
    recommender_assets/         # generated PKL/JSON assets
    ai_se_papers_300_2022_2025.csv
frontend/
  src/
    components/
    ...
```

## Prerequisites
- Node.js 18+
- Python 3.9+ available as `python` on PATH (or set `PYTHON_PATH`)

## 1) Install dependencies

- Backend
  ```sh
  cd backend
  npm install
  ```

- Frontend
  ```sh
  cd ../frontend
  npm install
  ```

## 2) Prepare ML assets (run once or when data changes)

Run from the repo root (paths are script‑relative, so any working dir is fine):

```sh
# Generate synthetic dataset (300 papers)
python backend/recommender/generate_dataset.py

# Train TF‑IDF and serialize vectorizer, features, and metadata
python backend/recommender/train_and_serialize.py
```
Outputs are saved under `backend/recommender/recommender_assets/`:
- `tfidf_vectorizer.pkl`
- `papers_features.pkl`
- `papers_metadata.json`

## 3) Start servers

- Backend (Express)
  ```sh
  cd backend
  # optional if python executable has a different name/path
  # set PYTHON_PATH=python
  npm start
  # or: npx nodemon index.js
  ```

- Frontend (Vite)
  ```sh
  cd ../frontend
  npm run dev
  ```

Default URLs:
- Backend API: `http://localhost:5000/api`
- Frontend dev: `http://localhost:5173`

## API

- POST `/api/recommend`
  - Request JSON body:
    ```json
    {
      "query": "LLM code generation",
      "pub_type_filter": "Both",
      "top_n": 5
    }
    ```
  - Response JSON:
    ```json
    {
      "results": [
        {
          "ID": "SE90",
          "Title": "...",
          "Abstract": "...",
          "Authors": "Sharma, A., Gupta, R.",
          "Year": 2023,
          "Venue": "ICSE",
          "Publication_Type": "Conference",
          "Link/DOI": "https://doi.org/10.1234/se.2023.090",
          "formatted_citation": "IEEE formatted string",
          "Domain": "SE"
        }
      ]
    }
    ```

## Frontend usage
- Search bar sends `{ query, pub_type_filter, top_n }` to `/api/recommend`.
- Results list displays Title, Authors, Year, Publication type, Venue, Domain, Abstract.
- "Open Link" opens the paper’s DOI/URL.
- "Citation" button shows a Chicago‑style citation (without DOI) and allows copying.
- "Copy IEEE" copies the IEEE citation (with DOI removed in the copy action).

## Environment variables
Create `backend/.env` if needed:
```
PORT=5000
# PYTHON_PATH can be set in terminal before npm start if required
# PREWARM=false
MONGODB_URI=<your-mongodb-uri>
```
Create `frontend/.env.local` if needed:
```
VITE_API_BASE=http://localhost:5000/api
```

## Common issues & fixes
- "Python not found" or script fails to spawn
  - Ensure Python is installed and on PATH. Optionally set `PYTHON_PATH` before starting the backend.
- Empty results or errors after code changes
  - Regenerate assets:
    ```sh
    python backend/recommender/generate_dataset.py
    python backend/recommender/train_and_serialize.py
    ```
  - Restart backend and hard refresh the frontend.
- Dropdown colors in dark mode
  - The UI uses themed Select; dark mode shows dark popover with light text.
- Different ML flow (SBERT) needed
  - `backend/recommender/recommender.py` is available as an alternative, but not used by `/api/recommend`.

## Scripts reference
- Generate data: `python backend/recommender/generate_dataset.py`
- Train/serialize: `python backend/recommender/train_and_serialize.py`
- Manual test (TF‑IDF): `python backend/recommender/recommender_search.py`
- Backend dev: `npm start` (from backend)
- Frontend dev: `npm run dev` (from frontend)

---
All heavy ML assets are serialized to disk and loaded on demand by the backend when serving recommendations.
