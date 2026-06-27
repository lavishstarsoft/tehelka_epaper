import { MongoClient } from 'mongodb';

const options = {};

declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

function getMongoClientPromise(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('Please add your MongoDB URI to .env.local');
  }

  if (process.env.NODE_ENV === 'development') {
    if (!global._mongoClientPromise) {
      const client = new MongoClient(uri, options);
      global._mongoClientPromise = client.connect();
    }
    return global._mongoClientPromise;
  }

  const client = new MongoClient(uri, options);
  return client.connect();
}

let cached: Promise<MongoClient> | undefined;

const clientPromise: Promise<MongoClient> = {
  then(onFulfilled, onRejected) {
    if (!cached) cached = getMongoClientPromise();
    return cached.then(onFulfilled, onRejected);
  },
  catch(onRejected) {
    if (!cached) cached = getMongoClientPromise();
    return cached.catch(onRejected);
  },
  finally(onFinally) {
    if (!cached) cached = getMongoClientPromise();
    return cached.finally(onFinally);
  },
  [Symbol.toStringTag]: 'Promise',
} as Promise<MongoClient>;

export default clientPromise;
