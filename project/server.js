// Node.js + Express Backend Code for User Search API
const express = require('express');
const cors = require('cors');
const path = require('path');
const { Pool } = require('pg');
const app = express();
const port = process.env.PORT || 3000; // Heroku에서 포트 설정

// CORS 설정 추가
app.use(cors());

// 정적 파일 제공 설정 (현재 프로젝트의 모든 파일 제공)
app.use(express.static(path.join(__dirname), {
  setHeaders: (res, path) => {
      res.setHeader('Cache-Control', 'no-store');
  }
}));

// PostgreSQL 설정 (네이버 클라우드 플랫폼 데이터베이스 서버 사용)
const pool = new Pool({
  user: 'yewon',
  host: 'pg-2vlt9k.vpc-pub-cdb-kr.ntruss.com',
  database: 'attendance_db',
  password: 'q91209878*',
  port: 5432,
});

process.on('uncaughtException', (err) => {
  console.error('There was an uncaught error', err);
  // 서버를 종료하지 않음
});



// JSON 파서 미들웨어 추가
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// 이름으로 사용자 검색 API
app.get('/api/users', async (req, res) => {
  const { name } = req.query;

  try {
    const query = `
      SELECT id, username, role, email
      FROM myschema.users
      WHERE username ILIKE $1
    `;

    const result = await pool.query(query, [name]);
    res.json(result.rows);
  } catch (error) {
    console.error('Error querying database:', error);
    res.status(500).send('Internal Server Error');
  }
});


app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});

// 사용자 정보 수정 API
app.put('/api/users/:id', async (req, res) => {
  const userId = req.params.id;
  const { username, role, email } = req.body;

  try {
    // 데이터베이스 업데이트 쿼리 실행
    const query = `
      UPDATE myschema.users
      SET username = $1, role = $2, email = $3
      WHERE id = $4
    `;
    await pool.query(query, [username, role, email, userId]);
    res.send('사용자 정보가 성공적으로 수정되었습니다.');
  } catch (error) {
    // 오류가 발생했을 때 서버가 종료되지 않도록 예외 처리
    console.error('Error updating user:', error);
    res.status(500).send('Internal Server Error');
  }
});


// 사용자 삭제 API
app.delete('/api/users/:id', async (req, res) => {
  const userId = req.params.id;

  try {
    const query = `DELETE FROM myschema.users WHERE id = $1`;
    await pool.query(query, [userId]);
    res.send('사용자가 성공적으로 삭제되었습니다.');
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).send('Internal Server Error');
  }
});

// 사용자 회원가입 API
app.post('/api/register', async (req, res) => {
  const { username, phone_num, email, password, role } = req.body;

  try {
    // 예시: 데이터를 삽입하는 SQL 쿼리
    const query = `
      INSERT INTO myschema.users (username, phone_num, email, password, role)
      VALUES ($1, $2, $3, $4, $5)
    `;
    await pool.query(query, [username, phone_num, email, password, role]);

    res.json({ message: '회원가입이 성공적으로 완료되었습니다.' });
  } catch (error) {
    console.error('회원가입 중 오류 발생:', error);
    res.status(500).json({ message: '회원가입 중 문제가 발생했습니다.' });
  }
});

// 이메일 중복 체크 API
app.get('/api/duplicateCheckButton', async (req, res) => {
  const { email } = req.query;

  try {
      console.log("Checking email:", email); // 요청받은 이메일 로그
      const query = `SELECT COUNT(*) FROM myschema.users WHERE LOWER(email) = LOWER($1)`;
      const result = await pool.query(query, [email]);

      console.log("Query result:", result.rows); // 쿼리 결과 로그

      const isDuplicate = parseInt(result.rows[0].count) > 0;

      if (isDuplicate) {
          res.json({ isDuplicate: true, message: '이미 사용 중인 이메일입니다.' });
      } else {
          res.json({ isDuplicate: false, message: '사용 가능한 이메일입니다.' });
      }
  } catch (error) {
      console.error('이메일 중복 체크 오류:', error);
      res.status(500).json({ message: '이메일 중복 체크 중 문제가 발생했습니다.' });
  }
});

