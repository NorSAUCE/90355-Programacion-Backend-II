import express from 'express'
import dotenv from "dotenv";
import {connectDB} from "./src/config/database.js"
import sessionsRouter from "./src/routes/sessions.router.js"
const app = express()

dotenv.config();
app.use(express.json());
const PORT = process.env.PORT || 8080;
connectDB();

app.use("/api/sessions",sessionsRouter);

app.listen(PORT, () => {
  console.log(`🚀 Servidor escuchando en el puerto ${PORT}`);
});