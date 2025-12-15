from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.ext.asyncio import AsyncSession
from app import database, schemas, models, utils, security, services

router = APIRouter(tags=["Authentication"])


@router.post("/login", response_model=schemas.Token)
async def login(
    user_credentials: OAuth2PasswordRequestForm = Depends(),
    db: AsyncSession = Depends(database.get_db),
):

    user = await services.user_service.get_user_by_email(
        db, email=user_credentials.username
    )

    if not user:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Invalid Credentials"
        )

    if not utils.verify(user_credentials.password, user.password):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Invalid Credentials"
        )

    if not user.is_verified:
        raise HTTPException(
            status_code=403,
            detail="Account verified nahi hai! Pehle Email check kar aur OTP verify kar.",
        )
    access_token = await security.create_access_token(data={"sub": user.email})
    return {"access_token": access_token, "token_type": "bearer"}
