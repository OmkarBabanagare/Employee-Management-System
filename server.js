const express = require("express");
const mysql = require("mysql2");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const bodyParser = require("body-parser");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(bodyParser.json());

// MySQL Connection
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "W7301@jqir",    // your MySQL password
  database: "ems"
});

db.connect(err => {
  if (err) throw err;
  console.log("MySQL Connected");
});

// REGISTER API
app.post("/register", async (req, res) => {
  const { username, password } = req.body;

  const hash = await bcrypt.hash(password, 10);

  db.query(
    "INSERT INTO users (username, password) VALUES (?, ?)",
    [username, hash],
    (err) => {
      if (err) return res.json({ status: "error", message: "User already exists" });

      res.json({ status: "ok", message: "Registration successful" });
    }
  );
});

// LOGIN API
app.post("/login", (req, res) => {
  const { username, password } = req.body;

  db.query(
    "SELECT * FROM users WHERE username = ?",
    [username],
    async (err, result) => {
      if (err) return res.json({ status: "error" });

      if (result.length === 0) {
        return res.json({ status: "error", message: "Invalid username" });
      }

      const user = result[0];
      const match = await bcrypt.compare(password, user.password);

      if (!match) {
        return res.json({ status: "error", message: "Wrong password" });
      }

      const token = jwt.sign({ id: user.id }, "secretkey123");

      res.json({ status: "ok", token });
    }
  );
});

// Protected route example
app.get("/verify", (req, res) => {
  const token = req.headers.token;

  try {
    jwt.verify(token, "secretkey123");
    res.json({ status: "ok" });
  } catch (e) {
    res.json({ status: "error" });
  }
});

app.listen(5000, () => console.log("Server running on port 5000"));
