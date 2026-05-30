const bcrypt = require("bcrypt");
const User = require("../../models/user");

module.exports = {
  createUser: async (arg) => {
    try {
      const user = await User.findOne({
        email: arg.userInput.email,
      });

      if (user) {
        throw new Error("User exists already");
      }

      const hashedPassword = await bcrypt.hash(arg.userInput.password, 12);

      const newUser = new User({
        email: arg.userInput.email,
        password: hashedPassword,
        date: new Date(arg.userInput.date),
      });

      const result = await newUser.save();

      return {
        ...result._doc,
        _id: result._id,
      };
    } catch (err) {
      throw err;
    }
  }
};
