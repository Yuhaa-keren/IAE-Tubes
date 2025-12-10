// task-service/index.js
const express = require('express');
const { ApolloServer, gql } = require('apollo-server-express');
const { createServer } = require('http');
const { makeExecutableSchema } = require('@graphql-tools/schema');
const { SubscriptionServer } = require('subscriptions-transport-ws');
const { execute, subscribe } = require('graphql');
const { PubSub } = require('graphql-subscriptions');

const pubsub = new PubSub();
const TASK_ADDED = 'TASK_ADDED';

// In-memory DB
let tasks = [
    { id: "1", title: "Belajar Microservice", status: "Done" }
];

const typeDefs = gql`
  type Task {
    id: ID!
    title: String!
    status: String!
  }
  type Query {
    getTasks: [Task]
  }
  type Mutation {
    addTask(title: String!): Task
  }
  type Subscription {
    taskAdded: Task
  }
`;

const resolvers = {
  Query: {
    getTasks: () => tasks,
  },
  Mutation: {
    addTask: (_, { title }) => {
      const newTask = { id: String(tasks.length + 1), title, status: "Pending" };
      tasks.push(newTask);
      // Publish event untuk real-time
      pubsub.publish(TASK_ADDED, { taskAdded: newTask });
      return newTask;
    },
  },
  Subscription: {
    taskAdded: {
      subscribe: () => pubsub.asyncIterator([TASK_ADDED]),
    },
  },
};

const schema = makeExecutableSchema({ typeDefs, resolvers });

(async () => {
  const app = express();
  const httpServer = createServer(app);

  const server = new ApolloServer({
    schema,
    plugins: [{
      async serverWillStart() {
        return {
          async drainServer() {
            subscriptionServer.close();
          }
        };
      }
    }],
  });

  await server.start();
  server.applyMiddleware({ app, path: '/' });

  const subscriptionServer = SubscriptionServer.create(
    { schema, execute, subscribe },
    { server: httpServer, path: server.graphqlPath }
  );

  httpServer.listen(3002, () => {
    console.log(`Task Service running at http://localhost:3002${server.graphqlPath}`);
    console.log(`Subscriptions ready at ws://localhost:3002${server.graphqlPath}`);
  });
})();