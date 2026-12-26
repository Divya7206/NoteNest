
import os
import uuid
from datetime import datetime, timezone

from flask import (
    Flask, request, jsonify, send_from_directory
)
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from flask_bcrypt import Bcrypt
from flask_jwt_extended import (
    JWTManager,
    create_access_token,
    jwt_required,
    get_jwt_identity
)
from sqlalchemy.exc import IntegrityError
from werkzeug.utils import secure_filename

from config import Config


# -----------------------------
# INITIALIZE FLASK APPLICATION
# -----------------------------

app = Flask(__name__)
app.config.from_object(Config)

app.config["UPLOAD_FOLDER"] = os.path.join(
    app.root_path, "uploads"
)
app.config["MAX_CONTENT_LENGTH"] = 16 * 1024 * 1024

os.makedirs(app.config["UPLOAD_FOLDER"], exist_ok=True)

CORS(
    app,
    resources={
        r"/api/*": {
            "origins": [
                "http://localhost:5173",
                "http://localhost:5174"
            ],
            "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
            "allow_headers": ["Content-Type", "Authorization"]
        }
    }
)
@app.before_request
def handle_preflight():
    if request.method == "OPTIONS":
        return "", 200

db = SQLAlchemy(app)
bcrypt = Bcrypt(app)
jwt = JWTManager(app)


# -----------------------------
# USER DATABASE MODEL
# -----------------------------

class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password = db.Column(db.String(255), nullable=False)


# -----------------------------
# NOTES DATABASE MODEL
# -----------------------------

class Note(db.Model):
    __tablename__ = "notes"

    id = db.Column(db.Integer, primary_key=True)

    title = db.Column(db.String(150), nullable=False)
    subject = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text)

    filename = db.Column(db.String(255), nullable=False)

    user_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id"),
        nullable=False
    )

    created_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    user = db.relationship("User", backref="notes")
# -----------------------------
# DOWNLOAD HISTORY DATABASE MODEL
# -----------------------------

class Download(db.Model):
    __tablename__ = "downloads"

    id = db.Column(db.Integer, primary_key=True)

    user_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id"),
        nullable=False
    )

    note_id = db.Column(
        db.Integer,
        db.ForeignKey("notes.id"),
        nullable=False
    )

    downloaded_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    user = db.relationship("User")
    note = db.relationship("Note")

# -----------------------------
# HELPER: FORMAT NOTE RESPONSE
# -----------------------------

def note_to_dict(note):
    return {
        "id": note.id,
        "title": note.title,
        "subject": note.subject,
        "description": note.description,
        "filename": note.filename,
        "uploaded_by": note.user.name,
        "user_id": note.user_id,
        "created_at": note.created_at.isoformat()
    }


# -----------------------------
# HOME ROUTE
# -----------------------------

@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "Welcome to NoteNest Backend!"
    }), 200


# -----------------------------
# DATABASE TEST ROUTE
# -----------------------------

@app.route("/api/test-db", methods=["GET"])
def test_db():
    try:
        with db.engine.connect() as connection:
            connection.execute(db.text("SELECT 1"))

        return jsonify({
            "message": "MySQL Database Connected Successfully!"
        }), 200

    except Exception:
        app.logger.exception("Database connection test failed")
        return jsonify({
            "message": "Database connection failed. Please try again later."
        }), 500


# -----------------------------
# USER REGISTRATION
# -----------------------------


@app.route("/api/register", methods=["POST"])
def register():
    try:
        data = request.get_json(silent=True) or {}

        name = data.get("name", "")
        email = data.get("email", "")
        password = data.get("password", "")

        # Check input types
        if not all(isinstance(value, str) for value in [name, email, password]):
            return jsonify({
                "message": "Invalid input. Please enter text values."
            }), 400

        name = name.strip()
        email = email.strip().lower()

        # Check empty fields
        if not name or not email or not password:
            return jsonify({
                "message": "All fields are required!"
            }), 400

        # Validate name
        if len(name) > 100:
            return jsonify({
                "message": "Name must be 100 characters or fewer."
            }), 400

        # Validate email
        email_pattern = r"^[^@\s]+@[^@\s]+\.[^@\s]+$"

        if len(email) > 120 or not re.fullmatch(email_pattern, email):
            return jsonify({
                "message": "Please enter a valid email address."
            }), 400

        # Validate password
        if len(password) < 8:
            return jsonify({
                "message": "Password must contain at least 8 characters."
            }), 400

        if len(password.encode("utf-8")) > 72:
            return jsonify({
                "message": "Password is too long. Maximum is 72 bytes."
            }), 400

        # Check duplicate email
        if User.query.filter_by(email=email).first():
            return jsonify({
                "message": "Email already registered!"
            }), 409

        # Hash password
        hashed_password = bcrypt.generate_password_hash(
            password
        ).decode("utf-8")

        new_user = User(
            name=name,
            email=email,
            password=hashed_password
        )

        db.session.add(new_user)
        db.session.commit()

        return jsonify({
            "message": "Registration successful!"
        }), 201

    except IntegrityError:
        db.session.rollback()
        return jsonify({
            "message": "Email already registered!"
        }), 409

    except Exception:
        db.session.rollback()
        app.logger.exception("Registration failed")

        return jsonify({
            "message": "Registration failed. Please try again later."
        }), 500



