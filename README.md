To install dependencies:
```sh
npm install
```

To run:
```sh
npm run dev
```

Open http://localhost:3000

Available routes:
- `GET /users`  return all users
- `GET /users/:id`  return user by id
- `POST /signup`  create a new user
- `POST /signin`  authenticate existing user

Example JSON bodies:

Signup:
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "123456"
}
```

Signin:
```json
{
  "email": "john@example.com",
  "password": "123456"
}
```
