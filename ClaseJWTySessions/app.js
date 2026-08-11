import express from 'express'
import dotenv from "dotenv";
import {connectDB} from "./src/config/database.js"
import sessionsRouter from "./src/routes/sessions.router.js"
import cookieParser from 'cookie-parser';
import session from 'express-session';
const app = express()

dotenv.config();
app.use(express.json());
app.use(cookieParser())

app.use(
  session({
    secret: "secret_sessions",
    cookie:{
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV == "production",
      maxAge: 60 * 60 * 1000
    }
  })
)
app.use(express.static("docs/demo"));
const PORT = process.env.PORT || 8080;
connectDB();

app.use("/api/sessions",sessionsRouter);

app.listen(PORT, () => {
  console.log(`🚀 Servidor escuchando en el puerto ${PORT}`);
});