# -----------------------------
# USER LOGIN
# -----------------------------

@app.route("/api/login", methods=["POST"])
def login():
    try:
        data = request.get_json(silent=True) or {}

        email = data.get("email", "").strip().lower()
        password = data.get("password", "")

        if not email or not password:
            return jsonify({
                "message": "Email and password are required!"
            }), 400

        user = User.query.filter_by(email=email).first()

        if not user or not bcrypt.check_password_hash(
            user.password, password
        ):
            return jsonify({
                "message": "Invalid email or password!"
            }), 401

        access_token = create_access_token(
            identity=str(user.id)
        )

        return jsonify({
            "message": "Login successful!",
            "access_token": access_token,
            "user": {
                "id": user.id,
                "name": user.name,
                "email": user.email
            }
        }), 200

    except Exception:
        db.session.rollback()
        app.logger.exception("Login failed")
        return jsonify({
            "message": "Login failed. Please try again later."
        }), 500


# -----------------------------
# PROTECTED USER PROFILE
# -----------------------------

@app.route("/api/profile", methods=["GET"])
@jwt_required()
def profile():

    user_id = get_jwt_identity()
    user = db.session.get(User, int(user_id))

    if not user:
        return jsonify({
            "message": "User not found!"
        }), 404

    return jsonify({
        "message": "Profile fetched successfully!",
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email
        }
    }), 200


# -----------------------------
# UPLOAD PDF NOTES
# -----------------------------


@app.route("/api/notes/upload", methods=["POST"])
@jwt_required()
def upload_note():

    saved_path = None

    try:
        title = request.form.get("title", "").strip()
        subject = request.form.get("subject", "").strip()
        description = request.form.get("description", "").strip()

        file = request.files.get("file")

        if not title or not subject or not file:
            return jsonify({
                "message": "Title, subject and PDF file are required!"
            }), 400

        if len(title) > 150 or len(subject) > 100:
            return jsonify({
                "message": "Title or subject is too long."
            }), 400

        if len(description) > 2000:
            return jsonify({
                "message": "Description must be 2000 characters or fewer."
            }), 400

        if not file.filename:
            return jsonify({
                "message": "Please select a file."
            }), 400

        original_name = secure_filename(file.filename)

        if not original_name:
            return jsonify({
                "message": "Invalid filename."
            }), 400

        if not original_name.lower().endswith(".pdf"):
            return jsonify({
                "message": "Only PDF files are allowed!"
            }), 400

        # Validate PDF header
        file_header = file.stream.read(5)
        file.stream.seek(0)

        if file_header != b"%PDF-":
            return jsonify({
                "message": "The selected file is not a valid PDF."
            }), 400

        # Generate unique filename
        stored_filename = f"{uuid.uuid4().hex}.pdf"

        saved_path = os.path.join(
            app.config["UPLOAD_FOLDER"],
            stored_filename
        )

        file.save(saved_path)

        user_id = int(get_jwt_identity())

        new_note = Note(
            title=title,
            subject=subject,
            description=description,
            filename=stored_filename,
            user_id=user_id
        )

        db.session.add(new_note)
        db.session.commit()

        return jsonify({
            "message": "Note uploaded successfully!",
            "note": note_to_dict(new_note)
        }), 201

    except Exception:
        db.session.rollback()
        app.logger.exception("Note upload failed")

        if saved_path and os.path.exists(saved_path):
            try:
                os.remove(saved_path)
            except OSError:
                app.logger.exception(
                    "Could not remove incomplete uploaded file"
                )

        return jsonify({
            "message": "Note upload failed. Please try again later."
        }), 500



# -----------------------------
# VIEW ALL NOTES
# -----------------------------

@app.route("/api/notes", methods=["GET"])
@jwt_required()
def get_notes():

    notes = Note.query.order_by(
        Note.created_at.desc()
    ).all()

    return jsonify({
        "message": "Notes fetched successfully!",
        "notes": [note_to_dict(note) for note in notes]
    }), 200



