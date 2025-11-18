const studentId = 5;

// 서버에서 과목 목록을 불러오기
fetch('http://localhost:3000/api/subjects', {
    method: 'GET',
    headers: {
        'Content-Type': 'application/json'
    }
})
.then(response => response.json())
.then(data => {
    const subjectSelect = document.getElementById('subject');
    const attendanceSubjectSelect = document.getElementById('attendanceSubject');
    data.forEach(subject => {
        const option = document.createElement('option');
        option.value = subject.subject_id;
        option.textContent = subject.name;
        subjectSelect.appendChild(option);

        const attendanceOption = document.createElement('option');
        attendanceOption.value = subject.subject_id;
        attendanceOption.textContent = subject.name;
        attendanceSubjectSelect.appendChild(attendanceOption);
    });
})
.catch(error => {
    console.error('Error fetching subjects:', error);
});

// 과목 선택 시 해당 과목을 수강 중인 학생 목록을 불러오기
document.getElementById('subject').addEventListener('change', function() {
    const subjectId = this.value;
    fetch(`http://localhost:3000/api/students?subject_id=${subjectId}`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json'
        }
    })
    .then(response => response.json())
    .then(data => {
        const studentAttendanceList = document.getElementById('studentAttendanceList');
        studentAttendanceList.innerHTML = ''; // 기존 목록 초기화
        data.forEach(student => {
            const button = document.createElement('button');
            button.className = 'attendance-button attend';
            button.textContent = student.username;
            button.dataset.studentId = student.id;
            button.dataset.status = '출석';
            button.addEventListener('click', toggleAttendanceStatus);
            studentAttendanceList.appendChild(button);
        });
    })
    .catch(error => {
        console.error('Error fetching students:', error);
    });
});

function startAttendance() {
    const subjectId = document.getElementById('subject').value;

    if (!subjectId) {
        alert("과목을 선택해주세요.");
        return;
    }

    // API 호출
    fetch(`http://localhost:3000/api/students?subject_id=${subjectId}`)
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            const studentList = document.getElementById('studentAttendanceList');
            studentList.innerHTML = ''; // 기존 목록 초기화
            studentList.style.display = 'grid';
            studentList.style.gridTemplateColumns = 'repeat(4, 1fr)';
            studentList.style.gap = '10px';

            if (data.length === 0) {
                studentList.innerHTML = '<p>수강 학생이 없습니다.</p>';
                return;
            }

            // 저장 버튼 표시
            document.getElementById('saveAttendanceButton').style.display = 'inline-block';

            data.forEach(student => {
                const button = document.createElement('button');
                button.className = 'attendance-button attend';
                button.textContent = student.username;
                button.dataset.studentId = student.id;
                button.dataset.status = '출석';

                button.addEventListener('click', () => {
                    const currentStatus = button.dataset.status;
                    if (currentStatus === '출석') {
                        button.className = 'attendance-button late';
                        button.dataset.status = '지각';
                    } else if (currentStatus === '지각') {
                        button.className = 'attendance-button absent';
                        button.dataset.status = '결석';
                    } else {
                        button.className = 'attendance-button attend';
                        button.dataset.status = '출석';
                    }
                });

                studentList.appendChild(button);
            });
        })
        .catch(error => {
            console.error('Error fetching students:', error);
            alert('학생 목록을 불러오는 중 문제가 발생했습니다.');
        });
}



