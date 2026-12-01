import os
import psycopg
from psycopg.rows import dict_row
from flask import Flask, render_template, request, jsonify, session
from werkzeug.security import generate_password_hash, check_password_hash

app = Flask(__name__)
app.secret_key = os.environ.get("SECRET_KEY", "dev-fallback-secret-key")
DATABASE_URL = os.environ.get("DATABASE_URL")


def get_db_connection():
    return psycopg.connect(DATABASE_URL, row_factory=dict_row, prepare_threshold=None)


@app.route("/")
def index():
    return render_template("index.html", user=session.get("user_name"))


@app.route("/api/register", methods=["POST"])
def register():
    data = request.get_json()
    full_name = (data.get("full_name") or "").strip()
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    if not full_name or not email or len(password) < 6:
        return jsonify({"success": False, "message": "All fields are required (password min 6 chars)."}), 400

    pw_hash = generate_password_hash(password)
    conn = None
    try:
        conn = get_db_connection()
        with conn.cursor() as cur:
            cur.execute(
                """
                INSERT INTO users (name, email, pw)
                VALUES (%s, %s, %s)
                RETURNING id, name;
                """,
                (full_name, email, pw_hash),
            )
            new_user = cur.fetchone()
        conn.commit()
        session["user_id"] = new_user["id"]
        session["user_name"] = new_user["name"]
        return jsonify({"success": True, "message": f"Welcome, {new_user['name']}!", "user": new_user["name"]})
    except psycopg.errors.UniqueViolation:
        if conn:
            conn.rollback()
        return jsonify({"success": False, "message": "Email is already registered."}), 409
    except Exception as e:
        if conn:
            conn.rollback()
        return jsonify({"success": False, "message": f"Database error: {str(e)}"}), 500
    finally:
        if conn:
            conn.close()


@app.route("/api/login", methods=["POST"])
def login():
    data = request.get_json()
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    if not email or not password:
        return jsonify({"success": False, "message": "Email and password are required."}), 400

    conn = None
    try:
        conn = get_db_connection()
        with conn.cursor() as cur:
            cur.execute("SELECT id, name, pw FROM users WHERE email = %s;", (email,))
            user = cur.fetchone()

        if not user or not user["pw"] or not check_password_hash(user["pw"], password):
            return jsonify({"success": False, "message": "Invalid email or password."}), 401

        session["user_id"] = user["id"]
        session["user_name"] = user["name"]
        return jsonify({"success": True, "message": f"Logged in as {user['name']}", "user": user["name"]})
    except Exception as e:
        return jsonify({"success": False, "message": f"Database error: {str(e)}"}), 500
    finally:
        if conn:
            conn.close()


@app.route("/api/logout", methods=["POST"])
def logout():
    session.clear()
    return jsonify({"success": True})


if __name__ == "__main__":
    app.run(debug=True)