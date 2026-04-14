export const isDuplicateEntryError = (error) => (
  error?.name === 'SequelizeUniqueConstraintError'
  || error?.parent?.code === 'ER_DUP_ENTRY'
  || error?.original?.code === 'ER_DUP_ENTRY'
  || error?.parent?.errno === 1062
  || error?.original?.errno === 1062
);