// 출석 현황 보기 기능
function loadAttendanceByDate() {
    const date = document.getElementById('attendanceDate').value;
    const subjectId = document.getElementById('attendanceSubject').value;

    if (!date || !subjectId) {
        alert('날짜와 과목을 모두 선택해주세요.');
        return;
    }

    fetch(`http://localhost:3000/api/attendance?date=${date}&subject_id=${subjectId}`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json'
        }
    })
    .then(response => response.json())
    .then(data => {
        const attendanceList = document.getElementById('attendanceList');
        attendanceList.innerHTML = '';

        if (data.length === 0) {
            attendanceList.innerHTML = '<p>선택한 날짜와 과목에 대한 출석 기록이 없습니다.</p>';
            return;
        }

        let table = `<table class="request-table">
                        <thead>
                            <tr>
                                <th>학생 이름</th>
                                <th>출석 상태</th>
                                <th>출석 날짜</th>
                            </tr>
                        </thead>
                        <tbody>`;

        data.forEach(record => {
            table += `<tr>
                        <td>${record.username}</td>
                        <td>${record.status}</td>
                        <td>${record.class_date}</td>
                      </tr>`;
        });

        table += `</tbody></table>`;
        attendanceList.innerHTML = table;
    })
    .catch(error => {
        console.error('Error fetching attendance records:', error);
        document.getElementById('attendanceList').innerHTML = '<p>출석 기록을 불러오는 중 오류가 발생했습니다.</p>';
    });
}

function loadAttendanceHistory() {
    const date = document.getElementById('attendanceDate').value;
    const subjectId = document.getElementById('attendanceSubject').value;

    if (!date || !subjectId) {
        alert('날짜와 과목을 모두 선택해주세요.');
        return;
    }

    fetch(`http://localhost:3000/api/attendance/history?date=${date}&subject_id=${subjectId}`)
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            const attendanceList = document.getElementById('attendanceList');
            attendanceList.innerHTML = ''; // 기존 내용 초기화

            if (data.length === 0) {
                attendanceList.innerHTML = '<p>선택한 날짜와 과목에 대한 출석 기록이 없습니다.</p>';
            } else {
                let table = `<table class="request-table">
                                <thead>
                                    <tr>
                                        <th>학생 이름</th>
                                        <th>출석 상태</th>
                                        <th>출석 날짜</th>
                                    </tr>
                                </thead>
                                <tbody>`;

                data.forEach(record => {
                    // 날짜 포맷팅
                    const formattedDate = formatDate(record.class_date);

                    // 출석 상태 변환
                    const statusInKorean = translateStatus(record.status);

                    table += `<tr>
                                <td>${record.student_name}</td>
                                <td>${statusInKorean}</td>
                                <td>${formattedDate}</td>
                              </tr>`;
                });

                table += `</tbody></table>`;
                attendanceList.innerHTML = table;
            }

            // 데이터를 렌더링한 후 요소 표시
            attendanceList.style.display = 'block';
        })
        .catch(error => {
            console.error('Error fetching attendance history:', error);
            const attendanceList = document.getElementById('attendanceList');
            attendanceList.innerHTML = '<p>출석 기록을 불러오는 중 오류가 발생했습니다.</p>';
            attendanceList.style.display = 'block';
        });
}

// 날짜 포맷팅 함수
function formatDate(isoString) {
    const date = new Date(isoString);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0'); // 월은 0부터 시작하므로 +1
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');

    return `${year}-${month}-${day} ${hours}:${minutes}`;
}

// 출석 상태 변환 함수
function translateStatus(status) {
    switch (status) {
        case 'present':
            return '출석';
        case 'late':
            return '지각';
        case 'absent':
            return '결석';
        default:
            return '알 수 없음';
    }
}


function saveAttendance() {
    const buttons = document.querySelectorAll('#studentAttendanceList button');
    const attendanceData = Array.from(buttons).map(button => {
        let status = button.dataset.status;

        // 한국어 상태를 데이터베이스의 영어 상태로 변환
        if (status === '출석') status = 'present';
        else if (status === '지각') status = 'late';
        else if (status === '결석') status = 'absent';

        return {
            student_id: button.dataset.studentId,
            status,
            date: new Date().toISOString().split('T')[0],
            subject_id: document.getElementById('subject').value
        };
    });

    fetch('http://localhost:3000/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(attendanceData)
    })
    .then(response => {
        if (response.ok) {
            alert('출석 데이터가 저장되었습니다.');
        } else {
            alert('출석 데이터 저장 중 문제가 발생했습니다.');
        }
    })
    .catch(error => {
        console.error('Error saving attendance:', error);
    });
}


