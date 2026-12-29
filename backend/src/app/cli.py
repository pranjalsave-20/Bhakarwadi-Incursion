"""Creates the first reviewer. Reviewers cannot sign up on their own.

Run from the backend folder: .venv/Scripts/python -m app.cli   (with PYTHONPATH=src)
"""
from app.config import settings
from app.services import accounts

if __name__ == "__main__":
    print("Open this link to create a reviewer account. It works once and ends in 7 days.")
    print(f"{settings.frontend_origin}/join/{accounts.create_invite({'role': 'admin', 'org_id': None})}")
