function isAuthenticated(req, res, next) {
    if (req.session.user) {
        return next();
    }
    res.status(401).send({ message: 'Неавторизовано' });
}

function isAdmin(req, res, next) {
    if (req.session.user && req.session.user.role === 'Admin') {
        return next();
    }
    res.status(403).send({ message: 'Доступ заборонено (Admin)' });
}

function isInstructor(req, res, next) {
    if (req.session.user && req.session.user.role === 'Instructor') {
        return next();
    }
    res.status(403).send({ message: 'Доступ заборонено (Instructor)' });
}

function isClient(req, res, next) {
    if (req.session.user && req.session.user.role === 'Client') {
        return next();
    }
    res.status(403).send({ message: 'Доступ заборонено (Client)' });
}

module.exports = {
    isAuthenticated,
    isAdmin,
    isInstructor,
    isClient
};
