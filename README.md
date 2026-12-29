# Energy Autopsy

**Energy Consumption Prediction and Analysis System**

Energy Autopsy is a machine learning-based application that predicts energy consumption using appliance inputs and environmental conditions. It combines a React frontend, FastAPI backend, and a trained machine learning model to generate predictions and visualise energy consumption patterns.

## Problem Statement

Understanding the household energy consumption and identifying the factors contributing to excessive usage can be difficult. Traditional monitoring often provides readings without sufficient analysis of appliance-level inputs and environmental conditions.

The Energy Autopsy project addresses this problem by providing an interactive interface for energy prediction, input analysis, and visualisation.

## Key Features

- **Energy Prediction:** Predicts energy consumption using appliance and temperature inputs.
- **Natural Language Input:** Extracts appliance and temperature values from plain-English descriptions.
- **Weekly Prediction:** Generates weekday-wise energy predictions.
- **Interactive Dashboard:** Displays energy breakdowns and weekly prediction charts.
- **Quick Presets:** Provides predefined scenarios for testing.
- **Machine Learning:** Uses a trained regression model for predictions.
- **Data Visualisation:** Includes consumption analysis, correlation heatmaps, feature importance, and model evaluation visualisations.

## Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React.js, JavaScript |
| Charts | Chart.js, react-chartjs-2 |
| Backend | Python, FastAPI |
| ML Libraries | Scikit-learn, Pandas, NumPy |
| Model Storage | Joblib |
| Visualisation | Matplotlib, Seaborn |
| Development | Jupyter Notebook, VS Code |

## Project Structure

```text
Energy-Autopsy/
├── backend/
│   ├── app.py
│   └── energy_model.pkl
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── package-lock.json
├── notebooks/
├── screenshots/
├── requirements.txt
├── .gitignore
└── README.md
```

## Installation and Execution

### 1. Clone the repository

```bash
git clone https://github.com/YOUR-USERNAME/Energy-Autopsy.git
cd Energy-Autopsy
```

### 2. Set up the Python backend

```bash
python -m venv venv
```

Activate the environment:

**Windows:**
```bash
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start FastAPI:

```bash
cd backend
uvicorn app:app --reload
```

Backend: `http://127.0.0.1:8000`

API documentation: `http://127.0.0.1:8000/docs`

### 3. Set up the React frontend

Open another terminal:

```bash
cd frontend
npm install
npm start
```

Frontend: `http://localhost:3000`

Keep both frontend and backend running while using the application.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/predict` | Predicts energy consumption from numerical inputs |
| POST | `/nlp_predict` | Extracts values from natural-language input and predicts consumption |
| POST | `/weekly_predict` | Generates weekday-wise predictions |
| GET | `/health` | Checks backend and model availability |

## Machine Learning

The project includes a trained regression model and Jupyter notebooks for data processing, model development, evaluation, and visualisation.

Model predictions are generated using appliance and environmental input features.

## Future Scope

- Integration with real-time smart meter data.
- Appliance-level monitoring using connected devices.
- Historical consumption tracking.
- Improved prediction and recommendation capabilities.

## Creator

Developed as a machine learning and full-stack development project.