// 사용자 로그인 API
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const query = `
      SELECT username, role
      FROM myschema.users
      WHERE email = $1 AND password = $2
    `;
    const result = await pool.query(query, [email, password]);

    if (result.rows.length > 0) {
      // 로그인 성공
      const user = result.rows[0];
      res.json({ 
        message: '로그인 성공', 
        id: user.id,
        role: user.role 
      });
    } else {
      // 로그인 실패
      res.status(401).json({ message: '사용자 이메일 또는 비밀번호가 잘못되었습니다.' });
    }
  } catch (error) {
    console.error('로그인 중 오류 발생:', error);
    res.status(500).json({ message: '로그인 중 문제가 발생했습니다.' });
  }
});


// 과목 목록 가져오기 API
app.get('/api/subjects', async (req, res) => {
  try {
      const query = 'SELECT subject_id, name FROM myschema.subjects WHERE status = $1';
      const result = await pool.query(query, ['승인됨']);
      if (result.rowCount === 0) {
          return res.status(404).send('현재 승인된 과목이 없습니다.');
      }
      res.json(result.rows);
  } catch (error) {
      console.error('Error fetching subjects:', error);
      res.status(500).send('Internal Server Error');
  }
});

// 특정 과목을 수강 중인 학생 목록 가져오기 API
app.get('/api/students', async (req, res) => {
  const { subject_id } = req.query;
  try {
    const query = `
      SELECT u.id, u.username 
      FROM myschema.users u
      JOIN myschema.student_subject ss ON u.id = ss.student_id
      WHERE ss.subject_id = $1
    `;
    const result = await pool.query(query, [subject_id]);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching students:', error);
    res.status(500).send('Internal Server Error');
  }
});



// 출석 체크 API
app.post('/api/attendance', async (req, res) => {
  const attendanceData = req.body;

  try {
    const attendanceQuery = `
      INSERT INTO myschema.attendance (class_date, status, created_at, student_id)
      VALUES ($1, $2, NOW(), $3)
      RETURNING id;
    `;

    const attendanceSubjectsQuery = `
      INSERT INTO myschema.attendance_subjects (attendance_id, subject_id, created_at)
      VALUES ($1, $2, NOW());
    `;

    // 데이터 삽입
    const promises = attendanceData.map(async (data) => {
      // attendance 테이블에 데이터 삽입
      const result = await pool.query(attendanceQuery, [
        data.date,
        data.status,
        data.student_id,
      ]);

      const attendanceId = result.rows[0].id;

      // attendance_subjects 테이블에 데이터 삽입
      await pool.query(attendanceSubjectsQuery, [
        attendanceId,
        data.subject_id,
      ]);
    });

    // 모든 삽입 완료
    await Promise.all(promises);
    res.status(201).send('Attendance data saved successfully.');
  } catch (error) {
    console.error('Error saving attendance data:', error);
    res.status(500).send('Internal Server Error');
  }
});


// 과목 생성 API
app.post('/api/subjects', async (req, res) => {
  const { name, description } = req.body;
  try {
      const query = 'INSERT INTO myschema.subjects (name, description, created_at) VALUES ($1, $2, NOW()) RETURNING *';
      const result = await pool.query(query, [name, description]);
      res.status(201).json(result.rows[0]);
  } catch (error) {
      console.error('Error creating subject:', error);
      res.status(500).send('Internal Server Error');
  }
});

// 특정 과목에 대한 학생 요청 목록 가져오기 API
app.get('/api/student_requests', async (req, res) => {
  const { subject_id } = req.query;
  try {
      const query = `
          SELECT sr.id, u.username, sr.status 
          FROM myschema.student_requests sr
          JOIN myschema.users u ON sr.student_id = u.id
          WHERE sr.subject_id = $1 AND sr.status = '대기'
      `;
      const result = await pool.query(query, [subject_id]);
      res.json(result.rows);
  } catch (error) {
      console.error('Error fetching student requests:', error);
      res.status(500).send('Internal Server Error');
  }
});

// 학생 수강 신청 요청 API
app.post('/api/student_requests', async (req, res) => {
  const { student_id, subject_id } = req.body;
  try {
      const query = 'INSERT INTO myschema.student_requests (student_id, subject_id, status, created_at) VALUES ($1, $2, $3, NOW()) RETURNING *';
      const result = await pool.query(query, [student_id, subject_id, '대기']);
      res.status(201).json(result.rows[0]);
  } catch (error) {
      console.error('Error creating student request:', error);
      res.status(500).send('Internal Server Error');
  }
});

