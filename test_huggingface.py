import os
from dotenv import load_dotenv
from huggingface_hub import HfApi

# Load the token
load_dotenv()

token = os.getenv("HF_TOKEN")

if not token:
    print("Token not found. Check your .env file.")
else:
    # Connect to Hugging Face
    api = HfApi(token=token)

    try:
        user = api.whoami()
        print("Hugging Face connected successfully!")
        print("Username:", user["name"])

    except Exception as e:
        print("Connection failed:", e)