import { QueryTypes } from 'sequelize';
import { sequelize } from '../database/sequelize.js';
import { AppError } from '../errors/AppError.js';
import { isDuplicateEntryError } from '../utils/databaseError.js';
import { comparePassword, hashPassword } from '../utils/password.js';
import { signToken } from '../utils/jwt.js';
import { getInsertId } from '../utils/queryResult.js';

export const signup = async ({ firstname, lastname, username, password }) => {
  return sequelize.transaction(async (transaction) => {
    const existingUsers = await sequelize.query(
      `
        SELECT user_id
        FROM \`user\`
        WHERE username = :username
        LIMIT 1
      `,
      {
        replacements: {username},
        type: QueryTypes.SELECT,
        transaction
      }
    );

    if (existingUsers.length > 0) {
      throw new AppError(409, 'Username already exists');
    }

    const hashedPassword = await hashPassword(password);

    let result;

    try {
      [result] = await sequelize.query(
        `
          INSERT INTO \`user\` (
            firstname,
            lastname,
            username,
            password
          ) VALUES (
            :firstname,
            :lastname,
            :username,
            :password
          )
        `,
        {
          replacements: {
            firstname,
            lastname,
            username,
            password: hashedPassword
          },
          transaction
        }
      );
    } catch (error) {
      if (isDuplicateEntryError(error)) {
        throw new AppError(409, 'Username already exists');
      }

      throw error;
    }

    const userId = getInsertId(result);

    const createdUsers = await sequelize.query(
      `
        SELECT user_id, firstname, lastname, username, date_added
        FROM \`user\`
        WHERE user_id = :userId
        LIMIT 1
      `,
      {
        replacements: { userId },
        type: QueryTypes.SELECT,
        transaction
      }
    );

    const createdUser = createdUsers[0];
    const token = signToken({
      user_id: createdUser.user_id,
      username: createdUser.username
    });

    return {
      token,
      user: {
        user_id: createdUser.user_id,
        firstname: createdUser.firstname,
        lastname: createdUser.lastname,
        username: createdUser.username,
        date_added: createdUser.date_added
      }
    };
  });
};

export const login = async ({ username, password }) => {
  const users = await sequelize.query(
    `
      SELECT user_id, firstname, lastname, username, password, date_added
      FROM \`user\`
      WHERE username = :username
      LIMIT 1
    `,
    {
      replacements: { username },
      type: QueryTypes.SELECT
    }
  );

  if (users.length === 0) {
    throw new AppError(401, 'Invalid username or password');
  }

  const user = users[0];
  const isPasswordValid = await comparePassword(password, user.password);

  if (!isPasswordValid) {
    throw new AppError(401, 'Invalid username or password');
  }

  const token = signToken({
    user_id: user.user_id,
    username: user.username
  });

  return {
    token,
    user: {
      user_id: user.user_id,
      firstname: user.firstname,
      lastname: user.lastname,
      username: user.username,
      date_added: user.date_added
    }
  };
};
