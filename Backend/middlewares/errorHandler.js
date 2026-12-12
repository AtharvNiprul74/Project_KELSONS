// Central error handler: logs the real error, sends a safe message to the browser
export default function errorHandler(err, req, res, next) {
  console.error(err)
  res.status(500).json({ message: 'Server error' })
}
