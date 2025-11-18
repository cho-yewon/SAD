window.onload = function() {
    loadObjections();
};


function goToAttendancePage() {
    window.location.href = "attendance.html"; 
}

// 이의 신청 목록
function loadObjections() {
    const objections = [
        { id: 1, studentName: '김민수', reason: '병결', status: '대기 중' },
        { id: 2, studentName: '박지은', reason: '출석 오류', status: '대기 중' },
        { id: 3, studentName: '정은수', reason: '기타: 예비군', status: '대기 중' }
    ];

    const objectionList = document.getElementById('objection-list');
    objectionList.innerHTML = '';  

    objections.forEach(objection => {
        const li = document.createElement('li');
        li.innerHTML = `
            <strong>${objection.studentName}</strong> - ${objection.reason} 
            <span>(${objection.status})</span>
            <div class="action-buttons">
                <button class="btn" onclick="handleObjection(${objection.id}, 'approved')">승인</button>
                <button class="btn btn-danger" onclick="handleObjection(${objection.id}, 'rejected')">거부</button>
            </div>
        `;
        objectionList.appendChild(li);
    });
}

// 이의 신청
function handleObjection(objectionId, action) {
    const status = action === 'approved' ? '승인됨' : '거부됨';
    alert(`이의 신청 ID ${objectionId}가 ${status}으로 처리되었습니다.`);
}

// 학생 목록
function loadStudents() {
    const students = {
        "class-1": [
            { name: '김민수', id: '20230001' },
            { name: '박지은', id: '20230002' },
            { name: '정은수', id: '20230003' }
        ],
        "class-2": [
            { name: '이영희', id: '20230004' },
            { name: '한지민', id: '20230005' },
            { name: '홍길동', id: '20230006' }
        ],
        "class-3": [
            { name: '김철수', id: '20230007' },
            { name: '최지훈', id: '20230008' },
            { name: '고은영', id: '20230009' }
        ]
    };

    const selectedClass = document.getElementById('class-select').value;
    const studentList = document.getElementById('student-list');
    studentList.innerHTML = '';

    if (students[selectedClass]) {
        students[selectedClass].forEach(student => {
            const li = document.createElement('li');
            li.innerHTML = `
                <span>${student.name} (학번: ${student.id})</span>
                <button class="btn"onclick="viewStudentAttendance('${student.name}')" >출석 기록 조회</button>
            `;
            studentList.appendChild(li);
        });
    }
}

// 학생 출석 기록 조회
function viewStudentAttendance(studentName) {
    alert(`${studentName}의 출석 기록을 조회합니다.`);
    window.location.href = "appealFrom.html"; 
    
}

// 학생 정보 조회
function viewStudentInfo() {
    const studentId = document.getElementById('student-id').value;
    const studentName = document.getElementById('student-name').value;
    alert(`학생 ID: ${studentId}, 이름: ${studentName}의 정보를 조회합니다.`);
}