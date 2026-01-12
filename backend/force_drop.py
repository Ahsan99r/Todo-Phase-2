from database import engine, create_db_and_tables
from sqlmodel import SQLModel, text, Session
# Import models to register them with SQLModel.metadata
from models import User, SessionModel, Account, Verification, Task

def force_reset():
    with Session(engine) as session:
        print("Force dropping tables with raw SQL...")
        # Order matters for constraints, or use CASCADE
        tables = ["tasks", "verification", "account", "session", "user"]
        for table in tables:
            try:
                # We use quotes just in case, though usually not strictly needed if simple names
                print(f"Dropping {table}...")
                session.exec(text(f'DROP TABLE IF EXISTS "{table}" CASCADE;'))
                session.commit()
                print(f"Dropped {table}.")
            except Exception as e:
                print(f"Error dropping {table}: {e}")
                session.rollback()

    print("Creating tables...")
    # Because we imported models above, SQLModel.metadata now contains them
    create_db_and_tables()
    print("Tables created successfully.")

if __name__ == "__main__":
    force_reset()