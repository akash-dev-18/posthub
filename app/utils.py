from passlib.context import CryptContext


password_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def password_hash(password):
    return password_context.hash(password)


def verify(password, hashed_password):
    return password_context.verify(password, hashed_password)
