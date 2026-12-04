from flask import Flask
import mysql.connector
from dotenv import load_dotenv
import os

load_dotenv(override=True) 

app = Flask(__name__)

def get_db_connection():
    return mysql.connector.connect(
        host=os.getenv("DB_HOST", "127.0.0.1"),
        port=int(os.getenv("DB_PORT", "3306")),
        user=os.getenv("DB_USER"),
        password=os.getenv("DB_PASSWORD"),
        database=os.getenv("DB_NAME")
    )
@app.route("/")
def home():
    try:
        db = get_db_connection()
        db.close()
        return "Flask + MySQL Connected Successfully!"

    except mysql.connector.Error as error:
        return f"Database Connection Failed: {error}", 500

if __name__ == "__main__":
    app.run(debug=True) 
    