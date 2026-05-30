const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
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
  },
  login: async ({email, password}) => {
    const user = await User.findOne({ email: email});
    if (!user) {
        throw new Error(" User does not exists");
    }

    const isEqual = await bcrypt.compare(password, user.password);
    if (!isEqual) {
        throw new Error('Password is incorrect!');
    }
    const token = await jwt.sign({ userId: user.id, email: user.email}, 'somesupersecretkey',{
       expiresIn: '1h'
    });
    return { userId: user.id, token: token, tokenExpiration: 1 };
  }
};
