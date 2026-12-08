// Runs the built app on http://localhost:3000. Works the same on Windows, macOS and Linux.
process.env.PORT ||= '3000';
process.env.ORIGIN ||= `http://localhost:${process.env.PORT}`;
await import('./build/index.js');
