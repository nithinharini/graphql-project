const express = require('express');
const bodyParser = require('body-parser');
const { graphqlHTTP } = require('express-graphql');
const { buildSchema } = require('graphql');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const Event = require('./models/event');
const User = require('./models/user');

const app = express();

app.use(bodyParser.json());
// initional stage one commit
app.use(
    '/graphql',
    graphqlHTTP({
        schema: buildSchema(`
            type Event {
              _id: ID!
              title: String!
              description: String!
              price: Float!
              date: String!
            }

            type User {
             _id: ID!
             email: String!
             password: String!
            }
              
            input EventInput {
              title: String!
              description: String!
              price: Float!
              date: String!
            }

            input UserInput {
              email: String!
              password: String!
              date: String
            }

            type RootQuery {
              events: [Event!]!
              user: [User!]!
            }

            type RootMutation {
              createEvent(eventInput: EventInput) : Event
              createUser(userInput: UserInput) : User
            }

            schema {
              query: RootQuery
              mutation: RootMutation
            }
        `),
        rootValue: {
            events: () => {
               return Event.find()
                .then(events => {
                    return events.map(event => {
                        return {...event._doc, _id: event.id };
                    });
                })
                .catch(err => {
                    throw err;
                })
            },
            users: () => {
                return User.find()
                .then(users => {
                    return users.map(user => {
                        return {...user._doc, _id: user.id };
                    });
                })
                .catch(err => {
                    throw err;
                })
            },
            createEvent: arg => {
             const event = new Event({
                title: arg.eventInput.title,
                description: arg.eventInput.description,
                price: +arg.eventInput.price,
                date: new Date(arg.eventInput.date),
                Creator: '6a1108bd9f03879cfb759c7a'
             });
             let createdEvent;
             return event.save().then(result => {
                createdEvent = {...result._doc, _id: result._id.toString() };
                return User.findById('6a1108bd9f03879cfb759c7a')
              }).then(user => {
                if (!user) {
                  throw new Error('User not found');
                }
                user.createdEvents.push(event);
                return user.save();
              })
              .then(result => {
                return createdEvent;
              })
              .catch(err => {
                console.log(err);
                throw err;
              });
            },
            createUser: arg => {
             return User.findOne({email: arg.userInput.email }).then(user => {
              if (user) {
                throw new Error("User exists already");
              }
              return bcrypt.hash(arg.userInput.password, 12);
             })
             .then(hashedPassword => {
                  const user = new User({
                  email: arg.userInput.email,
                  password: hashedPassword,
                  date: new Date(arg.userInput.date)
              });
              return user.save();
            })
             .then( result => {
                return {...result._doc, _id: result._id}
              }).catch(err => {
                throw err;
              });
            }
        },
        graphiql: true
    })
);

mongoose.connect(`mongodb+srv://${process.env.MONGO_USER}:${process.env.MONGO_PASSWORD}@cluster0.vssvc.mongodb.net/${process.env.MONGO_DB}?retryWrites=true&w=majority&appName=Cluster0`).then(() => {app.listen(3000);}).catch(err => {
    console.log(err);
});