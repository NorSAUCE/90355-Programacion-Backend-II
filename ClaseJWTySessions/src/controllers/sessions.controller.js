import sessionsService from "../services/sessions.service.js";
import { validatePassword } from "../utils/hash.js";
import { generateJWT, generateRefreshToken, verifyRefreshToken } from "../utils/jwt.js";

export const register =
async (req, res) => {

  try {

    const result =
      await sessionsService
      .register(
        req.body
      );

    return res.status(201).json({

      status:
        "success",

      payload:
        result

    });

  } catch (error) {

    if (
      error.message ===
      "EMAIL_EXISTS"
    ) {

      return res.status(409)
      .json({

        status:
          "error",

        message:
          "El email ya está registrado"

      });

    }

    return res.status(400)
      .json({

        status:
          "error",

        message:
          error.message

      });

  }

};

export const login = async(req,res)=>{
  try{
    const tokenUser = await sessionsService.login(req.body)
    const token = generateJWT(tokenUser)
    const refreshToken = generateRefreshToken(tokenUser)
    res.cookie("currentUser",token,{
      httpOnly: true,
      maxAge: 5*60*1000,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production"
    })

    res.cookie("refreshToken",refreshToken,{
      httpOnly: true,
      maxAge: 7 * 24 *60 *60* 1000,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production"
    })

    return res.status(200).json({
      status: "success",
      message: "login correcto",
    })

  }catch(error){
    res.status(500).json({
      status: "error",
      message: error.message
    })
  }
}

export const logout = async(req, res)=>{
  res.clearCookie("currentUser")
  res.clearCookie("refreshToken")

  return res.status(200).json({
    status: "success",
    message: "logout correcto"
  })
}

export const getCurrentUser = async(req, res)=>{
  return res.status(200).json({
    status: "success",
    payload: req.user
  })
}

export const refreshToken = async(req,res)=>{
  try {
    const refreshToken = req.cookies.refreshToken

    if(!refreshToken){
      return res.status(401).json({
        status : "error",
        message: "refrash token no encontrado"
      })
    }

    const decode = verifyRefreshToken(refreshToken)

    const accesstoken  = generateJWT({
      id: decode.id
    })

     res.cookie("currentUser",accesstoken,{
      httpOnly: true,
      maxAge: 5*60*1000,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production"
    })
    return res.status(200).json({
      status: "success",
      message : "jwt renovado"
    })
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message
    })
  }
}


//sessions

export const loginSession = async(req,res)=>{

  try {
    const user = await sessionsService.login(req.body);
    req.session.user = user
    return res.status(200).json({
      status: "success",
      message: "login correcto"
    })
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message
    })
  }
}
export const logoutSession = async(req,res)=>{
try {
  req.session.destroy((err)=>{
          if(err){
            res.status(500).json({
          status: "error",
          message: "no se pudo cerrar session"
        })
      }
    })
    res.clearCookie("connect.sid")
    return res.status(200).json({
      status: "success",
      message: "logout correcto"
    })
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message
    })
  }
}
export const currentSession = async(req,res)=>{
try {
    if(!req.session.user){
      return res.status(401).json({
        status: "error",
        message: "no autenticado"
      })
    }

    return res.status(200).json({
      status: "success",
      payload: req.session.user
    })
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message
    })
  }
}
