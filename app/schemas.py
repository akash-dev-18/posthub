import re
from typing import Annotated, Optional, List
from datetime import datetime
from pydantic import BaseModel, Field, EmailStr, ConfigDict, field_validator


class UserBase(BaseModel):
    name: Annotated[str, Field(min_length=1)]
    email: EmailStr
    role_name: str = "user"


class UserCreate(UserBase):
    password: str

    @field_validator("password")
    def validate_password_strength(cls, v):
        # Regex:
        # (?=.*[A-Z]) -> Kam se kam 1 Capital
        # (?=.*\d)    -> Kam se kam 1 Number
        # (?=.*[@$!%*?&]) -> Kam se kam 1 Special Char
        # .{8,}       -> Min 8 characters
        pattern = r"^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$"

        if not re.match(pattern, v):
            raise ValueError(
                "Password weak hai! (1 Capital, 1 Number, 1 Special Char aur 8 letters chahiye)"
            )
        return v


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    password: Optional[str] = None


class UserResponse(UserBase):
    id: str  # UUID String
    is_active: bool
    created_at: datetime
    role_name: str
    model_config = ConfigDict(from_attributes=True)


class UserOut(BaseModel):
    id: str
    name: str
    email: EmailStr

    model_config = ConfigDict(from_attributes=True)


class RoleResponse(BaseModel):
    id: str  # UUID String
    name: str
    description: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


class PostBase(BaseModel):
    title: Annotated[str, Field(max_length=50)]
    content: str
    photo: Optional[str] = None


class PostCreate(PostBase):
    pass


class Postupdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    photo: Optional[str] = None


class PostResponse(PostBase):
    id: str
    created_at: datetime
    user_id: str

    # Ye field frontend ko User ka Naam aur Email bhejegii
    owner: UserOut

    model_config = ConfigDict(from_attributes=True)


class Token(BaseModel):
    access_token: str
    token_type: str


class TokenData(BaseModel):
    email: Optional[str] = None
