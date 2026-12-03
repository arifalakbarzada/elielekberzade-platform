const roleMiddleware = (...allowedRoles) => {
    return (req, res, next) => {

        if (!req.user) {
            return res.status(401).json({
                message: "İstifadəçi autentifikasiya olunmayıb."
            });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                message: "Bu əməliyyat üçün icazəniz yoxdur."
            });
        }

        next();
    };
};

export default roleMiddleware;