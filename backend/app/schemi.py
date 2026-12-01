from typing import Literal
from pydantic import BaseModel, ConfigDict, Field

## DTO Response - Request

class NewUser(BaseModel): #signup
    name: str = Field(min_length=3, max_length=30)
    surname: str = Field(min_length=3, max_length=30)
    email: str
    password: str = Field(min_length=8)


class User(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    interests: str
    role: str

class UserSaved(User):
    password_hash: str
