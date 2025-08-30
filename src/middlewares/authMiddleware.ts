
import jwt from 'jsonwebtoken'

export default (req, res, next) => {
  const auth = req.headers.authorization
  if (!auth?.startsWith('Bearer ')) return res.status(401).json({ error: 'Missing token' })
  try {
    const token = auth.slice(7)
    const data = jwt.verify(token, process.env.JWT_SECRET) as any
    req.user = data
    next()
  } catch {
    return res.status(401).json({ error: 'Invalid token' })
  }
}
