from sqlmodel import Session, select
from database import engine
from models import User, SessionModel

def inspect_data():
    with Session(engine) as session:
        print("--- Users ---")
        users = session.exec(select(User)).all()
        for user in users:
            print(f"ID: {user.id}, Email: {user.email}, Name: {user.name}")
        
        print("\n--- Sessions ---")
        sessions = session.exec(select(SessionModel)).all()
        for s in sessions:
            print(f"ID: {s.id}, User ID: {s.user_id}, Expires: {s.expires_at}")

if __name__ == "__main__":
    inspect_data()

