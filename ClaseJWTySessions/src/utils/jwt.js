import jwt from "jsonwebtoken"

let secret = process.env.JWT || "secret"
let refreshTokenSecret = process.env.JWT_REFRESH_SECRET || "secret2"
export const generateJWT = (user) =>{
    return jwt.sign(user, secret,{
        expiresIn: process.env.JWT_EXPIRES_IN || "1m"
    })
}

export const generateRefreshToken= (user) =>{
    return jwt.sign({
        id: user.id
    }, refreshTokenSecret, {
        expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "7d"
    })
}

export const verifyJWT= (token)=>{
    return jwt.verify(token, secret)
}

export const verifyRefreshToken= (token)=>{
    return jwt.verify(token, refreshTokenSecret)
}