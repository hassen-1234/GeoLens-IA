from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from google import genai
from PIL import Image
import io
import os
from dotenv import load_dotenv

# Charger les variables d'environnement
load_dotenv()

app = FastAPI()

# Configuration CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configuration du client Gemini
api_key = os.getenv("GEMINI_API_KEY")
if not api_key:
    print("GEMINI API KEY non trouvée.")

client = genai.Client(api_key=api_key)

@app.post("/analyser-roche")
async def analyze_rock(file: UploadFile = File(...)):
    """
    Reçoit une image de roche et utilise Gemini pour l'analyser.
    """
    try:
        # Lire le fichier image
        contents = await file.read()
        image = Image.open(io.BytesIO(contents))

        # Prompt pour Gemini
        prompt = """
        Rôle: Tu es un expert géologue.
        Contexte: tu as reçu une image de roche.
        Tâche: Analyse cette image de roche et donne-moi une description détaillée de la roche.
        Contraintes: Réponds en français,donne uniquement les détails.
        """

        # Appel de Gemini
        response = client.models.generate_content(
            model='gemini-2.5-flash',
            contents=[prompt, image]
        )
        
        return {
            "filename": file.filename,
            "analysis": response.text
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))