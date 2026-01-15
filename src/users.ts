import { User, hashPassword } from "./auth";

const users: User[] = [];

export function createUser(username: string, password: string, roles: string[] = []) {
  const user: User = {
    id: (users.length + 1).toString(),
    username,
    passwordHash: hashPassword(password),
    roles
  };
  users.push(user);
  return user;
}

export function findUserByUsername(username: string) {
  return users.find(u => u.username === username);
}

export function assignRole(username: string, role: string) {
  const user = findUserByUsername(username);
  if (user && !user.roles.includes(role)) {
    user.roles.push(role);
  }
  return user;
}

export function listUsers() {
  return users.map(u => ({ id: u.id, username: u.username, roles: u.roles }));
}
