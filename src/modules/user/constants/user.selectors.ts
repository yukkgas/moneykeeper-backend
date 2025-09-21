export const userSelect = {
  id: true,
  username: true,
  email: true,
};

export const userWithPasswordHashSelect = {
  ...userSelect,
  passwordHash: true,
};
