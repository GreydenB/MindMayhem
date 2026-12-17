async function database(path) {
  const { PGlite } = await import('@electric-sql/pglite');
  const pg = new PGlite(path);
  const sql = async (parts, ...args) => {
    const query = parts.reduce((v, p, i) => v + (i ? '$' + i : '') + p, '');
    return (await pg.query(query, args)).rows;
  };
  return { sql, pg };
}
module.exports = { database };
