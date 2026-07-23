import base64
import os
from cryptography.fernet import Fernet, InvalidToken
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.backends import default_backend

class DecryptionError(Exception):
    """Custom exception raised when file decryption fails."""
    pass

def derive_key(password: str, salt: bytes) -> bytes:
    """
    Derives a 32-byte URL-safe base64 key from password and salt using PBKDF2-HMAC-SHA256.
    """
    kdf = PBKDF2HMAC(
        algorithm=hashes.SHA256(),
        length=32,
        salt=salt,
        iterations=100000,
        backend=default_backend()
    )
    derived = kdf.derive(password.encode())
    return base64.urlsafe_b64encode(derived)

def encrypt_data(data: bytes, password: str) -> bytes:
    """
    Encrypts raw bytes using Fernet with key derivation.
    Returns: 16 bytes salt + Fernet ciphertext.
    """
    salt = os.urandom(16)
    key = derive_key(password, salt)
    f = Fernet(key)
    ciphertext = f.encrypt(data)
    return salt + ciphertext

def decrypt_data(encrypted_data: bytes, password: str) -> bytes:
    """
    Decrypts bytes using the extracted salt and password.
    Returns: decrypted raw bytes.
    Raises: DecryptionError if the password is incorrect or file is corrupted.
    """
    if len(encrypted_data) < 16:
        raise DecryptionError("Invalid file size or corrupted file.")
    
    salt = encrypted_data[:16]
    ciphertext = encrypted_data[16:]
    key = derive_key(password, salt)
    f = Fernet(key)
    
    try:
        return f.decrypt(ciphertext)
    except InvalidToken:
        raise DecryptionError("Incorrect password or corrupted file.")