// 특정 과목의 학생 수강 신청 요청 목록 가져오기 API
app.get('/api/student_requests', async (req, res) => {
  const { subject_id, student_id } = req.query;
  try {
      let query, params;
      if (student_id && subject_id) {
          // 특정 학생이 특정 과목에 대해 수강 신청했는지 확인 (중복 신청 방지 용도)
          query = `
              SELECT *
              FROM myschema.student_requests
              WHERE student_id = $1 AND subject_id = $2
          `;
          params = [student_id, subject_id];
      } else if (subject_id) {
          // 특정 과목에 대한 모든 학생 수강 신청 요청 가져오기
          query = `
              SELECT sr.id, u.username, sr.status
              FROM myschema.student_requests sr
              JOIN myschema.users u ON sr.student_id = u.id
              WHERE sr.subject_id = $1 AND sr.status = '대기'
          `;
          params = [subject_id];
      } else {
          return res.status(400).send('subject_id is required');
      }

      const result = await pool.query(query, params);
      res.json(result.rows);
  } catch (error) {
      console.error('Error fetching student requests:', error);
      res.status(500).send('Internal Server Error');
  }
});

app.put('/api/student_requests/:id/approve', async (req, res) => {
  const requestId = req.params.id;

  try {
      const getRequestQuery = `
          SELECT student_id, subject_id
          FROM myschema.student_requests
          WHERE id = $1 AND status = '대기'
      `;
      const result = await pool.query(getRequestQuery, [requestId]);

      if (result.rowCount === 0) {
          return res.status(404).send('Request not found or already processed');
      }

      const { student_id, subject_id } = result.rows[0];

      await pool.query('BEGIN'); // 트랜잭션 시작

      const insertQuery = `
          INSERT INTO myschema.student_subject (student_id, subject_id)
          VALUES ($1, $2)
          ON CONFLICT DO NOTHING
      `;
      const insertResult = await pool.query(insertQuery, [student_id, subject_id]);

      const deleteQuery = `
          DELETE FROM myschema.student_requests WHERE id = $1
      `;
      const deleteResult = await pool.query(deleteQuery, [requestId]);

      if (insertResult.rowCount === 0 || deleteResult.rowCount === 0) {
          throw new Error('Insert or delete operation failed');
      }

      await pool.query('COMMIT'); // 트랜잭션 커밋
      res.send('학생 요청이 승인되었습니다.');
  } catch (error) {
      await pool.query('ROLLBACK');
      console.error('Error approving student request:', error);
      res.status(500).send('Internal Server Error');
  }
});



// 학생 수강 신청 요청 거부 API
app.put('/api/student_requests/:id/reject', async (req, res) => {
  const requestId = req.params.id;

  try {
      const deleteQuery = `
          DELETE FROM myschema.student_requests WHERE id = $1
      `;
      const deleteResult = await pool.query(deleteQuery, [requestId]);

      if (deleteResult.rowCount === 0) {
          return res.status(404).send('Request not found');
      }

      res.send('학생 요청이 거부되었습니다.');
  } catch (error) {
      console.error('Error rejecting student request:', error);
      res.status(500).send('Internal Server Error');
  }
});

// 학생 수강 신청 요청 목록 가져오기 API
app.get('/api/student_requests', async (req, res) => {
  const { subject_id, student_id } = req.query;
  try {
      let query, params;
      if (student_id && subject_id) {
          // 특정 학생이 특정 과목에 대해 수강 신청했는지 확인 (중복 신청 방지 용도)
          query = `
              SELECT *
              FROM myschema.student_requests
              WHERE student_id = $1 AND subject_id = $2
          `;
          params = [student_id, subject_id];
      } else if (subject_id) {
          // 특정 과목에 대한 모든 학생 수강 신청 요청 가져오기
          query = `
              SELECT sr.id, u.username, sr.status
              FROM myschema.student_requests sr
              JOIN myschema.users u ON sr.student_id = u.id
              WHERE sr.subject_id = $1 AND sr.status = '대기'
          `;
          params = [subject_id];
      } else {
          return res.status(400).send('subject_id is required');
      }

      const result = await pool.query(query, params);
      res.json(result.rows);
  } catch (error) {
      console.error('Error fetching student requests:', error);
      res.status(500).send('Internal Server Error');
  }
});

