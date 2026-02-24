from fastapi import FastAPI, HTTPException, Depends, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime, timedelta
import hashlib
import secrets
import os

app = FastAPI(title="eAsociație API", version="1.0.0")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory storage (mock database)
users_db = {}
tokens_db = {}
associations_db = {}
user_associations_db = {}

# Models
class UserRegister(BaseModel):
    email: EmailStr
    password: str
    firstName: str
    lastName: str
    phone: str
    gdprConsent: bool = False

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class TokenData(BaseModel):
    user_id: str
    email: str

def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()

def verify_password(password: str, hashed: str) -> bool:
    return hash_password(password) == hashed

def create_token(user_id: str) -> str:
    token = secrets.token_urlsafe(32)
    tokens_db[token] = user_id
    return token

def get_current_user(authorization: Optional[str] = Header(None)):
    if not authorization:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    token = authorization.replace("Bearer ", "")
    user_id = tokens_db.get(token)
    
    if not user_id or user_id not in users_db:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    return users_db[user_id]

# Seed initial data
def seed_data():
    # Create admin user
    admin_id = "admin-001"
    users_db[admin_id] = {
        "id": admin_id,
        "email": "admin@easociatie.ro",
        "password": hash_password("admin123"),
        "firstName": "Admin",
        "lastName": "Asociație",
        "phone": "+40721000001",
        "role": "association_admin",
        "status": "active",
        "emailVerified": True,
        "avatar": None,
        "preferredLanguage": "ro",
    }
    
    # Create owner user
    owner_id = "owner-001"
    users_db[owner_id] = {
        "id": owner_id,
        "email": "proprietar@exemplu.ro",
        "password": hash_password("password123"),
        "firstName": "Ion",
        "lastName": "Popescu",
        "phone": "+40721000002",
        "role": "owner",
        "status": "active",
        "emailVerified": True,
        "avatar": None,
        "preferredLanguage": "ro",
    }
    
    # Create association
    assoc_id = "assoc-001"
    associations_db[assoc_id] = {
        "id": assoc_id,
        "name": "Asociația Bloc 15, Str. Primăverii",
        "type": "owners_association",
        "address": "Str. Primăverii nr. 15",
        "city": "București",
        "county": "București",
        "totalApartments": 48,
        "totalResidents": 156,
    }
    
    # Link users to association
    user_associations_db[admin_id] = [{
        "associationId": assoc_id,
        "name": "Asociația Bloc 15, Str. Primăverii",
        "role": "admin",
        "isPrimary": True,
        "managementCompanyId": None,
        "managementCompanyName": None,
    }]
    
    user_associations_db[owner_id] = [{
        "associationId": assoc_id,
        "name": "Asociația Bloc 15, Str. Primăverii",
        "role": "owner",
        "isPrimary": True,
        "managementCompanyId": None,
        "managementCompanyName": None,
    }]

seed_data()

# Routes
@app.get("/health")
def health_check():
    return {
        "success": True,
        "message": "Server is running",
        "timestamp": datetime.now().isoformat(),
        "version": "1.0.0",
    }

@app.get("/api/health")
def api_health_check():
    return {
        "success": True,
        "message": "API is running",
        "timestamp": datetime.now().isoformat(),
    }

@app.post("/api/v1/auth/register")
def register(data: UserRegister):
    # Check if user exists
    for user in users_db.values():
        if user["email"] == data.email:
            raise HTTPException(status_code=400, detail="Acest email este deja înregistrat")
    
    if not data.gdprConsent:
        raise HTTPException(status_code=400, detail="Trebuie să acceptați termenii și condițiile GDPR")
    
    # Create user
    user_id = f"user-{secrets.token_hex(4)}"
    users_db[user_id] = {
        "id": user_id,
        "email": data.email,
        "password": hash_password(data.password),
        "firstName": data.firstName,
        "lastName": data.lastName,
        "phone": data.phone,
        "role": "owner",
        "status": "pending",
        "emailVerified": False,
        "avatar": None,
        "preferredLanguage": "ro",
    }
    
    return {
        "success": True,
        "message": "Cont creat cu succes. Vă rugăm să verificați emailul pentru a activa contul.",
        "data": {
            "user": {
                "id": user_id,
                "email": data.email,
                "firstName": data.firstName,
                "lastName": data.lastName,
                "role": "owner",
                "emailVerified": False,
            }
        }
    }

