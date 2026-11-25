const bcrypt = require("bcryptjs");

const password = "zahra!514";

bcrypt.hash(password, 12).then((hash) => {
  console.log("\nYour password hash is:\n");
  console.log(hash);
}).catch(console.error);