# -----------------------------
# EDIT MY UPLOADED NOTES
# -----------------------------

@app.route("/api/notes/<int:note_id>", methods=["PUT"])
@jwt_required()
def update_note(note_id):

    try:
        user_id = int(get_jwt_identity())

        note = db.session.get(Note, note_id)

        if not note:
            return jsonify({
                "message": "Note not found!"
            }), 404

        # Only the uploader can edit the note
        if note.user_id != user_id:
            return jsonify({
                "message": "You are not authorized to edit this note!"
            }), 403

        data = request.get_json(silent=True) or {}

        title = data.get("title", "").strip()
        subject = data.get("subject", "").strip()
        description = data.get("description", "").strip()

        if not title or not subject:
            return jsonify({
                "message": "Title and subject are required!"
            }), 400

        if len(title) > 150 or len(subject) > 100:
            return jsonify({
                "message": "Title or subject is too long."
            }), 400

        # Update note details
        note.title = title
        note.subject = subject
        note.description = description

        db.session.commit()

        return jsonify({
            "message": "Note updated successfully!",
            "note": note_to_dict(note)
        }), 200

    except Exception:
        db.session.rollback()
        app.logger.exception("Note update failed")
        return jsonify({
            "message": "Note update failed. Please try again later."
        }), 500



# -----------------------------
# DELETE MY UPLOADED NOTES
# -----------------------------

@app.route(
    "/api/notes/<int:note_id>",
    methods=["DELETE", "OPTIONS"]
)
@jwt_required()
def delete_note(note_id):

    if request.method == "OPTIONS":
        return "", 200

    try:
        user_id = int(get_jwt_identity())

        note = db.session.get(Note, note_id)

        if not note:
            return jsonify({
                "message": "Note not found!"
            }), 404

        # Only the uploader can delete the note
        if note.user_id != user_id:
            return jsonify({
                "message": "You are not authorized to delete this note!"
            }), 403

        file_path = os.path.join(
            app.config["UPLOAD_FOLDER"],
            note.filename
        )

        # Remove related download history
        Download.query.filter_by(
            note_id=note.id
        ).delete(synchronize_session=False)

        # Delete note from database
        db.session.delete(note)
        db.session.commit()

        # Delete uploaded PDF from storage
        if os.path.isfile(file_path):
            try:
                os.remove(file_path)
            except OSError:
                return jsonify({
                    "message": "Note deleted, but the PDF file could not be removed."
                }), 200

        return jsonify({
            "message": "Note deleted successfully!"
        }), 200

    except Exception:
        db.session.rollback()
        app.logger.exception("Note deletion failed")
        return jsonify({
            "message": "Note deletion failed. Please try again later."
        }), 500



# -----------------------------
# DOWNLOAD NOTES
# -----------------------------

@app.route("/api/notes/download/<int:note_id>", methods=["GET"])
@jwt_required()
def download_note(note_id):

    try:
        note = db.session.get(Note, note_id)

        if not note:
            return jsonify({
                "message": "Note not found!"
            }), 404

        file_path = os.path.join(
            app.config["UPLOAD_FOLDER"],
            note.filename
        )

        if not os.path.isfile(file_path):
            return jsonify({
                "message": "PDF file not found on server!"
            }), 404

        user_id = int(get_jwt_identity())

        # Record this download
        download_record = Download(
            user_id=user_id,
            note_id=note.id
        )

        db.session.add(download_record)
        db.session.commit()

        return send_from_directory(
            app.config["UPLOAD_FOLDER"],
            note.filename,
            as_attachment=True,
            download_name=secure_filename(note.title) + ".pdf"
        )

    except Exception:
        db.session.rollback()
        app.logger.exception("Note download failed")
        return jsonify({
            "message": "Download failed. Please try again later."
        }), 500
        # -----------------------------
# VIEW MY DOWNLOAD HISTORY
# -----------------------------

@app.route("/api/downloads", methods=["GET"])
@jwt_required()
def get_my_downloads():

    user_id = int(get_jwt_identity())

    downloads = Download.query.filter_by(
        user_id=user_id
    ).order_by(
        Download.downloaded_at.desc()
    ).all()

    return jsonify({
        "message": "Download history fetched successfully!",
        "downloads": [
            {
                "id": item.id,
                "downloaded_at": item.downloaded_at.isoformat(),
                "note": note_to_dict(item.note)
            }
            for item in downloads
        ]
    }), 200


# -----------------------------
# RUN APPLICATION
# -----------------------------


# CREATE DATABASE TABLES
with app.app_context():
    db.create_all()


# RUN APPLICATION
if __name__ == "__main__":
    print("Starting NoteNest Backend...")
    app.run(debug=False, port=5000)