@app.post("/api/v1/auth/login")
def login(data: UserLogin):
    # Find user by email
    user = None
    for u in users_db.values():
        if u["email"] == data.email:
            user = u
            break
    
    if not user:
        raise HTTPException(status_code=401, detail="Email sau parolă incorectă")
    
    if not verify_password(data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Email sau parolă incorectă")
    
    if user["status"] != "active":
        raise HTTPException(status_code=401, detail="Contul nu este activ")
    
    # Create token
    token = create_token(user["id"])
    
    # Get associations
    associations = user_associations_db.get(user["id"], [])
    
    return {
        "success": True,
        "message": "Autentificare reușită",
        "data": {
            "user": {
                "id": user["id"],
                "email": user["email"],
                "firstName": user["firstName"],
                "lastName": user["lastName"],
                "phone": user["phone"],
                "role": user["role"],
                "avatar": user["avatar"],
                "preferredLanguage": user["preferredLanguage"],
            },
            "associations": associations,
            "token": token,
        }
    }

@app.get("/api/v1/auth/me")
def get_me(user: dict = Depends(get_current_user)):
    associations = user_associations_db.get(user["id"], [])
    
    return {
        "success": True,
        "data": {
            "user": {
                "id": user["id"],
                "email": user["email"],
                "firstName": user["firstName"],
                "lastName": user["lastName"],
                "phone": user["phone"],
                "role": user["role"],
                "avatar": user["avatar"],
                "preferredLanguage": user["preferredLanguage"],
                "emailVerified": user["emailVerified"],
                "mfaEnabled": False,
            },
            "associations": associations,
        }
    }

@app.post("/api/v1/auth/logout")
def logout(user: dict = Depends(get_current_user)):
    return {
        "success": True,
        "message": "Deconectare reușită",
    }

# Mock endpoints for other features
@app.get("/api/v1/associations/{association_id}/apartments")
def get_apartments(association_id: str, user: dict = Depends(get_current_user)):
    # Return mock data
    apartments = []
    for i in range(48):
        apartments.append({
            "id": f"apt-{i+1}",
            "apartmentNumber": str(i + 1),
            "staircase": "A" if i < 24 else "B",
            "floor": (i % 24) // 4,
            "surfaceArea": 45 + (i % 60),
            "numberOfOccupants": 1 + (i % 4),
            "isActive": True,
        })
    
    return {
        "success": True,
        "data": apartments,
        "pagination": {
            "total": len(apartments),
            "page": 1,
            "limit": 50,
        }
    }

@app.get("/api/v1/payments/{association_id}")
def get_payments(association_id: str, user: dict = Depends(get_current_user)):
    return {
        "success": True,
        "data": [],
        "pagination": {
            "total": 0,
            "page": 1,
            "limit": 20,
            "totalPages": 0,
        }
    }

@app.get("/api/v1/announcements/{association_id}")
def get_announcements(association_id: str, user: dict = Depends(get_current_user)):
    return {
        "success": True,
        "data": [],
    }

@app.get("/api/v1/maintenance/{association_id}")
def get_maintenance(association_id: str, user: dict = Depends(get_current_user)):
    return {
        "success": True,
        "data": [],
    }

@app.get("/api/v1/expense-lists/{association_id}")
def get_expense_lists(association_id: str, user: dict = Depends(get_current_user)):
    return {
        "success": True,
        "data": [],
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
