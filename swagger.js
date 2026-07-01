const swaggerAutogen = require("swagger-autogen")();

const doc = {
  info: {
    title: "ExpenseMate API",
    description: "ExpenseMate Backend APIs",
  },
  host: "localhost:8000",
  schemes: ["http"],
  securityDefinitions: {
    BearerAuth: {
      type: "apiKey",
      in: "header",
      name: "Authorization",
      description: "Enter: Bearer <JWT Token>",
    },
  },
};

const outputFile = "./swagger-output.json";

const endpointsFiles = [
  "./src/app.js",
];

swaggerAutogen(outputFile, endpointsFiles, doc).then(() => {
  require("./src/server");
});