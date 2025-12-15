from fastapi import FastAPI
from contextlib import asynccontextmanager
from sqlalchemy.future import select
from fastapi.staticfiles import StaticFiles
import os
from app.routers import auth, post_router, user_router, role
from app import database, models, utils
from fastapi.middleware.cors import CORSMiddleware


@asynccontextmanager
async def lifespan(app: FastAPI):
    print("🚀 Server Starting...")
    async with database.engine.begin() as conn:
        await conn.run_sync(database.Base.metadata.create_all)

    async with database.AsyncSessionLocal() as db:
        try:
            # 1. ROLES BANAO
            result = await db.execute(
                select(models.Role).where(models.Role.name == "admin")
            )
            if not result.scalar_one_or_none():
                print("Creating Roles...")
                db.add(models.Role(name="admin", description="Super Admin"))
                db.add(models.Role(name="user", description="Normal User"))
                await db.commit()

            admin_email = "admin@gmail.com"
            user_check = await db.execute(
                select(models.User).where(models.User.email == admin_email)
            )

            if not user_check.scalar_one_or_none():
                print(f"Creating Super Admin ({admin_email})...")

                hashed_pwd = utils.password_hash("Admin@123")

                new_admin = models.User(
                    name="Super Admin",
                    email=admin_email,
                    password=hashed_pwd,
                    role_name="admin",
                    is_active=True,
                )
                db.add(new_admin)
                await db.commit()
                print("Super Admin Created! Login now.")
            else:
                print("Admin pehle se hai.")

        except Exception as e:
            print(f"Error in Startup: {e}")

    yield


app = FastAPI(lifespan=lifespan)


origins = [
    "http://localhost:5173",
    "http://localhost:3000",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


os.makedirs("static/images", exist_ok=True)

# mounting taki images browser pe dikhe
app.mount("/static", StaticFiles(directory="static"), name="static")

app.include_router(auth.router)
app.include_router(post_router.router)
app.include_router(user_router.router)
app.include_router(role.router)
