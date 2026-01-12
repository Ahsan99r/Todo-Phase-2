from fastapi import Depends, HTTPException, status, Request
from sqlmodel import Session, select
from database import get_session
from models import SessionModel
import datetime
import urllib.parse

def get_current_user(
    request: Request,
    session: Session = Depends(get_session)
) -> str:
    try:
        # Debug Logging to File
        with open("debug_auth.log", "a") as f:
            f.write(f"\n--- Request at {datetime.datetime.utcnow()} ---\n")
            f.write(f"Cookies Received: {list(request.cookies.keys())}\n")
            
        credentials_exception = HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials",
        )
        
        # 2. Strategy: Try EVERY cookie value as a potential token
        found_session = None
        
        for name, value in request.cookies.items():
            # Handle URL encoding
            decoded_value = urllib.parse.unquote(value)
            
            candidates = [value, decoded_value]
            
            # Handle signed cookies (format: token.signature OR s:token.signature)
            # Try splitting by "." regardless of prefix
            if "." in value:
                parts = value.split(".")
                if len(parts) > 1:
                     candidates.append(parts[0])
            
            # Also handle if it had s: prefix specifically (removes s: then splits)
            if value.startswith("s:"):
                val_no_prefix = value[2:]
                candidates.append(val_no_prefix)
                if "." in val_no_prefix:
                     candidates.append(val_no_prefix.split(".")[0])
            
            with open("debug_auth.log", "a") as f:
                 f.write(f"Checking cookie '{name}' with candidates: {candidates}\n")

            for candidate in candidates:
                # We don't want to query DB for short/empty strings
                if len(candidate) < 10: 
                    continue
                    
                db_session = session.exec(select(SessionModel).where(SessionModel.token == candidate)).first()
                if db_session:
                    with open("debug_auth.log", "a") as f:
                        f.write(f"MATCH FOUND! Cookie '{name}' matched session {db_session.id}\n")
                    found_session = db_session
                    break
            
            if found_session:
                break
                
        if not found_session:
            with open("debug_auth.log", "a") as f:
                f.write("No matching session found in any cookie.\n")
            raise credentials_exception

        # 3. Check expiry
        now = datetime.datetime.utcnow()
        expiry = found_session.expires_at
        
        # Make expiry naive if it is aware, assuming it is UTC
        if expiry.tzinfo is not None:
            expiry = expiry.replace(tzinfo=None)
            
        if expiry < now:
            print("DEBUG: Session expired")
            raise credentials_exception
            
        return found_session.user_id
        
    except HTTPException:
        raise
    except Exception as e:
        import traceback
        traceback.print_exc()
        print(f"CRITICAL ERROR in get_current_user: {e}")
        raise HTTPException(status_code=500, detail=str(e))

    # Check expiry
    if db_session.expires_at < datetime.datetime.utcnow():
        print("Session expired")
        raise credentials_exception
        
    return db_session.user_id