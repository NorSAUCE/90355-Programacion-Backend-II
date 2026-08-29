import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";

import passport from "./config/passport.config.js";

import sessionsRouter
  from "./routes/sessions.router.js";

import eventsRouter
  from "./routes/events.router.js";

import { errorHandler } from "./middleware/errorHandler.js";



const app = express();

const PORT =
  process.env.PORT || 3000;


// ======================================================
// MIDDLEWARES
// ======================================================

app.use(
  express.json()
);

app.use(
  cookieParser()
);


// ======================================================
// PASSPORT
// ======================================================

app.use(
  passport.initialize()
);


// ======================================================
// ROUTES
// ======================================================

app.use(
  "/api/sessions",
  sessionsRouter
);

app.use(
  "/api/events",
  eventsRouter
);


// ======================================================
// HEALTH CHECK
// ======================================================

app.get(
  "/",
  (req, res) => {

    res.json({
      status: "success",
      message:
        "API funcionando"
    });

  }
);


// ======================================================
// 404 PARA RUTAS NO ENCONTRADAS
// ======================================================

app.use(
  (req, res) => {
    res.status(404).json({
      status: "error",
      message: "Ruta no encontrada"
    });
  }
);


// ======================================================
// MANEJO DE ERRORES (siempre al final)
// ======================================================

app.use(errorHandler);


// ======================================================
// DATABASE + SERVER
// ======================================================

mongoose
  .connect(
    process.env.MONGO_URL
  )

  .then(() => {

    console.log(
      "MongoDB conectado"
    );


    app.listen(
      PORT,
      () => {

        console.log(
          `Servidor escuchando en puerto ${PORT}`
        );

      }
    );

  })

  .catch((error) => {

    console.error(
      "Error conectando a MongoDB:",
      error
    );

  });