const authReslover = require("./auth");
const eventsReslover = require("./events");
const bookReslover = require("./booking");

const rootReslover = {
  ...authReslover,
  ...eventsReslover,
  ...bookReslover
};

module.exports = rootReslover;