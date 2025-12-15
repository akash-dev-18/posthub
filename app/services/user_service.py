from sqlalchemy.ext.asyncio import AsyncSession
from app import schemas, models, utils
from sqlalchemy.future import select


async def get_all_user(session: AsyncSession, skip: int = 0, limit: int = 10):
    query = select(models.User).offset(skip).limit(limit)
    results = await session.execute(query)
    return results.scalars().all()


async def get_user_by_email(session: AsyncSession, email: str):

    result = await session.execute(
        select(models.User).where(models.User.email == email)
    )
    return result.scalar_one_or_none()


async def create_user(session: AsyncSession, user: schemas.UserCreate):

    hashed_pwd = utils.password_hash(user.password)

    db_user = models.User(
        name=user.name,
        email=user.email,
        password=hashed_pwd,
        role_name="user",
    )

    session.add(db_user)
    await session.commit()
    await session.refresh(db_user)
    return db_user


async def update_user(session: AsyncSession, user: schemas.UserUpdate, email: str):
    old_user = await get_user_by_email(session, email)
    if old_user is None:
        return False

    update_data = user.model_dump(exclude_unset=True)

    if "password" in update_data:
        hashed_pwd = utils.password_hash(update_data["password"])
        update_data["password"] = hashed_pwd

    for key, value in update_data.items():
        setattr(old_user, key, value)

    await session.commit()
    await session.refresh(old_user)
    return old_user


async def delete_user(session: AsyncSession, email: str):
    user_to_delete = await get_user_by_email(session, email)
    if user_to_delete:
        await session.delete(user_to_delete)
        await session.commit()
        return user_to_delete
    return False
