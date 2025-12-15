from fastapi.security import OAuth2PasswordBearer
from typing import Optional, Annotated, List
from jose import JWTError, jwt
from fastapi import HTTPException, status, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from datetime import timedelta, datetime, timezone


from . import config, database, models, services, schemas

# Token Url wahi hona chahiye jo tera login route hai (e.g., "/auth/login")
oauth2scheme = OAuth2PasswordBearer(tokenUrl="login")


async def create_access_token(data: dict, expire_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expire_delta:
        expire = datetime.now(timezone.utc) + expire_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=15)

    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(
        to_encode, config.settings.secret_key, algorithm=config.settings.algorithm
    )
    return encoded_jwt


async def get_current_user(
    token: Annotated[str, Depends(oauth2scheme)],
    session: AsyncSession = Depends(database.get_db),
):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Bhadwa sala rndizaaz",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(
            token, config.settings.secret_key, algorithms=[config.settings.algorithm]
        )
        email: str = payload.get("sub")

        if email is None:
            raise credentials_exception
        token_data = schemas.TokenData(email=email)

    except JWTError:
        raise credentials_exception

    user = await services.user_service.get_user_by_email(
        session, email=token_data.email
    )

    if user is None:
        raise credentials_exception
    return user


class RoleChecker:
    def __init__(self, allowed_roles: List[str]):
        self.allowed_roles = allowed_roles

    def __call__(self, user: models.User = Depends(get_current_user)):
        if user.role_name not in self.allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="betichod phle role badha tab aaana idhar",
            )
