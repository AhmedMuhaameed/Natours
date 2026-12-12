const mongoose = require('mongoose');
const dotenv = require('dotenv');
const app = require('./app.js');

//Handle any sync error that I could forgot
process.on('uncaughtException', (err) => {
  console.log('uncaught Exception ! shutting down....');
  console.log(err.name, err.message);
});

dotenv.config({ path: './config.env' });
// Keep Mongoose 5's query filtering behaviour (and silence the Mongoose 6 notice).
mongoose.set('strictQuery', true);
const DB = process.env.DATABASE.replace('<PASSWORD>', process.env.DATABASE_PASSWORD);
// Retry the DB connection instead of letting a failed first attempt
// become an unhandled rejection that shuts the whole server down.
const connectDB = () =>
  mongoose
    .connect(DB)
    .then(() => console.log('db connection successful !'))
    .catch((err) => {
      console.log('db connection failed, retrying in 5s....');
      console.log(err.name, err.message);
      if (err.reason && err.reason.servers) {
        err.reason.servers.forEach((server, host) =>
          console.log(host, server.error ? server.error.message : server.type)
        );
      }
      setTimeout(connectDB, 5000);
    });
connectDB();
//  start Server
const port = process.env.PORT || 3000;
const server = app.listen(port, () => {
  console.log(`app running on port ${port}..`);
});

//handle any async errors that I could forgot to handle
process.on('unhandledRejection', (err) => {
  console.log('unhandled rejection! shutting down....');
  console.log(err.name, err.message);
  server.close(() => {
    process.exit(1);
  });
});
