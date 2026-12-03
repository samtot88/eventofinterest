import os

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Session

load_dotenv()

# DATABASE_URL = os.environ.get("DATABASE_URL", "postgresql+psycopg://neondb_owner:npg_u9oCtx8KmYbL@ep-small-smoke-bh9jber1-pooler.c-10.eu-central-1.aws.neon.tech/eventofinterest?sslmode=require&channel_binding=require")
DATABASE_URL = os.environ["DATABASE_URL"]
# postgresql   il database
# +psycopg     il driver: la libreria di ieri, che parla davvero con PostgreSQL
# :///         nessun computer scritto: questo computer, come ieri
# eventofinterest        il nome del database
#
# echo=True: nel terminale del server vedete il SQL che SQLAlchemy scrive per voi.

engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,
)

class Base(DeclarativeBase):
    pass


def get_db():
    with Session(engine) as db:
        yield db