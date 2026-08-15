export class UserDTO {

  constructor(user) {
    this.id = user._id;
    this.email = user.email;
    this.role = user.role;
  }

}
/*{
  "id": "665f2a...",
  "email": "ana@mail.com",
  "role": "user"
}*/


/*{
  "_id": "665f2a...",
  "first_name": "Ana",
  "last_name": "Gomez",
  "email": "ana@mail.com",
  "password": "$2b$10$...",
  "role": "user"
}*/