// 특정 학생이 이미 수강 중인 과목인지 확인
app.get('/api/student_subjects', async (req, res) => {
  const { student_id, subject_id } = req.query;

  try {
    const query = `
      SELECT *
      FROM myschema.student_subject
      WHERE student_id = $1 AND subject_id = $2
    `;
    const result = await pool.query(query, [student_id, subject_id]);

    if (result.rows.length > 0) {
      res.json({ exists: true }); // 이미 수강 중인 과목
    } else {
      res.json({ exists: false }); // 수강 중이 아님
    }
  } catch (error) {
    console.error('Error checking student_subjects:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// 과목 생성 요청 API
app.post('/api/subject_requests', async (req, res) => {
  const { creator_id, subject_name, subject_description } = req.body;

  try {
      const query = `
          INSERT INTO myschema.subject_requests (creator_id, subject_name, subject_description, status)
          VALUES ($1, $2, $3, '대기')
          RETURNING *
      `;
      const result = await pool.query(query, [creator_id, subject_name, subject_description]);
      res.status(201).json(result.rows[0]);
  } catch (error) {
      console.error('Error creating subject request:', error);
      res.status(500).json({ message: '과목 생성 요청 중 문제가 발생했습니다.' });
  }
});

// 과목 요청 승인 API
app.put('/api/subject_requests/:id/approve', async (req, res) => {
  const requestId = req.params.id;

  try {
      // 요청 데이터를 가져오기
      const getRequestQuery = `
          SELECT creator_id, subject_name, subject_description
          FROM myschema.subject_requests
          WHERE id = $1 AND status = '대기'
      `;
      const result = await pool.query(getRequestQuery, [requestId]);

      if (result.rowCount === 0) {
          return res.status(404).send('대기 상태의 요청을 찾을 수 없습니다.');
      }

      const { creator_id, subject_name, subject_description } = result.rows[0];

      // 중복 신청 검사
      const checkDuplicateQuery = `
          SELECT 1
          FROM myschema.subjects
          WHERE creator_id = $1 AND name = $2
      `;
      const duplicateCheck = await pool.query(checkDuplicateQuery, [creator_id, subject_name]);

      if (duplicateCheck.rowCount > 0) {
          return res.status(400).send('이미 동일한 과목 이름으로 승인된 요청이 존재합니다.');
      }

      // 트랜잭션 시작
      await pool.query('BEGIN');

      // 승인된 과목을 subjects 테이블에 추가
      const insertQuery = `
          INSERT INTO myschema.subjects (creator_id, name, description, status, created_at)
          VALUES ($1, $2, $3, '승인됨', NOW())
      `;
      await pool.query(insertQuery, [creator_id, subject_name, subject_description]);

      // 요청 데이터를 삭제
      const deleteQuery = `DELETE FROM myschema.subject_requests WHERE id = $1`;
      await pool.query(deleteQuery, [requestId]);

      // 트랜잭션 커밋
      await pool.query('COMMIT');

      res.send('요청이 승인되었습니다.');
  } catch (error) {
      await pool.query('ROLLBACK');
      console.error('Error approving subject request:', error);
      res.status(500).send('Internal Server Error');
  }
});


// 과목 요청 거부 API
app.put('/api/subject_requests/:id/reject', async (req, res) => {
  const requestId = req.params.id;

  try {
    // 요청 데이터를 삭제
    const deleteQuery = `DELETE FROM myschema.subject_requests WHERE id = $1`;
    const deleteResult = await pool.query(deleteQuery, [requestId]);

    if (deleteResult.rowCount === 0) {
      return res.status(404).send('대기 상태의 요청을 찾을 수 없습니다.');
    }

    res.send('요청이 거부되었습니다.');
  } catch (error) {
    console.error('Error rejecting subject request:', error);
    res.status(500).send('Internal Server Error');
  }
});

// 과목 생성 요청 목록 가져오기 API
app.get('/api/get_subject_creation_requests', async (req, res) => {
  try {
      const query = `
          SELECT id, creator_id AS requester, subject_name, subject_description, status, created_at
          FROM myschema.subject_requests
      `;
      const result = await pool.query(query);

      if (result.rowCount === 0) {
          return res.status(404).json({ message: '요청된 과목이 없습니다.' });
      }

      res.json(result.rows);
  } catch (error) {
      console.error('Error fetching subject creation requests:', error);
      res.status(500).json({ error: 'Internal Server Error' });
  }
});

// 회원정보 찾기 엔드포인트
app.post('/api/find-member', async (req, res) => {
  const { email, phone_num } = req.body; // 클라이언트에서 전달된 데이터

  try {
    const query = `
      SELECT username, password, email, phone_num
      FROM myschema.users
      WHERE email = $1 AND phone_num = $2
    `;
    const values = [email, phone_num];

    // 데이터베이스 요청
    const result = await pool.query(query, values);

    // 결과 처리
    if (result.rowCount === 0) {
      // 회원정보를 찾을 수 없는 경우
      return res.status(404).json({ success: false, message: '회원정보를 찾을 수 없습니다.' });
    }

    // 회원정보를 찾은 경우
    const user = result.rows[0];
    res.json({
      success: true,
      username: user.username,
      email: user.email,
      phone_num: user.phone_num,
      password: user.password,
    });
  } catch (error) {
    console.error('Error fetching member info:', error);
    res.status(500).json({ success: false, message: 'Internal Server Error' });
  }
});

// 출석 기록 조회 API
app.get('/api/attendance/history', async (req, res) => {
  const { date, subject_id } = req.query;

  if (!date || !subject_id) {
    return res.status(400).json({ message: '날짜와 과목 ID는 필수입니다.' });
  }

  try {
    const query = `
      SELECT 
        a.id AS attendance_id,
        a.class_date,
        a.status,
        u.username AS student_name,
        s.name AS subject_name
        FROM myschema.attendance a
        JOIN myschema.users u ON a.student_id = u.id
        JOIN myschema.attendance_subjects asub ON asub.attendance_id = a.id
        JOIN myschema.subjects s ON asub.subject_id = s.subject_id
        WHERE a.class_date = $1 AND asub.subject_id = $2;
    `;
    const values = [date, subject_id];

    const result = await pool.query(query, values);

    if (result.rowCount === 0) {
      return res.status(404).json({ message: '해당 날짜와 과목에 대한 출석 기록이 없습니다.' });
    }

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching attendance history:', error);
    res.status(500).json({ message: '서버 에러가 발생했습니다.' });
  }
});



// 월별 출석 조회
app.get('/api/attendance/monthly', async (req, res) => {
  const { month, subject_id } = req.query;

  console.log("Received request - Month:", month, "Subject ID:", subject_id);

  if (!month || !subject_id) {
    return res.status(400).json({ message: '월과 과목 ID는 필수입니다.' });
  }

  try {
    // 월별 날짜 범위 계산
    const startDate = new Date(`${month}-01`);
    const endDate = new Date(startDate.getFullYear(), startDate.getMonth() + 1, 0); // 월의 마지막 날 계산

    const query = `
      SELECT 
        a.id AS attendance_id,
        a.class_date,
        a.status,
        u.username AS student_name,
        s.name AS subject_name
      FROM myschema.attendance a
      JOIN myschema.users u ON a.student_id = u.id
      JOIN myschema.attendance_subjects asub ON asub.attendance_id = a.id
      JOIN myschema.subjects s ON asub.subject_id = s.subject_id
      WHERE a.class_date BETWEEN $1 AND $2 AND asub.subject_id = $3;
    `;
    const values = [startDate.toISOString().split('T')[0], endDate.toISOString().split('T')[0], subject_id];

    console.log("Executing query with values:", values);

    const result = await pool.query(query, values);

    if (result.rowCount === 0) {
      console.log("No attendance records found for the given month and subject.");
      return res.status(404).json({ message: '해당 월과 과목에 대한 출석 기록이 없습니다.' });
    }

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching monthly attendance:', error);
    res.status(500).json({ message: '서버 에러가 발생했습니다.' });
  }
});

app.get('/api/attendance/report', async (req, res) => {
  const { student_id, subject_id, month } = req.query;

  if (!student_id || !subject_id || !month) {
      return res.status(400).json({ message: '학생 ID, 과목 ID, 월은 필수입니다.' });
  }

  try {
      const startDate = new Date(`${month}-01`);
      const endDate = new Date(startDate.getFullYear(), startDate.getMonth() + 1, 0);

      const query = `
          SELECT a.status, COUNT(*) AS count
          FROM myschema.attendance a
          JOIN myschema.attendance_subjects asub ON a.id = asub.attendance_id
          WHERE a.student_id = $1 AND asub.subject_id = $2 AND a.class_date BETWEEN $3 AND $4
          GROUP BY a.status
      `;
      const values = [student_id, subject_id, startDate.toISOString().split('T')[0], endDate.toISOString().split('T')[0]];

      const result = await pool.query(query, values);

      res.json(result.rows);
  } catch (error) {
      console.error('Error fetching attendance report:', error);
      res.status(500).json({ message: '서버 에러가 발생했습니다.' });
  }
});

app.get('/api/attendance/total-report', async (req, res) => {
  const { student_id, subject_id } = req.query;

  if (!student_id || !subject_id) {
      return res.status(400).json({ message: '학생 ID와 과목 ID는 필수입니다.' });
  }

  try {
      const query = `
          SELECT a.status, COUNT(*) AS count
          FROM myschema.attendance a
          JOIN myschema.attendance_subjects asub ON a.id = asub.attendance_id
          WHERE a.student_id = $1 AND asub.subject_id = $2
          GROUP BY a.status
      `;
      const values = [student_id, subject_id];

      const result = await pool.query(query, values);

      res.json(result.rows);
  } catch (error) {
      console.error('Error fetching total attendance report:', error);
      res.status(500).json({ message: '서버 에러가 발생했습니다.' });
  }
});

app.post('/api/attendance/appeals', async (req, res) => {
  const { student_id, subject_id, class_date, appeal_reason, appeal_status } = req.body;

  // 허용된 상태 값
  const validStatuses = ['pending', 'approved', 'rejected'];
  if (!validStatuses.includes(appeal_status)) {
      return res.status(400).json({ message: '유효하지 않은 appeal_status 값입니다.' });
  }

  try {
      const query = `
          INSERT INTO myschema.attendance_appeals (student_id, attendance_id, appeal_reason, appeal_status, created_at)
          VALUES ($1, 
              (SELECT a.id 
               FROM myschema.attendance a 
               JOIN myschema.attendance_subjects asub ON a.id = asub.attendance_id
               WHERE a.class_date = $2 AND asub.subject_id = $3 AND a.student_id = $1),
              $4, $5, NOW()
          )
      `;
      const values = [student_id, class_date, subject_id, appeal_reason, appeal_status];
      await pool.query(query, values);

      res.status(201).send('이의 신청이 성공적으로 저장되었습니다.');
  } catch (error) {
      console.error('Error saving appeal:', error);
      res.status(500).json({ message: '서버 에러가 발생했습니다.' });
  }
});


app.get('/api/attendance/dates', async (req, res) => {
  const { subject_id, student_id } = req.query;

  if (!subject_id || !student_id) {
      return res.status(400).json({ message: '과목 ID와 학생 ID는 필수입니다.' });
  }

  try {
      const query = `
          SELECT DISTINCT a.class_date
          FROM myschema.attendance a
          JOIN myschema.attendance_subjects asub ON a.id = asub.attendance_id
          WHERE asub.subject_id = $1 
            AND a.student_id = $2
            AND a.status IN ('late', 'absent')
          ORDER BY a.class_date;
      `;
      const values = [subject_id, student_id];
      const result = await pool.query(query, values);

      if (result.rowCount === 0) {
          return res.status(404).json({ message: '지각 또는 결석 데이터가 없습니다.' });
      }

      // 날짜 포맷팅
      const formattedDates = result.rows.map(row => ({
          class_date: formatDate(row.class_date),
      }));

      res.json(formattedDates);
  } catch (error) {
      console.error('Error fetching filtered attendance dates:', error);
      res.status(500).json({ message: '서버 에러가 발생했습니다.' });
  }
});

function formatDate(date) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}


function formatDate(date) {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0'); // 월(0부터 시작하므로 +1)
    const day = String(d.getDate()).padStart(2, '0');
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}`;
}

app.get('/api/my-subjects', async (req, res) => {
  try {
      const query = `
          SELECT subject_id, name
          FROM myschema.subjects
          WHERE creator_id = 6
      `;
      const result = await pool.query(query);

      if (result.rowCount === 0) {
          return res.status(404).json({ message: '과목이 없습니다.' });
      }

      res.json(result.rows);
  } catch (error) {
      console.error('Error fetching subjects:', error);
      res.status(500).json({ message: '서버 에러가 발생했습니다.' });
  }
});


app.get('/api/attendance/appeals/by-subject', async (req, res) => {
  const { subject_id } = req.query;

  if (!subject_id) {
      return res.status(400).json({ message: 'subject_id가 필요합니다.' });
  }

  try {
      const query = `
          SELECT 
              aa.id AS appeal_id,
              s.username AS student_name,
              sub.name AS subject_name,
              a.class_date,
              aa.appeal_reason,
              aa.appeal_status
          FROM myschema.attendance_appeals aa
          JOIN myschema.attendance a ON aa.attendance_id = a.id
          JOIN myschema.attendance_subjects asub ON a.id = asub.attendance_id
          JOIN myschema.subjects sub ON asub.subject_id = sub.subject_id
          JOIN myschema.users s ON aa.student_id = s.id
          WHERE asub.subject_id = $1;
      `;
      const result = await pool.query(query, [subject_id]);

      if (result.rowCount === 0) {
          return res.status(404).json({ message: '이의신청 데이터가 없습니다.' });
      }

      res.json(result.rows);
  } catch (error) {
      console.error('Error fetching appeals by subject:', error);
      res.status(500).json({ message: '서버 에러가 발생했습니다.' });
  }
});


app.put('/api/attendance/appeals/:id', async (req, res) => {
  const { id } = req.params;
  const { appeal_status } = req.body;

  try {
      // 트랜잭션 시작
      await pool.query('BEGIN');

      // 이의신청 정보 가져오기
      const appealQuery = `
          SELECT aa.attendance_id, a.student_id, asub.subject_id, a.class_date
          FROM myschema.attendance_appeals aa
          JOIN myschema.attendance a ON aa.attendance_id = a.id
          JOIN myschema.attendance_subjects asub ON a.id = asub.attendance_id
          WHERE aa.id = $1
      `;
      const appealResult = await pool.query(appealQuery, [id]);

      if (appealResult.rowCount === 0) {
          throw new Error('이의신청 데이터를 찾을 수 없습니다.');
      }

      const { attendance_id, student_id, subject_id, class_date } = appealResult.rows[0];

      if (appeal_status === 'approved') {
          // 출석 상태를 "출석"으로 업데이트
          const updateAttendanceQuery = `
              UPDATE myschema.attendance
              SET status = 'present'
              WHERE id = $1
          `;
          await pool.query(updateAttendanceQuery, [attendance_id]);
      }

      // attendance_appeals에서 삭제
      const deleteAppealQuery = `
          DELETE FROM myschema.attendance_appeals
          WHERE id = $1
      `;
      await pool.query(deleteAppealQuery, [id]);

      // 트랜잭션 커밋
      await pool.query('COMMIT');
      res.status(200).send(
          appeal_status === 'approved'
              ? '이의신청이 승인되고 출석 상태가 업데이트되었습니다.'
              : '이의신청이 거부되어 삭제되었습니다.'
      );
  } catch (error) {
      // 트랜잭션 롤백
      await pool.query('ROLLBACK');
      console.error('Error processing appeal:', error);
      res.status(500).json({ message: '서버 에러가 발생했습니다.' });
  }
});

app.post('/api/update-info', async (req, res) => {
  const { student_id, phone_no, password } = req.body;

  try {
      const query = `
          UPDATE myschema.users
          SET phone_no = $1, password = $2
          WHERE id = $3
      `;
      await pool.query(query, [phone_no, password, student_id]);
      res.json({ message: '전화번호와 비밀번호가 성공적으로 업데이트되었습니다.' });
  } catch (error) {
      console.error('Error updating user info:', error);
      res.status(500).json({ message: '정보 업데이트 중 문제가 발생했습니다.' });
  }
});

app.post('/api/set-notification', async (req, res) => {
  const { student_id, push_notification, email_notification } = req.body;

  try {
      const query = `
          UPDATE myschema.users
          SET push_notification = $1, email_notification = $2
          WHERE id = $3
      `;
      await pool.query(query, [push_notification, email_notification, student_id]);
      res.json({ message: '알림 설정이 저장되었습니다.' });
  } catch (error) {
      console.error('Error saving notification settings:', error);
      res.status(500).json({ message: '알림 설정 저장 중 문제가 발생했습니다.' });
  }
});

app.post('/api/delete-account', async (req, res) => {
  const { student_id } = req.body;

  try {
      const query = `
          DELETE FROM myschema.users
          WHERE id = $1
      `;
      await pool.query(query, [student_id]);
      res.json({ message: '회원 탈퇴가 완료되었습니다.' });
  } catch (error) {
      console.error('Error deleting account:', error);
      res.status(500).json({ message: '회원 탈퇴 중 문제가 발생했습니다.' });
  }
});
