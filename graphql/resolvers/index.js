const bcrypt = require("bcrypt");
const Event = require("../../models/event");
const User = require("../../models/user");
const Booking = require("../../models/booking");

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

// get all bookings
const booking = async () => {
  try {
    const bookings = await Booking.find();

    return bookings.map((booking) => {
      return {
        ...booking._doc,
        _id: booking.id,
        createdAt: new Date(booking._doc.createdAt).toISOString(),
        updatedAt: new Date(booking._doc.updatedAt).toISOString(),
      };
    });
  } catch (err) {
    throw err;
  }
};
// single Evenet
const singleEvent = async (eventId) => {
  const event = await Event.findById(eventId);

  return {
    ...event._doc,
    _id: event.id,
    date: new Date(event._doc.date).toISOString(),
    Creator: user.bind(this, event._doc.Creator),
  };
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

  bookings: async () => {
  try {
    const bookings = await Booking.find();

    return bookings.map((booking) => {
      return {
        ...booking._doc,
        _id: booking.id,
        event: singleEvent.bind(this, booking._doc.event),
        user: user.bind(this, booking._doc.user),
        createdAt: new Date(booking._doc.createdAt).toISOString(),
        updatedAt: new Date(booking._doc.updatedAt).toISOString(),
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
  bookEvent: async (args) => {
    try {
      const fetchedEvent = await Event.findById(args.eventId);

      if (!fetchedEvent) {
        throw new Error("Event not found");
      }

      const booking = new Booking({
        user: "6a1108bd9f03879cfb759c7a",
        event: fetchedEvent._id,
      });

      const result = await booking.save();
      return {
        ...result._doc,
        _id: result.id,
        event: singleEvent.bind(this, booking._doc.event),
        user: user.bind(this, booking._doc.user),
        createdAt: new Date(result._doc.createdAt).toISOString(),
        updatedAt: new Date(result._doc.updatedAt).toISOString(),
      };
    } catch (err) {
      throw err;
    }
  },
  cancelBooking: async (args) => {
    try {
      const booking = await Booking.findById(args.bookingId).populate('event');
      const event = {
        ...booking.event._doc,
        _id: booking.event.id,
        creator: user.bind(this, booking.event._doc.creator)
      };
      await Booking.deleteOne({_id: args.bookingId});
      return event;
    } catch (err) {
      throw err;
    }
  }
};
