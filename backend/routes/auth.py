from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

router = APIRouter()

#Fake user
FAKE_USER = {
    "username": "admin",
    "password": "123456"
}

class LoginRequest(BaseModel):
    username: str
    password: str

@router.post("/login")
def login(data: LoginRequest):
    if(data.username == FAKE_USER["username"] and data.password == FAKE_USER["password"]):
        return {
            "token": "fake-jwt-token",
            "user": FAKE_USER
        }
    raise HTTPException(status_code=401, detail="Invalid credentials")