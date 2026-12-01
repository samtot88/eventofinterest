from typing import Literal
from pydantic import BaseModel, ConfigDict, Field


class NewUser(BaseModel): #signup
    name: str = Field(min_length=1)
    surname: str = Field(min_length=1)
    email: str
    password_hash: str


class User(NewUser):
    model_config = ConfigDict(from_attributes=True)
    id: int
    interests: str
    role: str
