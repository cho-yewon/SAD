const pool = require('./db'); // db.js 파일이 있는 위치에 맞게 경로를 수정

// 데이터 조회 예제
const getUsers = async () => {
  try {
    const res = await pool.query('SELECT * FROM users'); // users 테이블 예시
    console.log(res.rows);
  } catch (err) {
    console.error('쿼리 오류:', err);
  }
};

// 함수 호출
getUsers();
