from database import engine, create_db_and_tables
from sqlmodel import SQLModel, text, Session

def reset():
    print("Dropping all tables...")
    try:
        SQLModel.metadata.drop_all(engine)
        print("Tables dropped.")
    except Exception as e:
        print(f"Error dropping tables: {e}")
    
    print("Creating tables...")
    try:
        create_db_and_tables()
        print("Tables created successfully.")
    except Exception as e:
        print(f"Error creating tables: {e}")
        
    with Session(engine) as session:
        result = session.exec(text("SELECT 1")).first()
        print(f"Database connection verified: {result}")

if __name__ == "__main__":
    reset()
