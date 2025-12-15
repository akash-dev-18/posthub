from typing import List

from fastapi import APIRouter, Depends, status, File, UploadFile, Form
from sqlalchemy.ext.asyncio import AsyncSession
import shutil
import uuid
from app import database, schemas, models, security
from app.services import post_service

router = APIRouter(prefix="/posts", tags=["Posts"])

allow_modify = security.RoleChecker(["user", "admin"])


IMAGEDIR = "static/images/"


@router.post(
    "/", status_code=status.HTTP_201_CREATED, response_model=schemas.PostResponse
)
async def create_post(
    title: str = Form(...),
    content: str = Form(...),
    photo: UploadFile = File(None),
    db: AsyncSession = Depends(database.get_db),
    _: bool = Depends(allow_modify),
    current_user: models.User = Depends(security.get_current_user),
):
    image_path = None

    if photo:
        ext = photo.filename.split(".")[-1]
        filename = f"{uuid.uuid4()}.{ext}"
        save_path = f"{IMAGEDIR}{filename}"

        with open(save_path, "wb") as buffer:
            shutil.copyfileobj(photo.file, buffer)

        image_path = save_path

    post_data = schemas.PostCreate(title=title, content=content, photo=image_path)

    return await post_service.create_post(
        db=db, post=post_data, user_id=current_user.id
    )


@router.get("/", response_model=List[schemas.PostResponse])
async def get_posts(
    skip: int = 0, limit: int = 10, db: AsyncSession = Depends(database.get_db)
):
    return await post_service.get_all_posts(db, skip=skip, limit=limit)


@router.get("/me", response_model=List[schemas.PostResponse])
async def get_my_posts(
    db: AsyncSession = Depends(database.get_db),
    current_user: models.User = Depends(security.get_current_user),
):
    return await post_service.get_posts_by_user(db, user_id=current_user.id)


@router.get("/{id}", response_model=schemas.PostResponse)
async def get_post(id: str, db: AsyncSession = Depends(database.get_db)):
    post = await post_service.get_post_by_id(db, post_id=id)
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Post nahi mila bhai"
        )
    return post


@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_post(
    id: str,
    db: AsyncSession = Depends(database.get_db),
    _: bool = Depends(allow_modify),
    current_user: models.User = Depends(security.get_current_user),
):

    is_deleted = await post_service.delete_post(db, post_id=id, user_id=current_user.id)

    if not is_deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Post nahi mila ya tum iske owner nahi ho",
        )
    return


@router.put("/{id}", response_model=schemas.PostResponse)
async def update_post(
    id: str,
    post_update: schemas.Postupdate,
    db: AsyncSession = Depends(database.get_db),
    current_user: models.User = Depends(security.get_current_user),
):
    updated_post = await post_service.update_post(
        db, post_id=id, post_update=post_update, user_id=current_user.id
    )

    if not updated_post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Post nahi mila ya tum iske owner nahi ho",
        )
    return updated_post
