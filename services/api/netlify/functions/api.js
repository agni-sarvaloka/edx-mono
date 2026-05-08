import awsLambdaFastify from "@fastify/aws-lambda";
import { app } from "../../src/server.js";

const proxy = awsLambdaFastify(app);

export const handler = async (event, context) => proxy(event, context);
