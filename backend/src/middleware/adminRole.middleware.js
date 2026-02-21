function allowRoles(allowedRoles = []) {
  return (req, res, next) => {
    if (!req.admin || !req.admin.role) {
      return res.status(401).json({ success: false, message: 'Unauthorized' })
    }

    if (!allowedRoles.includes(req.admin.role)) {
      return res.status(403).json({ success: false, message: 'Forbidden' })
    }

    return next()
  }
}

module.exports = {
  allowRoles,
}
