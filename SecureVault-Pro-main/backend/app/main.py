import datetime
from fastapi import FastAPI, Depends, HTTPException, status, File, UploadFile, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
import io
import logging

from app.database import engine, get_db, Base
from app import models, schemas, auth, crypto

# Initialize Database tables if they don't exist
Base.metadata.create_all(bind=engine)

app = FastAPI(title="SecureVault Pro API", version="1.0.0")

# Setup Logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust for production (e.g., specific Frontend domains)
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/health")
def health_check():
    return {"status": "healthy", "timestamp": datetime.datetime.utcnow()}

@app.post("/api/signup", response_model=schemas.UserOut, status_code=status.HTTP_201_CREATED)
def signup(user_data: schemas.UserCreate, db: Session = Depends(get_db)):
    # Check if username is already taken
    existing_user = db.query(models.User).filter(models.User.username == user_data.username).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already registered"
        )
    
    # Create user
    hashed_password = auth.get_password_hash(user_data.password)
    db_user = models.User(
        username=user_data.username,
        hashed_password=hashed_password
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    print("User stored in database:", db_user.username)
    print("User ID:", db_user.id)
    return db_user

@app.post("/api/login", response_model=schemas.Token)
def login(user_data: schemas.UserLogin, db: Session = Depends(get_db)):
    # Verify username
    user = db.query(models.User).filter(models.User.username == user_data.username).first()
    if not user or not auth.verify_password(user_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Create Access Token
    access_token = auth.create_access_token(data={"sub": user.username})
    return {"access_token": access_token, "token_type": "bearer"}

@app.post("/api/reset-password")
def reset_password(user_data: schemas.UserResetPassword, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.username == user_data.username).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    user.hashed_password = auth.get_password_hash(user_data.new_password)
    db.commit()
    return {"message": "Password reset successfully"}

@app.post("/api/encrypt")
def encrypt_file(
    file: UploadFile = File(...),
    password: str = Form(...),
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    try:
        # Read the file contents
        file_bytes = file.file.read()
        file_size = len(file_bytes)
        
        # Verify it is not empty
        if file_size == 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Empty file upload"
            )
            
        # Encrypt the content
        encrypted_bytes = crypto.encrypt_data(file_bytes, password)
        
        # Create successful history log
        history_record = models.History(
            user_id=current_user.id,
            filename=file.filename,
            operation="encrypt",
            file_size=file_size,
            status="success"
        )
        db.add(history_record)
        db.commit()
        
        # Stream response
        return StreamingResponse(
            io.BytesIO(encrypted_bytes),
            media_type="application/octet-stream",
            headers={
                "Content-Disposition": f'attachment; filename="{file.filename}.enc"',
                "Access-Control-Expose-Headers": "Content-Disposition"
            }
        )
        
    except Exception as e:
        logger.error(f"Encryption failed: {str(e)}")
        # Log failure in history
        history_record = models.History(
            user_id=current_user.id,
            filename=file.filename if file else "unknown",
            operation="encrypt",
            file_size=0,
            status="failed"
        )
        db.add(history_record)
        db.commit()
        
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Encryption failed: {str(e)}"
        )
    finally:
        # Close file handles to release OS temporary files
        file.file.close()

@app.post("/api/decrypt")
def decrypt_file(
    file: UploadFile = File(...),
    password: str = Form(...),
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    try:
        # Read the encrypted bytes
        encrypted_bytes = file.file.read()
        
        # Decrypt using cryptography
        decrypted_bytes = crypto.decrypt_data(encrypted_bytes, password)
        decrypted_size = len(decrypted_bytes)
        
        # Strip '.enc' extension if present
        original_filename = file.filename
        if original_filename.endswith(".enc"):
            original_filename = original_filename[:-4]
            
        # Save success history log
        history_record = models.History(
            user_id=current_user.id,
            filename=original_filename,
            operation="decrypt",
            file_size=decrypted_size,
            status="success"
        )
        db.add(history_record)
        db.commit()
        
        # Stream file back to client
        return StreamingResponse(
            io.BytesIO(decrypted_bytes),
            media_type="application/octet-stream",
            headers={
                "Content-Disposition": f'attachment; filename="{original_filename}"',
                "Access-Control-Expose-Headers": "Content-Disposition"
            }
        )
        
    except crypto.DecryptionError as de:
        logger.warning(f"Decryption failed for user {current_user.username}: {str(de)}")
        history_record = models.History(
            user_id=current_user.id,
            filename=file.filename if file else "unknown.enc",
            operation="decrypt",
            file_size=0,
            status="failed"
        )
        db.add(history_record)
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(de)
        )
    except Exception as e:
        logger.error(f"Unexpected Decryption error: {str(e)}")
        history_record = models.History(
            user_id=current_user.id,
            filename=file.filename if file else "unknown.enc",
            operation="decrypt",
            file_size=0,
            status="failed"
        )
        db.add(history_record)
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Unexpected error: {str(e)}"
        )
    finally:
        # Close file handles to release OS temporary files
        file.file.close()

@app.get("/api/history", response_model=list[schemas.HistoryOut])
def get_history(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    history_logs = db.query(models.History)\
        .filter(models.History.user_id == current_user.id)\
        .order_by(models.History.created_at.desc())\
        .all()
    return history_logs

@app.get("/api/profile", response_model=schemas.ProfileOut)
def get_profile(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    history_logs = db.query(models.History).filter(models.History.user_id == current_user.id).all()
    
    total_enc = sum(1 for h in history_logs if h.operation == "encrypt" and h.status == "success")
    total_dec = sum(1 for h in history_logs if h.operation == "decrypt" and h.status == "success")
    total_enc_size = sum(h.file_size for h in history_logs if h.operation == "encrypt" and h.status == "success")
    total_dec_size = sum(h.file_size for h in history_logs if h.operation == "decrypt" and h.status == "success")
    
    return {
        "username": current_user.username,
        "created_at": current_user.created_at,
        "total_encrypted_count": total_enc,
        "total_decrypted_count": total_dec,
        "total_encrypted_size": total_enc_size,
        "total_decrypted_size": total_dec_size
    }
