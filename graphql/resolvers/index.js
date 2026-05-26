const bcrypt = require("bcrypt");
const Event = require("../../models/event");
const User = require("../../models/user");

// get all events
const events = async (eventIds) => {
  try {
    const events = await Event.find({
      _id: { $in: eventIds },
    });

    return events.map((event) => {
      return {
        ...event._doc,
        _id: event.id,
        date: new Date(event._doc.date).toISOString(),
        Creator: user.bind(this, event._doc.Creator),
      };
    });
  } catch (err) {
    throw err;
  }
};

// get user data
const user = async (userId) => {
  try {
    const user = await User.findById(userId);

    return {
      ...user._doc,
      _id: user.id,
      createdEvents: events.bind(this, user._doc.createdEvents),
    };
  } catch (err) {
    throw err;
  }
};

module.exports = {
  events: async () => {
    try {
      const events = await Event.find();

      return events.map((event) => {
        return {
          ...event._doc,
          _id: event.id,
          date: new Date(event._doc.date).toISOString(),
          Creator: user.bind(this, event._doc.Creator),
        };
      });
    } catch (err) {
      throw err;
    }
  },

  users: async () => {
    try {
      const users = await User.find();

      return users.map((user) => {
        return {
          ...user._doc,
          _id: user.id,
        };
      });
    } catch (err) {
      throw err;
    }
  },

  createEvent: async (arg) => {
    try {
      const event = new Event({
        title: arg.eventInput.title,
        description: arg.eventInput.description,
        price: +arg.eventInput.price,
        date: new Date(arg.eventInput.date),
        Creator: "6a1108bd9f03879cfb759c7a",
      });

      const result = await event.save();

      const createdEvent = {
        ...result._doc,
        _id: result._id.toString(),
        date: new Date(result._doc.date).toISOString(),
        Creator: user.bind(this, result._doc.Creator),
      };

      const user = await User.findById("6a1108bd9f03879cfb759c7a");

      if (!user) {
        throw new Error("User not found");
      }

      user.createdEvents.push(event._id);

      await user.save();

      return createdEvent;
    } catch (err) {
      throw err;
    }
  },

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
};
