const { Pool } = require('pg');

const pool = new Pool({
  user: '<USER>',
  host: 'pg-2vlt9k.vpc-pub-cdb-kr.ntruss.com',
  database: 'attendance_db',
  password: '<PASSWROD>',
  port: 5432,
});

// 예제: 데이터베이스 연결 테스트
pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('데이터베이스 연결 오류:', err);
  } else {
    console.log('데이터베이스 연결 성공:', res.rows[0]);
  }
  pool.end(); // 테스트가 끝나면 연결 종료
});

module.exports = pool;
