import uuid

from pydantic.v1 import BaseModel
from sqlalchemy import Column, String, DateTime, func, Boolean, ForeignKey
from sqlalchemy.orm import relationship

from app.database import Base


def generator():
    return str(uuid.uuid4())


class User(Base):
    __tablename__ = "users"
    id = Column(String, primary_key=True, default=generator)
    name = Column(String, nullable=False)
    email = Column(String, nullable=False, unique=True)
    password = Column(String, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    is_active = Column(Boolean, default=True)
    # password_hash = Column(String, nullable=False)

    posts = relationship("Post", back_populates="owner")

    is_verified = Column(Boolean, default=False)  # <--- NEW
    otp = Column(String, nullable=True)
    # Foreign Key
    role_name = Column(String, ForeignKey("roles.name"), default="user")

    role_details = relationship("Role", back_populates="users")


class Post(Base):
    __tablename__ = "posts"
    id = Column(String, primary_key=True, default=generator, index=True)
    title = Column(String, nullable=False)
    content = Column(String, nullable=False)
    photo = Column(
        String,
        nullable=True,
    )
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    user_id = Column(String, ForeignKey("users.id"))

    owner = relationship("User", back_populates="posts")


class Role(Base):
    __tablename__ = "roles"
    id = Column(String, primary_key=True, default=generator, index=True)
    name = Column(String, unique=True, nullable=False)
    description = Column(String, nullable=True)

    users = relationship("User", back_populates="role_details")
