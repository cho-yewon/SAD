document.addEventListener('DOMContentLoaded', async function () {
    const classSelect = document.getElementById('class-select');
    const monthSelect = document.getElementById('month-select');
    const recordDiv = document.getElementById('attendance-record');

    // 학생 ID 설정 (로그인 정보를 기반으로 설정해야 함)
    const studentId = 5;

    // 수강 중인 과목 로드
    async function loadSubjects() {
        try {
            const response = await fetch(`/api/my-subjects?student_id=${studentId}`);
            if (!response.ok) throw new Error("과목 정보를 가져오는 데 실패했습니다.");
            const subjects = await response.json();

            // 드롭다운 초기화 및 데이터 추가
            classSelect.innerHTML = '';
            subjects.forEach(subject => {
                const option = document.createElement('option');
                option.value = subject.subject_id;
                option.textContent = subject.name;
                classSelect.appendChild(option);
            });

            // 첫 번째 과목 선택 후 출석 데이터 로드
            if (subjects.length > 0) {
                classSelect.value = subjects[0].subject_id;
                updateAttendanceRecord(subjects[0].subject_id, monthSelect.value);
            }
        } catch (error) {
            console.error('Error loading subjects:', error);
            recordDiv.innerHTML = '<p>수강 중인 과목을 불러오는 중 문제가 발생했습니다.</p>';
        }
    }

    // 출석 데이터 로드 및 렌더링
    async function updateAttendanceRecord(subjectId, selectedMonth) {
        try {
            recordDiv.innerHTML = '<p>출석 데이터를 불러오는 중...</p>';
            console.log(`Fetching attendance for month: ${selectedMonth}, subject ID: ${subjectId}`);
    
            const response = await fetch(`/api/attendance/monthly?month=${selectedMonth}&subject_id=${subjectId}`);
            if (!response.ok) throw new Error("출석 데이터를 가져오는 데 실패했습니다.");
    
            const attendanceData = await response.json();
            if (attendanceData.length === 0) {
                recordDiv.innerHTML = '<p>출석 기록이 없습니다.</p>';
                return;
            }
    
            // 데이터 렌더링
            recordDiv.innerHTML = attendanceData
                .map(record => `
                    <div class="attendance-status">
                        <span>${formatDate(record.class_date)}:</span>
                        <span class="status">${translateStatus(record.status)}</span>
                    </div>
                `)
                .join('');
        } catch (error) {
            console.error('Error fetching attendance data:', error);
            recordDiv.innerHTML = '<p>출석 데이터가 없습니다.</p>';
        }
    }
    

    // 날짜 포맷팅 함수
    function formatDate(isoString) {
        const date = new Date(isoString);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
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

    // 이벤트 리스너 추가
    classSelect.addEventListener('change', function () {
        updateAttendanceRecord(classSelect.value, monthSelect.value);
    });

    monthSelect.addEventListener('change', function () {
        updateAttendanceRecord(classSelect.value, monthSelect.value);
    });

    // 초기 과목 및 데이터 로드
    loadSubjects();
});
