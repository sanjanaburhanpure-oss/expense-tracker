export const notFound = (req, res) => res.status(404).json({ message: 'Route not found' });

export function errorHandler(err, req, res, next) {
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map((e) => e.message).join(', ');
    return res.status(400).json({ message });
  }
  if (err.name === 'CastError') return res.status(400).json({ message: `Invalid ${err.path}` });
  if (err.status === 400) return res.status(400).json({ message: 'Invalid JSON body' });
  if (err.code === 11000) return res.status(409).json({ message: 'Username is already taken' });
  console.error(err);
  res.status(500).json({ message: 'Something went wrong on the server' });
}
