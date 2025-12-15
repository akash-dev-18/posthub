from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import joinedload
from app import models, schemas


async def get_all_posts(db: AsyncSession, skip: int = 0, limit: int = 10):
    query = (
        select(models.Post)
        .options(joinedload(models.Post.owner))
        .offset(skip)
        .limit(limit)
    )
    result = await db.execute(query)
    return result.scalars().all()


async def get_post_by_id(db: AsyncSession, post_id: str):
    query = (
        select(models.Post)
        .options(joinedload(models.Post.owner))
        .where(models.Post.id == post_id)
    )
    result = await db.execute(query)
    return result.scalars().first()


async def get_posts_by_user(db: AsyncSession, user_id: str):
    query = (
        select(models.Post)
        .options(joinedload(models.Post.owner))
        .where(models.Post.user_id == user_id)
    )
    result = await db.execute(query)
    return result.scalars().all()


# 4. CREATE POST
async def create_post(db: AsyncSession, post: schemas.PostCreate, user_id: str):

    new_post = models.Post(**post.model_dump(), user_id=user_id)

    db.add(new_post)
    await db.commit()
    await db.refresh(new_post)

    query = (
        select(models.Post)
        .options(joinedload(models.Post.owner))
        .where(models.Post.id == new_post.id)
    )
    result = await db.execute(query)
    return result.scalars().first()


async def delete_post(db: AsyncSession, post_id: str, user_id: str):
    query = select(models.Post).where(
        models.Post.id == post_id, models.Post.user_id == user_id
    )
    result = await db.execute(query)
    post = result.scalar_one_or_none()

    if post:
        await db.delete(post)
        await db.commit()
        return True
    return False


async def update_post(
    db: AsyncSession, post_id: str, post_update: schemas.Postupdate, user_id: str
):
    # Check ownership
    query = select(models.Post).where(
        models.Post.id == post_id, models.Post.user_id == user_id
    )
    result = await db.execute(query)
    post = result.scalar_one_or_none()

    if not post:
        return None

    update_data = post_update.model_dump(exclude_unset=True)

    for key, value in update_data.items():
        setattr(post, key, value)

    await db.commit()

    final_query = (
        select(models.Post)
        .options(joinedload(models.Post.owner))
        .where(models.Post.id == post_id)
    )
    final_result = await db.execute(final_query)
    return final_result.scalars().first()
