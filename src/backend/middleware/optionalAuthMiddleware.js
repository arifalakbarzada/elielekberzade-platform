import authMiddleware from "./authMiddleWare.js";


const optionalAuthMiddleware = (req, res, next) => {
    if (req.headers.authorization === undefined) {
        return next();
    }

    return authMiddleware(req, res, next);
};


export default optionalAuthMiddleware;