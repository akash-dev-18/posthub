import random
from typing import List
from fastapi import APIRouter, HTTPException, status, Depends, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from fastapi_mail import FastMail, MessageSchema, ConnectionConfig, MessageType

from app import database, schemas, models, security, utils
from app.services import user_service

router = APIRouter(prefix="/users", tags=["Users"])

# gmail config
conf = ConnectionConfig(
    MAIL_USERNAME="your992005@gmail.com",
    MAIL_PASSWORD="vmrd jdiv ijsp zqqo ",  # your 16 digit code
    MAIL_FROM="your@gmail.com",
    MAIL_PORT=587,
    MAIL_SERVER="smtp.gmail.com",
    MAIL_STARTTLS=True,
    MAIL_SSL_TLS=False,
    USE_CREDENTIALS=True,
    VALIDATE_CERTS=True,
)


@router.get(
    "/", status_code=status.HTTP_200_OK, response_model=List[schemas.UserResponse]
)
async def get_all_users(
    skip: int = 0,
    limit: int = 10,
    session: AsyncSession = Depends(database.get_db),
    current_user: models.User = Depends(security.get_current_user),
):
    return await user_service.get_all_user(session, skip, limit)


# otp logic
@router.post("/", status_code=status.HTTP_201_CREATED)
async def create_user(
    user: schemas.UserCreate,
    background_tasks: BackgroundTasks,
    session: AsyncSession = Depends(database.get_db),
):

    existing_user = await user_service.get_user_by_email(session, user.email)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User already exists with this email",
        )

    generated_otp = str(random.randint(1000, 9999))

    hashed_pwd = utils.password_hash(user.password)

    new_user = models.User(
        name=user.name,
        email=user.email,
        password=hashed_pwd,
        role_name="user",
        is_verified=False,
        otp=generated_otp,
    )

    session.add(new_user)
    await session.commit()
    await session.refresh(new_user)

    message = MessageSchema(
        subject="Verify your Account - SecureApp",
        recipients=[user.email],
        body=f"Hello {user.name},\n\nYour Verification Code is: {generated_otp}\n\nDo not share this with anyone.",
        subtype=MessageType.plain,
    )

    fm = FastMail(conf)
    background_tasks.add_task(fm.send_message, message)

    return {"message": "OTP sent to your email. Please verify."}


@router.post("/verify")
async def verify_user(
    email: str, otp: str, session: AsyncSession = Depends(database.get_db)
):

    result = await session.execute(
        select(models.User).where(models.User.email == email)
    )
    user = result.scalars().first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if user.otp != otp:
        raise HTTPException(status_code=400, detail="Invalid OTP")

    # Verify kar do
    user.is_verified = True
    user.otp = None
    await session.commit()

    return {"message": "Account Verified Successfully! Login now."}


@router.get(
    "/{email}", status_code=status.HTTP_200_OK, response_model=schemas.UserResponse
)
async def get_user_by_email(
    email: str,
    session: AsyncSession = Depends(database.get_db),
    current_user: models.User = Depends(security.get_current_user),
):
    result = await user_service.get_user_by_email(session, email)
    if result is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )
    return result


@router.patch(
    "/{email}", response_model=schemas.UserResponse, status_code=status.HTTP_200_OK
)
async def update_user(
    email: str,
    user_update: schemas.UserUpdate,
    session: AsyncSession = Depends(database.get_db),
    current_user: models.User = Depends(security.get_current_user),
):
    if current_user.email != email and current_user.role_name != "admin":
        raise HTTPException(
            status_code=403, detail="Dusre ka profile kyu ched raha hai?"
        )

    updated_user = await user_service.update_user(session, user_update, email)

    if not updated_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User mila hi nahi update karne ke liye",
        )
    return updated_user


@router.delete("/{email}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_user(
    email: str,
    session: AsyncSession = Depends(database.get_db),
    current_user: models.User = Depends(security.get_current_user),
):
    # Security Check
    if current_user.email != email and current_user.role_name != "admin":
        raise HTTPException(
            status_code=403, detail="Teri aukat nahi hai delete karne ki"
        )

    deleted = await user_service.delete_user(session, email)

    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="User exist nahi karta"
        )
    return
