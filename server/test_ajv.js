const Ajv = require("ajv");
const ajv = new Ajv(); // Options can be passed here if needed

// 1. Define your schema
const schema = {
  type: "object",
  required: ["name", "email"],
  properties: {
    name: {
      type: "string",
      description: "The full name of the user."
    },
    email: {
      type: "string",
      description: "The email address of the user."
    },
    age: {
      type: "integer",
      description: "The age of the user."
    }
  },
  additionalProperties: true // Optional: disallows properties not listed in the schema
};

// 2. Compile the schema
const validate = ajv.compile(schema);

// 3. Test an object against the schema
const userObject = {
  name: "Jane Doe",
  email: "jane.doe@example.com",
  age: "undefined"
};

const valid = validate(userObject);
validate(userObject);
if (valid) {
  console.log("Validation passed! 🎉");
} else {
  console.log("Validation failed:", validate.errors);
}