import os
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Setup test environment variables before importing main app
os.environ["DATABASE_URL"] = os.getenv("TEST_DATABASE_URL", "postgresql://postgres:postgres@localhost:5432/securevault_test")
os.environ["SECRET_KEY"] = "test_securevault_pro_jwt_secret_key_mock_98765"
os.environ["ALGORITHM"] = "HS256"

from app.main import app, get_db
from app.database import Base
from app import crypto

# Create a test database engine
test_engine = create_engine(os.environ["DATABASE_URL"], pool_pre_ping=True)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)

@pytest.fixture(scope="module", autouse=True)
def setup_database():
    """Initializes and tears down the test database tables."""
    Base.metadata.create_all(bind=test_engine)
    yield
    Base.metadata.drop_all(bind=test_engine)

@pytest.fixture
def client():
    """Returns a test client with dependency overrides for database session injection."""
    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()
    
    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()

def test_crypto_logic():
    """Verifies low-level PBKDF2 salt derivation, encryption, and decryption blocks."""
    secret_data = b"top_secret_cryptographic_payload_content_123"
    password = "correct_vault_password"
    
    # 1. Encrypt data
    encrypted = crypto.encrypt_data(secret_data, password)
    assert len(encrypted) > 16  # Must contain 16 bytes of salt + ciphertext
    
    # 2. Decrypt with correct password
    decrypted = crypto.decrypt_data(encrypted, password)
    assert decrypted == secret_data
    
    # 3. Decrypt with incorrect password raises DecryptionError
    with pytest.raises(crypto.DecryptionError):
        crypto.decrypt_data(encrypted, "wrong_vault_password")

def test_signup_and_login(client):
    """Tests the user registration, duplicate username rejection, and login auth flow."""
    signup_data = {
        "username": "agent007",
        "password": "strongpassword123!",
        "confirm_password": "strongpassword123!"
    }
    
    # 1. Test success signup
    response = client.post("/api/signup", json=signup_data)
    assert response.status_code == 201
    assert response.json()["username"] == "agent007"
    
    # 2. Test duplicate username restriction
    response_dup = client.post("/api/signup", json=signup_data)
    assert response_dup.status_code == 400
    assert "Username already registered" in response_dup.json()["detail"]
    
    # 3. Test successful authorization (Login)
    login_data = {
        "username": "agent007",
        "password": "strongpassword123!"
    }
    response_login = client.post("/api/login", json=login_data)
    assert response_login.status_code == 200
    assert "access_token" in response_login.json()
    assert response_login.json()["token_type"] == "bearer"

def test_reset_password(client):
    """Tests that password resets update hashed credentials and reject outdated logins."""
    # 1. Reset password
    reset_data = {
        "username": "agent007",
        "new_password": "newstrongpassword456!"
    }
    response = client.post("/api/reset-password", json=reset_data)
    assert response.status_code == 200
    assert response.json()["message"] == "Password reset successfully"
    
    # 2. Test old password login fails
    response_old = client.post("/api/login", json={"username": "agent007", "password": "strongpassword123!"})
    assert response_old.status_code == 401
    
    # 3. Test new password login succeeds
    response_new = client.post("/api/login", json={"username": "agent007", "password": "newstrongpassword456!"})
    assert response_new.status_code == 200
    assert "access_token" in response_new.json()

def test_authenticated_encryption_decryption(client):
    """Tests file uploads, encryption/decryption APIs, history logs, and profile statistics."""
    # 1. Login to obtain JWT
    response_login = client.post("/api/login", json={"username": "agent007", "password": "newstrongpassword456!"})
    token = response_login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    
    # 2. Execute File Encryption API
    file_content = b"highly_classified_document_bytes"
    files = {"file": ("intel.txt", file_content, "text/plain")}
    data = {"password": "cipherpassword123"}
    
    response_enc = client.post("/api/encrypt", headers=headers, files=files, data=data)
    assert response_enc.status_code == 200
    encrypted_bytes = response_enc.content
    
    # 3. Execute File Decryption API with correct password
    enc_files = {"file": ("intel.txt.enc", encrypted_bytes, "application/octet-stream")}
    dec_data = {"password": "cipherpassword123"}
    response_dec = client.post("/api/decrypt", headers=headers, files=enc_files, data=dec_data)
    assert response_dec.status_code == 200
    assert response_dec.content == file_content
    
    # 4. Execute File Decryption API with incorrect password (should fail 400)
    enc_files_fail = {"file": ("intel.txt.enc", encrypted_bytes, "application/octet-stream")}
    dec_data_fail = {"password": "wrongpassword"}
    response_dec_fail = client.post("/api/decrypt", headers=headers, files=enc_files_fail, data=dec_data_fail)
    assert response_dec_fail.status_code == 400
    assert "Incorrect password" in response_dec_fail.json()["detail"]
    
    # 5. Fetch user transaction logs
    response_hist = client.get("/api/history", headers=headers)
    assert response_hist.status_code == 200
    logs = response_hist.json()
    assert len(logs) >= 3  # encrypt success, decrypt success, decrypt failed
    
    # 6. Fetch user profile stats
    response_prof = client.get("/api/profile", headers=headers)
    assert response_prof.status_code == 200
    profile = response_prof.json()
    assert profile["username"] == "agent007"
    assert profile["total_encrypted_count"] == 1
    assert profile["total_decrypted_count"] == 1
    assert profile["total_encrypted_size"] == len(file_content)
    assert profile["total_decrypted_size"] == len(file_content)
