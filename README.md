# 🌿 Leaf Disease Prediction Using Machine Learning

## 📌 Project Overview

Leaf Disease Prediction is a Machine Learning project that identifies plant diseases from leaf images. The project uses image processing techniques to extract numerical features from leaf images and applies different Machine Learning algorithms to classify plant diseases.

The main goal is to help identify plant diseases through an automated prediction system.

## 🎯 Project Objectives

- Develop a Machine Learning model for plant disease classification.
- Extract useful color and texture features from leaf images.
- Compare different Machine Learning algorithms.
- Evaluate model performance using different classification metrics.
- Build a simple website where users can upload a leaf image and get a disease prediction.

## 📂 Dataset

This project uses the **PlantVillage Dataset**, which contains images of healthy and diseased plant leaves.

Dataset Information:

- Total Images: 54,305
- Disease Classes: 38
- Crop Types: 14
- Extracted Features: 16 numerical features
- Dataset Format: CSV

The extracted dataset contains 16 input features along with `Crop_Name` and `Disease_Class`.

## 🛠️ Technologies Used

- Python
- Anaconda
- Jupyter Notebook
- OpenCV
- NumPy
- Pandas
- Matplotlib
- Seaborn
- Scikit-learn
- Imbalanced-learn (SMOTE)
- HTML
- CSS
- JavaScript
- Node.js
- Express.js
- Gradio

## ⚙️ Feature Extraction

The project extracts 16 numerical features from leaf images.

These features include:

- RGB color features
- HSV color features
- Grayscale statistical features
- Texture features
- Green-to-Red ratio

These features are used as input for training the Machine Learning models.

## 🤖 Machine Learning Models

The following algorithms were implemented and compared:

1. Decision Tree
2. Random Forest
3. K-Nearest Neighbors (KNN)
4. Logistic Regression
5. Gaussian Naive Bayes
6. Dummy Classifier (Baseline)

SMOTE was also applied to address class imbalance in the training data.

## 📊 Final Model Results

The SMOTE-based Random Forest model achieved the following results:

| Evaluation Metric | Score |
|---|---:|
| Accuracy | 81.68% |
| Macro Precision | 75.68% |
| Macro Recall | 77.25% |
| Macro F1-Score | 76.33% |
| ROC-AUC | 98.94% |
| PR-AUC | 81.72% |

The Random Forest model was selected as the final model based on its overall performance.

## 🌐 Web Application

A web application is included in this project to provide a simple interface for disease prediction.

Main features:

- Upload a plant leaf image.
- Preview the uploaded image.
- Predict the disease class.
- Display prediction confidence.
- Show the top prediction probabilities.

The application uses a Node.js backend and a Python prediction API.

## 📁 Project Structure

```text
Ml-Project-Disease-Prediction/
│
├── backend/
│   └── server.js
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── ml/
│   ├── prediction_api.py
│   └── requirements.txt
│
├── Dataset Link/
│   └── Link.txt
│
├── ML Project.ipynb
├── ML_Project_Organized.ipynb
│
├── leaf_disease_features_consistent.csv
├── final_model_comparison.csv
├── final_evaluation_results.csv
├── feature_importance.csv
│
└── README.md
```

*Note: The trained model files and original image dataset are not included in the repository.*

## 🚀 How to Run the Project

### 1. Clone the Repository

```bash
git clone https://github.com/awaisali562637-maker/Ml-Project-Disease-Prediction.git
```

### 2. Open the Project Folder

```bash
cd Ml-Project-Disease-Prediction
```

### 3. Install Python Requirements

```bash
pip install -r ml/requirements.txt
```

### 4. Install Node.js Dependencies

```bash
cd backend
npm install
```

### 5. Run the Application

Start the Python prediction API and Node.js backend using their respective run commands.

*The prediction application requires the trained model, scaler, and label encoder files to be generated and saved before predictions can work.*

## 📈 Project Limitations

- The model uses extracted numerical features instead of a deep learning CNN.
- Similar color and texture patterns can cause confusion between some disease classes.
- Performance on real-world images may differ from PlantVillage test results.
- Some disease classes are more difficult to classify than others.

## 🔮 Future Improvements

- Improve prediction performance on real-world leaf images.
- Explore deep learning approaches such as CNN.
- Improve classification of visually similar diseases.
- Add more plant species and disease categories.
- Improve the website interface and user experience.

## 👨‍💻 Project Information

**Project Title:** Leaf Disease Prediction Using Machine Learning

**Developer:** Awais Ali

**Degree:** BS Computer Science

**University:** The University of Lahore

**Project Type:** Machine Learning Semester Project

## 📜 License

This project is developed for educational and academic purposes.
