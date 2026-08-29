import Event from "../models/event.model.js"

export const authorizeEventOwnerOrAdmin = async(req, res, next) =>{
    try{

    const { eventId } = req.params
    const event = await Event.findById(eventId)

    if(!event){
        return res.status(404).json({ status: "error", message: "no se encontro el evento"})
    }

    const role = req.user.role
    const isAdmin = role === "admin" 
    const isOwner = event.organizer.toString() === req.user.id

    if(!isAdmin && !isOwner){
        return res.status(403).json({
            status: "error",
            message: "No tenés permisos para realizar esta acción"
        })
    }

    req.event = event;
    next()
 }catch(e){
    return res.status(500).json({ status: "error", message: "internal server error"})
 }

}