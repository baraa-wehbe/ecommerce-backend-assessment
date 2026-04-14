export const getInsertId = (queryResult) => {
  if (typeof queryResult === 'number' && Number.isInteger(queryResult)) {
    return queryResult;
  }

  if (
    queryResult &&
    typeof queryResult === 'object' &&
    typeof queryResult.insertId === 'number'
  ) {
    return queryResult.insertId;
  }

  throw new Error('Could not determine inserted row id from database result');
};
