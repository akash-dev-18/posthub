from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app import database, schemas, models, security
from typing import List

router = APIRouter(prefix="/roles", tags=["Admin Operations"])

# Guard: Sirf 'admin' allow hai
allow_admin = security.RoleChecker(["admin"])


@router.post("/", status_code=201)
async def create_role(
    role_name: str,
    description: str,
    db: AsyncSession = Depends(database.get_db),
    _: bool = Depends(allow_admin),
    current_user: models.User = Depends(security.get_current_user),
):
    new_role = models.Role(name=role_name, description=description)
    db.add(new_role)
    await db.commit()
    return {"message": f"Role '{role_name}' created successfully!"}


@router.put("/promote")
async def change_user_role(
    user_email: str,
    new_role: str,
    db: AsyncSession = Depends(database.get_db),
    _: bool = Depends(allow_admin),
    current_user: models.User = Depends(security.get_current_user),
):

    return {"message": f"User {user_email} is now {new_role}"}


@router.get("/", response_model=List[schemas.RoleResponse])
async def get_all_roles(
    db: AsyncSession = Depends(database.get_db),
    _: bool = Depends(allow_admin),
    current_user: models.User = Depends(security.get_current_user),
):

    result = await db.execute(select(models.Role))
    roles = result.scalars().all()
    return roles
